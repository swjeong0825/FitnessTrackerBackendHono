export type AuthContext = {
  userId: string
}

export type Bindings = {
  DB: D1Database
  CLERK_SECRET_KEY: string
}

export type Variables = {
  auth: AuthContext
  requestId: string
}
