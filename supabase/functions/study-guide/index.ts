import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@4.6.7";
import { encodeBase64 } from "jsr:@std/encoding@1/base64";

// Ollie's AI study guides, written with Google's Gemini API (free tier).
// Needs the GEMINI_API_KEY secret, set in the Supabase dashboard.
//
// mode "topics": reads files the user uploaded (worksheet photos, PDFs, notes) and answers
//   with the subject and topics it finds, so the app can fill in the form.
// mode "guide" (default): saves a "pending" guide, answers right away with its id, and writes
//   the guide in the background from the topics and files. The app shows it once its status
//   turns "ready". The uploaded files are deleted afterwards, whether it worked or not.

const MAX_TOPICS = 20;
const BUCKET = "topic-files";
const MAX_FILES = 5;
const MAX_FILE_BYTES = 15 * 1024 * 1024; // all files together, to fit one Gemini request
const STALE_MS = 24 * 60 * 60 * 1000; // files left behind by an unfinished plan are removed after a day
const DAILY_LIMIT = 10; // guides per user per day, to stay well inside the free tier's limits
// Tried in order: Google's newest Flash model, then the lighter models Google recommends,
// which are often free when the bigger one is busy.
const MODELS = (Deno.env.get("GEMINI_MODEL") ?? "gemini-flash-latest,gemini-3.5-flash-lite,gemini-flash-lite-latest")
  .split(",").map((m) => m.trim()).filter(Boolean);
const RETRY_WAIT_MS = 2000; // a busy model gets one more try after this pause

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const reply = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const Guide = z.object({
  overview: z.string(),
  topics: z.array(
    z.object({
      name: z.string(),
      summary: z.string(),
      keyPoints: z.array(z.string()),
      example: z.string(),
      practice: z.array(z.object({ question: z.string(), answer: z.string() })),
    }),
  ),
  tips: z.array(z.string()),
});

// The same shape as Guide, as the schema Gemini fills in.
const str = { type: "STRING" };
const strs = { type: "ARRAY", items: str };
const GUIDE_SCHEMA = {
  type: "OBJECT",
  properties: {
    overview: str,
    topics: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          name: str,
          summary: str,
          keyPoints: strs,
          example: str,
          practice: {
            type: "ARRAY",
            items: { type: "OBJECT", properties: { question: str, answer: str }, required: ["question", "answer"] },
          },
        },
        required: ["name", "summary", "keyPoints", "example", "practice"],
        propertyOrdering: ["name", "summary", "keyPoints", "example", "practice"],
      },
    },
    tips: strs,
  },
  required: ["overview", "topics", "tips"],
  propertyOrdering: ["overview", "topics", "tips"],
};

const Topics = z.object({ subject: z.string(), topics: z.array(z.string()) });
const TOPICS_SCHEMA = {
  type: "OBJECT",
  properties: { subject: str, topics: strs },
  required: ["subject", "topics"],
  propertyOrdering: ["subject", "topics"],
};

const TOPICS_SYSTEM = `You read material a school student uploaded for an upcoming test: photos or scans of worksheets, topic lists from the teacher, textbook pages or notes.
Work out which topics the test covers. Give each as a short name of 1 to 6 words, the way a student would write it, in the language of the material, at most ${MAX_TOPICS}, in a sensible order to learn them.
Merge duplicates, leave out page numbers and admin notes like dates or rooms. subject is the school subject (for example "Maths" or "Biologie"), or an empty string if it isn't clear.`;

