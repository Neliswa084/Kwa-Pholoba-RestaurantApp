import { Request, Response } from "express"
import * as orderService from "../services/orderService"

export const placeOrder = async (req: Request, res: Response) => {
  const { address, items } = req.body

  if (!address || !String(address).trim()) {
    return res.status(400).json({ message: "Delivery address is required" })
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Your cart is empty" })
  }
  if (!req.user!.card_last4) {
    return res.status(400).json({ message: "Add a card before placing an order" })
  }

  for (const item of items) {
    const optionIds = item.option_ids === undefined ? [] : item.option_ids

    const validItem =
      Number.isInteger(item.food_id) &&
      Number.isInteger(item.quantity) &&
      item.quantity >= 1 &&
      item.quantity <= 20 &&
      Array.isArray(optionIds) &&
      optionIds.every((id: any) => Number.isInteger(id))

    if (!validItem) {
      return res.status(400).json({
        message: "Each item needs a food_id, a quantity from 1 to 20 and a list of option ids",
      })
    }
  }

  try {
    const lines = items.map((item: any) => ({
      food_id: item.food_id,
      quantity: item.quantity,
      option_ids: item.option_ids || [],
    }))

    const order = await orderService.createOrder(req.user!.id, String(address).trim(), lines)
    res.status(201).json({ message: "Order placed", order })
  } catch (error) {
    if (error instanceof orderService.OrderError) {
      return res.status(400).json({ message: error.message })
    }
    console.error(error)
    res.status(500).json({ message: "Error placing the order" })
  }
}