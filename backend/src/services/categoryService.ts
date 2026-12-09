import { query } from "../config/database"
import { Category } from "../models/category.model"

export const findAllCategories = async (): Promise<Category[]> => {
  const { rows } = await query("SELECT * FROM categories ORDER BY id")
  return rows
}