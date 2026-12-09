import { createClient, type SupportedStorage } from '@supabase/supabase-js'

// The publishable key is meant to be public: row level security in the database
// makes sure every user can only read and change their own rows.
const SUPABASE_URL = 'https://ripkbbivsbhavkwzsbox.supabase.co'
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_WHjTn5-cqcjMvqhKbrg1zg_XLL4GdsO'

/**
 * "Remember me": when it's on, the session goes to localStorage and survives closing the browser,
 * until the user signs out. When it's off, it goes to sessionStorage and ends with the browser session.
 * No saved choice (accounts from before the checkbox existed) counts as remembered.
 */
const REMEMBER_KEY = 'todo-remember-me'

const getRememberMe = () => localStorage.getItem(REMEMBER_KEY) !== 'false'

/** Whether the checkbox starts ticked: only if the user ticked it last time they signed in here. */
export const wantsRememberMe = () => localStorage.getItem(REMEMBER_KEY) === 'true'

export function setRememberMe(remember: boolean) {
  localStorage.setItem(REMEMBER_KEY, String(remember))
}

const authStorage: SupportedStorage = {
  getItem: (key) => localStorage.getItem(key) ?? sessionStorage.getItem(key),
  setItem: (key, value) => {
    const [keep, drop] = getRememberMe() ? [localStorage, sessionStorage] : [sessionStorage, localStorage]
    keep.setItem(key, value)
    drop.removeItem(key)
  },
  removeItem: (key) => {
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
  },
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { storage: authStorage, persistSession: true, autoRefreshToken: true },
})

/** Signs out on this device only, so other devices stay signed in. */
export const signOut = () => supabase.auth.signOut({ scope: 'local' })
