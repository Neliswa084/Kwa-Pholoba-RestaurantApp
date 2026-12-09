import { query } from "../config/database"
import { Food, Option } from "../models/food.model"

export const findAllFoods = async (categoryId?: number): Promise<Food[]> => {
  if (categoryId) {
    const { rows } = await query(
      "SELECT * FROM foods WHERE category_id = $1 ORDER BY id",
      [categoryId]
    )
    return rows
  }

  const { rows } = await query("SELECT * FROM foods ORDER BY id")
  return rows
}

export const findFoodById = async (id: number): Promise<Food | null> => {
  const { rows } = await query("SELECT * FROM foods WHERE id = $1", [id])
  return rows[0] || null
}

export const findOptionsByFoodId = async (foodId: number): Promise<Option[]> => {
  const { rows } = await query(
    "SELECT * FROM options WHERE food_id = $1 ORDER BY id",
    [foodId]
  )
  return rows
}