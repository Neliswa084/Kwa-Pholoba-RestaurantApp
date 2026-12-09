export interface User {
  id: number
  name: string
  surname: string
  email: string
  password_hash: string
  phone: string
  address: string
  card_name: string | null
  card_last4: string | null
  card_expiry: string | null
  role: "customer" | "admin"
}