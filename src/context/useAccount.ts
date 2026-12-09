import { createContext, useContext } from 'react'

export interface Account {
  username: string
  /** Admins get extras like the achievement test mode. Set in Supabase (app_metadata.role), users can't change it. */
  isAdmin: boolean
}

export const AccountContext = createContext<Account>({ username: '', isAdmin: false })

export const useAccount = () => useContext(AccountContext)