const SYSTEM = `You are Ollie, a friendly study owl inside a student's to-do app. You write study guides for school tests.

Write for a school student: clear, correct and encouraging, without filler. For each topic give
- summary: what the topic is about and the core idea, in 3 to 5 sentences
- keyPoints: 3 to 5 short facts, rules or formulas worth memorising
- example: one short worked example or illustration (a solved problem for maths and science, an example sentence or case for languages and humanities)
- practice: 3 questions in the style of a test, each with a short model answer
Keep the topic names as the student wrote them, in the same order. The overview is 2 to 3 sentences on how the topics fit together and what to focus on; tips are 3 to 4 concrete study tips for this test.
If a topic is vague, cover the most common school-level meaning for the subject. Use plain text only, no Markdown.
If the student attached material (worksheets, notes, textbook pages), base the guide on it: use its explanations, terms, methods and level, and add practice questions in the style of its exercises. If no topics are listed, take them from the material.`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply(405, { error: "method" });

  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) return reply(503, { error: "not_configured" });

  // Who is asking: the signed-in user from the app's session token.
  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const asUser = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    auth: { persistSession: false },
  });
  const { data: auth } = await asUser.auth.getUser();
  const user = auth?.user;
  if (!user) return reply(401, { error: "auth" });

  let body: { mode?: unknown; subject?: unknown; testDate?: unknown; topics?: unknown; lang?: unknown; files?: unknown };
  try {
    body = await req.json();
  } catch {
    return reply(400, { error: "invalid" });
  }

  const admin = createClient(supabaseUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  EdgeRuntime.waitUntil(removeStaleFiles(admin, user.id));

  // Only files in the user's own folder.
  const files = (Array.isArray(body.files) ? body.files : [])
    .map(String)
    .filter((p) => p.startsWith(`${user.id}/`) && !p.includes(".."))
    .slice(0, MAX_FILES);
  const lang = body.lang === "de" ? "de" : "en";

  if (body.mode === "topics") {
    if (!files.length) return reply(400, { error: "invalid" });
    try {
      const parts = await loadFiles(admin, files);
      if (!parts) return reply(413, { error: "too_big" });
      const result = await gemini(apiKey, TOPICS_SYSTEM, [...parts, { text: "List the topics of this test." }], TOPICS_SCHEMA, Topics);
      if (!("data" in result)) return reply(502, { error: result.busy ? "busy" : "failed" });
      const found = result.data;
      const topics = found.topics.map((t) => t.trim().slice(0, 80)).filter(Boolean).slice(0, MAX_TOPICS);
      return reply(200, { subject: found.subject.trim().slice(0, 40), topics });
    } catch (e) {
      console.error("reading topics failed", e instanceof Error ? e.message : e);
      return reply(502, { error: "failed" });
    }
  }

  const subject = String(body.subject ?? "").trim().slice(0, 40);
  const testDate = String(body.testDate ?? "");
  const topics = (Array.isArray(body.topics) ? body.topics : [])
    .map((t) => String(t).trim().slice(0, 80))
    .filter(Boolean)
    .slice(0, MAX_TOPICS);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(testDate) || (!topics.length && !files.length)) {
    return reply(400, { error: "invalid" });
  }

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await admin
    .from("study_guides").select("id", { count: "exact", head: true })
    .eq("user_id", user.id).gte("created_at", since);
  if ((count ?? 0) >= DAILY_LIMIT) return reply(429, { error: "limit" });

  const { data: row, error } = await admin
    .from("study_guides")
    .insert({ user_id: user.id, subject, test_date: testDate, topics, lang })
    .select("id").single();
  if (error || !row) return reply(500, { error: "server" });

  EdgeRuntime.waitUntil(write(row.id, { subject, testDate, topics, lang, files }, apiKey, admin));
  return reply(200, { id: row.id });
});

// deno-lint-ignore no-explicit-any
type Admin = SupabaseClient<any, any, any>;
type Part = { text: string } | { inlineData: { mimeType: string; data: string } };

/** The uploaded files as Gemini parts, or null if together they're too big. */
async function loadFiles(admin: Admin, paths: string[]): Promise<Part[] | null> {
  const parts: Part[] = [];
  let total = 0;
  for (const path of paths) {
    const { data, error } = await admin.storage.from(BUCKET).download(path);
    if (error || !data) throw new Error(`download failed: ${error?.message}`);
    total += data.size;
    if (total > MAX_FILE_BYTES) return null;
    const type = data.type.split(";")[0];
    if (type.startsWith("text/")) {
      parts.push({ text: `File ${path.split("/").pop()}:\n${(await data.text()).slice(0, 200_000)}` });
    } else {
      parts.push({ inlineData: { mimeType: type, data: encodeBase64(new Uint8Array(await data.arrayBuffer())) } });
    }
  }
  return parts;
}

/**
 * Asks Gemini for JSON in the given shape, trying each model in turn and a busy one twice.
 * busy: at least one model was only overloaded or out of free quota for now, so trying later may work.
 */
