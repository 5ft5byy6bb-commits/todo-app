import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import Anthropic from "npm:@anthropic-ai/sdk@1.19.0";
import { zodOutputFormat } from "npm:@anthropic-ai/sdk@1.19.0/helpers/zod";
import { z } from "npm:zod@4.6.7";

// Ollie's AI study guides. The app sends a test's subject, date and topics; this saves a
// "pending" guide, answers right away with its id, and asks Claude to write the guide in
// the background. The app shows the guide once its status turns "ready".
// Needs the ANTHROPIC_API_KEY secret, set in the Supabase dashboard.

const MAX_TOPICS = 20;
const DAILY_LIMIT = 10; // guides per user per day, so one account can't run up the bill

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

const SYSTEM = `You are Ollie, a friendly study owl inside a student's to-do app. You write study guides for school tests.

Write for a school student: clear, correct and encouraging, without filler. For each topic give
- summary: what the topic is about and the core idea, in 3 to 5 sentences
- keyPoints: 3 to 5 short facts, rules or formulas worth memorising
- example: one short worked example or illustration (a solved problem for maths and science, an example sentence or case for languages and humanities)
- practice: 3 questions in the style of a test, each with a short model answer
Keep the topic names as the student wrote them, in the same order. The overview is 2 to 3 sentences on how the topics fit together and what to focus on; tips are 3 to 4 concrete study tips for this test.
If a topic is vague, cover the most common school-level meaning for the subject. Use plain text only, no Markdown.`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply(405, { error: "method" });

  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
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

  let body: { subject?: unknown; testDate?: unknown; topics?: unknown; lang?: unknown };
  try {
    body = await req.json();
  } catch {
    return reply(400, { error: "invalid" });
  }
  const subject = String(body.subject ?? "").trim().slice(0, 40);
  const testDate = String(body.testDate ?? "");
  const lang = body.lang === "de" ? "de" : "en";
  const topics = (Array.isArray(body.topics) ? body.topics : [])
    .map((t) => String(t).trim().slice(0, 80))
    .filter(Boolean)
    .slice(0, MAX_TOPICS);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(testDate) || !topics.length) return reply(400, { error: "invalid" });

  const admin = createClient(supabaseUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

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

  EdgeRuntime.waitUntil(write(row.id, { subject, testDate, topics, lang }, apiKey, admin));
  return reply(200, { id: row.id });
});

async function write(
  id: string,
  input: { subject: string; testDate: string; topics: string[]; lang: string },
  apiKey: string,
  admin: ReturnType<typeof createClient>,
) {
  try {
    const client = new Anthropic({ apiKey });
    const language = input.lang === "de" ? "German" : "English";
    const response = await client.beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      // If Claude declines (a rare false positive on school topics), retry on a fallback model.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: zodOutputFormat(Guide) },
      system: SYSTEM,
      messages: [{
        role: "user",
        content:
          `Write the study guide in ${language}.\n` +
          `Subject: ${input.subject || "(not given, infer it from the topics)"}\n` +
          `Test date: ${input.testDate}\n` +
          `Topics:\n${input.topics.map((t) => `- ${t}`).join("\n")}`,
      }],
    });
    const guide = response.stop_reason === "refusal" ? null : response.parsed_output;
    await admin.from("study_guides")
      .update(guide ? { status: "ready", content: guide } : { status: "failed" })
      .eq("id", id);
  } catch (e) {
    console.error("study guide failed", e instanceof Error ? e.message : e);
    await admin.from("study_guides").update({ status: "failed" }).eq("id", id);
  }
}
