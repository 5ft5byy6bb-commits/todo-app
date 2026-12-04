/**
 * SHA-256 hash of the site password (the password itself is never stored).
 * To change the password, replace this with the hash of the new one; every device then has to log in again.
 * Note: this only keeps casual visitors out. The site is static, so it is not real security.
 */
export const PASSWORD_HASH = '03c5de54b862bc9475e689485f19fb3b94d8e9ed48e77df0cb31f621ebc7c8bb'

export const UNLOCK_KEY = 'todo-app:unlocked'

export async function sha256(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Removes this device's unlock so the password screen shows again. */
export function lockApp() {
  localStorage.removeItem(UNLOCK_KEY)
  window.location.reload()
}
