import bcrypt from "bcryptjs"
import { query } from "../config/database"
import { User } from "../models/user.model"

const publicColumns =
  "id, name, surname, email, phone, address, card_name, card_last4, card_expiry, role"

export const findUserByEmail = async (email: string): Promise<User | null> => {
  const { rows } = await query("SELECT * FROM users WHERE email = $1", [email])
  return rows[0] || null
}

export const findUserById = async (id: number): Promise<User | null> => {
  const { rows } = await query("SELECT * FROM users WHERE id = $1", [id])
  return rows[0] || null
}

export const createUser = async (
  name: string,
  surname: string,
  email: string,
  password: string,
  phone: string,
  address: string,
  card_name: string,
  card_last4: string,
  card_expiry: string
) => {
  const password_hash = await bcrypt.hash(password, 10)
  const { rows } = await query(
    `INSERT INTO users
       (name, surname, email, password_hash, phone, address, card_name, card_last4, card_expiry)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING ${publicColumns}`,
    [name, surname, email, password_hash, phone, address, card_name, card_last4, card_expiry]
  )
  return rows[0]
}

export const updateUser = async (
  id: number,
  name: string,
  surname: string,
  email: string,
  phone: string,
  address: string,
  card_name: string | null,
  card_last4: string | null,
  card_expiry: string | null
) => {
  const { rows } = await query(
    `UPDATE users SET
       name = $1, surname = $2, email = $3, phone = $4, address = $5,
       card_name = $6, card_last4 = $7, card_expiry = $8
     WHERE id = $9
     RETURNING ${publicColumns}`,
    [name, surname, email, phone, address, card_name, card_last4, card_expiry, id]
  )
  return rows[0] || null
}