import { Request, Response } from "express"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import * as userService from "../services/userService"
import { User } from "../models/user.model"

// the user without the password
const cleanUser = (user: User) => {
  const { password_hash, ...rest } = user
  return rest
}

const makeToken = (user: User) =>
  jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET!, { expiresIn: "7d" })

// returns an error message, or null if the card is fine
const checkCard = (cardNumber: string, cardExpiry: string) => {
  if (!/^\d{12,19}$/.test(cardNumber)) {
    return "Card number must be 12 to 19 digits"
  }
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry)) {
    return "Card expiry must look like 08/28"
  }
  return null
}

export const registerUser = async (req: Request, res: Response) => {
  const { name, surname, phone, address, password, card_name, card_expiry } = req.body
  const email = String(req.body.email || "").trim().toLowerCase()
  const cardNumber = String(req.body.card_number || "").replace(/\s/g, "")

  if (!name || !surname || !email || !password || !phone || !address || !card_name || !card_expiry) {
    return res.status(400).json({ message: "All fields are required" })
  }
  if (!email.includes("@")) {
    return res.status(400).json({ message: "Enter a valid email address" })
  }
  if (password.length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters" })
  }

  const cardError = checkCard(cardNumber, card_expiry)
  if (cardError) {
    return res.status(400).json({ message: cardError })
  }

  try {
    const existingUser = await userService.findUserByEmail(email)
    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists" })
    }

    // only the last 4 digits of the card are saved
    const user = await userService.createUser(
      name, surname, email, password, phone, address,
      card_name, cardNumber.slice(-4), card_expiry
    )

    res.status(201).json({ message: "User registered successfully", token: makeToken(user as User), user })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Error registering user" })
  }
}

export const loginUser = async (req: Request, res: Response) => {
  const email = String(req.body.email || "").trim().toLowerCase()
  const { password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" })
  }

  try {
    const user = await userService.findUserByEmail(email)
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" })
    }

    const isMatch = await bcrypt.compare(password, user.password_hash)
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" })
    }

    res.status(200).json({ message: "Login successful", token: makeToken(user), user: cleanUser(user) })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Error logging in" })
  }
}

export const getMe = (req: Request, res: Response) => {
  res.status(200).json(cleanUser(req.user!))
}

export const updateMyInfo = async (req: Request, res: Response) => {
  const { name, surname, phone, address, card_name, card_expiry } = req.body
  const email = String(req.body.email || "").trim().toLowerCase()
  const cardNumber = String(req.body.card_number || "").replace(/\s/g, "")

  if (!name || !surname || !email || !phone || !address) {
    return res.status(400).json({ message: "Name, surname, email, phone and address are required" })
  }
  if (!email.includes("@")) {
    return res.status(400).json({ message: "Enter a valid email address" })
  }

  try {
    const current = req.user!

    // a new email must not belong to someone else
    if (email !== current.email) {
      const taken = await userService.findUserByEmail(email)
      if (taken) {
        return res.status(409).json({ message: "That email is already used by another account" })
      }
    }

    // keep the old card unless a new card number was sent
    let newName = current.card_name
    let newLast4 = current.card_last4
    let newExpiry = current.card_expiry

    if (cardNumber) {
      const cardError = checkCard(cardNumber, card_expiry || "")
      if (cardError) {
        return res.status(400).json({ message: cardError })
      }
      newName = card_name || current.card_name
      newLast4 = cardNumber.slice(-4)
      newExpiry = card_expiry
    }

    const user = await userService.updateUser(
      current.id, name, surname, email, phone, address, newName, newLast4, newExpiry
    )

    res.status(200).json({ message: "Profile updated", user })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Error updating profile" })
  }
}