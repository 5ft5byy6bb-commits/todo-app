import { createClient } from '@supabase/supabase-js'

// The publishable key is meant to be public: row level security in the database
// makes sure every user can only read and change their own rows.
const SUPABASE_URL = 'https://ripkbbivsbhavkwzsbox.supabase.co'
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_WHjTn5-cqcjMvqhKbrg1zg_XLL4GdsO'

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
