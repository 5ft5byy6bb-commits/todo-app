/**
 * SHA-256 hash of the site password (the password itself is never stored).
 * To change the password, replace this with the hash of the new one.
 * Note: this only keeps casual visitors out. The site is static, so it is not real security.
 */
export const PASSWORD_HASH = '03c5de54b862bc9475e689485f19fb3b94d8e9ed48e77df0cb31f621ebc7c8bb'

/** Where older versions remembered the unlock. No longer used; cleared on load. */
export const OLD_UNLOCK_KEY = 'todo-app:unlocked'

export async function sha256(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Shows the password screen again. The unlock only lives in memory, so a reload locks the app. */
export function lockApp() {
  window.location.reload()
}
