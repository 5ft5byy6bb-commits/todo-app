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

/** Why a guide couldn't be started: no API key yet, the daily limit, or anything else. */
export type GuideError = 'not_configured' | 'limit' | 'failed'

export async function requestStudyGuide(input: {
  subject: string
  testDate: DateKey
  topics: string[]
  lang: string
}): Promise<{ id: string } | { error: GuideError }> {
  const { data, error } = await supabase.functions.invoke<{ id: string }>('study-guide', { body: input })
  if (data?.id) return { id: data.id }
  if (error instanceof FunctionsHttpError) {
    const status = error.context.status
    if (status === 503) return { error: 'not_configured' }
    if (status === 429) return { error: 'limit' }
  }
  return { error: 'failed' }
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
