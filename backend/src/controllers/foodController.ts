import { Request, Response } from "express"
import * as foodService from "../services/foodService"

export const getFoods = async (req: Request, res: Response) => {
  try {
    const categoryId = req.query.category_id ? Number(req.query.category_id) : undefined
    const foods = await foodService.findAllFoods(categoryId)
    res.status(200).json(foods)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Error getting foods" })
  }
}

export const getFood = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id)

    if (isNaN(id)) {
      return res.status(400).json({ message: "Food id must be a number" })
    }

    const food = await foodService.findFoodById(id)
    if (!food) {
      return res.status(404).json({ message: "Food not found" })
    }

    const options = await foodService.findOptionsByFoodId(id)
    res.status(200).json({ ...food, options })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Error getting the food" })
  }
}