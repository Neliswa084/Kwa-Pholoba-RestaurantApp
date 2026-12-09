import { Request, Response } from "express"
import * as categoryService from "../services/categoryService"

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await categoryService.findAllCategories()
    res.status(200).json(categories)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Error getting categories" })
  }
}