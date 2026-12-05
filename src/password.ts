/** Turns the password screen on or off. Off: the app opens without a password. */
export const PASSWORD_LOCK_ENABLED = false

/**
 * SHA-256 hashes of the passwords that unlock the site (the passwords themselves are never stored).
 * Any one of them works. To add, change or remove a password, edit this list.
 * Note: this only keeps casual visitors out. The site is static, so it is not real security.
 */
export const PASSWORD_HASHES = [
  '03c5de54b862bc9475e689485f19fb3b94d8e9ed48e77df0cb31f621ebc7c8bb', // owner
  'f3e055913a0b1eb0f07317896f9a1bc466b9a50db85a7f882f3ffde9ffb23aca', // friend
]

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
