import { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"
import { findUserById } from "../services/userService"

interface JwtPayload {
  userId: number
  role: string
}

export const protect = async (req: Request, res: Response, next: NextFunction) => {
  const header = req.headers.authorization

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authorized, no token" })
  }

  try {
    const token = header.split(" ")[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload

    const user = await findUserById(decoded.userId)
    if (!user) {
      return res.status(401).json({ message: "Not authorized, user not found" })
    }

    req.user = user
    return next()
  } catch (error) {
    return res.status(401).json({ message: "Not authorized, token failed" })
  }
}

export const adminOnly = (req: Request, res: Response, next: NextFunction) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Admins only" })
  }
  next()
}