async function gemini<T>(
  apiKey: string,
  system: string,
  parts: Part[],
  schema: object,
  shape: z.ZodType<T>,
): Promise<{ data: T } | { busy: boolean }> {
  let busy = false;
  for (const model of MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const result = await askModel(model, apiKey, system, parts, schema, shape);
      if (result === "failed") break;
      if (result !== "busy") return { data: result.data };
      busy = true;
      if (attempt === 0) await new Promise((r) => setTimeout(r, RETRY_WAIT_MS));
    }
  }
  return { busy };
}

async function askModel<T>(
  model: string,
  apiKey: string,
  system: string,
  parts: Part[],
  schema: object,
  shape: z.ZodType<T>,
): Promise<{ data: T } | "busy" | "failed"> {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts }],
          generationConfig: { responseMimeType: "application/json", responseSchema: schema },
        }),
      },
    );
    if (!res.ok) {
      console.error(`gemini ${model} ${res.status}`, (await res.text()).slice(0, 300));
      // Overloaded or out of free quota for the moment, versus anything else (e.g. model retired).
      return res.status === 503 || res.status === 429 ? "busy" : "failed";
    }
    const data = await res.json();
    const text = (data?.candidates?.[0]?.content?.parts ?? [])
      .map((p: { text?: string }) => p.text ?? "").join("");
    const parsed = shape.safeParse(JSON.parse(text));
    if (parsed.success) return { data: parsed.data };
    console.error(`gemini ${model} returned an unexpected shape`);
  } catch (e) {
    console.error(`gemini ${model} failed`, e instanceof Error ? e.message : e);
  }
  return "failed";
}

async function removeFiles(admin: Admin, paths: string[]) {
  if (paths.length) await admin.storage.from(BUCKET).remove(paths);
}

/** Deletes this user's uploads from plans that were never finished. */
async function removeStaleFiles(admin: Admin, userId: string) {
  try {
    const { data: folders } = await admin.storage.from(BUCKET).list(userId, { limit: 100 });
    const old: string[] = [];
    for (const folder of folders ?? []) {
      const { data: items } = await admin.storage.from(BUCKET).list(`${userId}/${folder.name}`, { limit: 100 });
      for (const item of items ?? []) {
        if (item.created_at && Date.now() - Date.parse(item.created_at) > STALE_MS) {
          old.push(`${userId}/${folder.name}/${item.name}`);
        }
      }
    }
    await removeFiles(admin, old);
  } catch (e) {
    console.error("cleanup failed", e instanceof Error ? e.message : e);
  }
}

async function write(
  id: string,
  input: { subject: string; testDate: string; topics: string[]; lang: string; files: string[] },
  apiKey: string,
  admin: Admin,
) {
  let guide: z.infer<typeof Guide> | null = null;
  try {
    // The guide follows the language of the topics and files; the app's language only breaks a tie.
    const appLanguage = input.lang === "de" ? "German" : "English";
    const prompt =
      `Write the whole study guide in the language the topics${input.files.length ? " and attached files" : ""} are written in ` +
      `(for example German topics mean a German guide). Only if that isn't clear, for example because the topics are ` +
      `just names or formulas, write it in ${appLanguage}.\n` +
      `Subject: ${input.subject || "(not given, infer it from the topics)"}\n` +
      `Test date: ${input.testDate}\n` +
      (input.topics.length
        ? `Topics:\n${input.topics.map((t) => `- ${t}`).join("\n")}`
        : "Topics: (not listed, take them from the attached material)") +
      (input.files.length ? "\nThe attached files are the student's material for this test." : "");
    const files = input.files.length ? await loadFiles(admin, input.files) : [];
    const result = await gemini(apiKey, SYSTEM, [...(files ?? []), { text: prompt }], GUIDE_SCHEMA, Guide);
    if ("data" in result) guide = result.data;
  } catch (e) {
    console.error("study guide failed", e instanceof Error ? e.message : e);
  } finally {
    // The files are only needed for writing the guide: free up the space either way.
    await removeFiles(admin, input.files).catch(() => {});
  }

  await admin.from("study_guides")
    .update(guide ? { status: "ready", content: guide } : { status: "failed" })
    .eq("id", id);
}
