import { FunctionsHttpError } from '@supabase/supabase-js'
import { supabase } from './supabase'
import type { DateKey } from './dates'

/** An AI study guide Ollie wrote (see supabase/functions/study-guide). */
export interface StudyGuide {
  id: string
  subject: string
  test_date: DateKey
  topics: string[]
  status: 'pending' | 'ready' | 'failed'
  content: GuideContent | null
  created_at: string
}

export interface GuideContent {
  overview: string
  topics: {
    name: string
    summary: string
    keyPoints: string[]
    example: string
    practice: { question: string; answer: string }[]
  }[]
  tips: string[]
}

/** Why something didn't work: no API key yet, the daily limit, files too big, or anything else. */
export type GuideError = 'not_configured' | 'limit' | 'too_big' | 'busy' | 'failed'

const KNOWN: GuideError[] = ['not_configured', 'limit', 'too_big', 'busy']

/** The function answers errors as { error: code }. */
async function errorOf(error: unknown): Promise<GuideError> {
  if (error instanceof FunctionsHttpError) {
    try {
      const code = (await (error.context as Response).json())?.error
      if (KNOWN.includes(code)) return code
    } catch {
      // not JSON: fall through
    }
  }
  return 'failed'
}

export async function requestStudyGuide(input: {
  subject: string
  testDate: DateKey
  topics: string[]
  lang: string
  /** Uploaded topic files; the server deletes them once the guide is written. */
  files: string[]
}): Promise<{ id: string } | { error: GuideError }> {
  const { data, error } = await supabase.functions.invoke<{ id: string }>('study-guide', { body: input })
  if (data?.id) return { id: data.id }
  return { error: await errorOf(error) }
}

// ---------- Topic files ----------

const BUCKET = 'topic-files'
export const MAX_FILES = 5
export const MAX_FILE_MB = 10
const TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  heic: 'image/heic',
  heif: 'image/heif',
  txt: 'text/plain',
  md: 'text/markdown',
}
export const ACCEPT = Object.keys(TYPES).map((ext) => `.${ext}`).join(',') + ',image/*,application/pdf,text/plain'

/** The type a file is stored as, or null if Ollie can't read it. */
export function fileType(file: File): string | null {
  if (Object.values(TYPES).includes(file.type)) return file.type
  return TYPES[file.name.split('.').pop()?.toLowerCase() ?? ''] ?? null
}

/** Uploads files to the user's private folder; resolves to their storage paths, or null on failure. */
export async function uploadTopicFiles(files: File[]): Promise<string[] | null> {
  const { data } = await supabase.auth.getSession()
  const userId = data.session?.user.id
  if (!userId) return null
  const batch = crypto.randomUUID()
  const paths: string[] = []
  for (const [i, file] of files.entries()) {
    const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin'
    const path = `${userId}/${batch}/${i + 1}.${ext}`
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: fileType(file) ?? undefined })
    if (error) {
      await deleteTopicFiles(paths)
      return null
    }
    paths.push(path)
  }
  return paths
}

export async function deleteTopicFiles(paths: string[]) {
  if (paths.length) await supabase.storage.from(BUCKET).remove(paths)
}

/** Has Ollie read the uploaded files and pick out the test's subject and topics. */
export async function readTopics(
  files: string[],
  lang: string,
): Promise<{ subject: string; topics: string[] } | { error: GuideError }> {
  const { data, error } = await supabase.functions.invoke<{ subject: string; topics: string[] }>('study-guide', {
    body: { mode: 'topics', files, lang },
  })
  if (data?.topics) return { subject: data.subject ?? '', topics: data.topics }
  return { error: await errorOf(error) }
}

export async function listStudyGuides(): Promise<StudyGuide[] | null> {
  const { data, error } = await supabase
    .from('study_guides')
    .select('id, subject, test_date, topics, status, content, created_at')
    .order('created_at', { ascending: false })
  return error ? null : (data as StudyGuide[])
}

export async function getStudyGuide(id: string): Promise<StudyGuide | null> {
  const { data } = await supabase
    .from('study_guides')
    .select('id, subject, test_date, topics, status, content, created_at')
    .eq('id', id)
    .maybeSingle()
  return (data as StudyGuide | null) ?? null
}

export async function deleteStudyGuide(id: string) {
  await supabase.from('study_guides').delete().eq('id', id)
}
