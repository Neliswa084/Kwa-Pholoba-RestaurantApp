import { pool } from "../config/database"
import { findFoodById, findOptionsByFoodId } from "./foodService"
import { Order, OrderItem } from "../models/order.model"

export class OrderError extends Error {}

interface OrderLine {
  food_id: number
  quantity: number
  option_ids: number[]
}

// works out the name, choices and price of one item from the database
const buildItem = async (line: OrderLine): Promise<OrderItem> => {
  const food = await findFoodById(line.food_id)
  if (!food) {
    throw new OrderError("Food " + line.food_id + " does not exist")
  }

  // all the options of this food, then keep only the ones the customer chose
  const allOptions = await findOptionsByFoodId(food.id)
  const chosen = allOptions.filter((o) => line.option_ids.includes(o.id))

  if (chosen.length !== new Set(line.option_ids).size) {
    throw new OrderError("An option does not belong to " + food.name)
  }

  const sides = chosen.filter((o) => o.type === "side")
  const drinks = chosen.filter((o) => o.type === "drink")
  const extras = chosen.filter((o) => o.type === "extra")
  const removed = chosen.filter((o) => o.type === "ingredient")

  if (sides.length > 2) {
    throw new OrderError("Choose up to 2 sides for " + food.name)
  }
  if (drinks.length > 1) {
    throw new OrderError("Choose only 1 drink for " + food.name)
  }

  // the text that is saved with the order, for example: Sides: Chips, Salad · No Onion
  const parts: string[] = []
  if (sides.length > 0) parts.push("Sides: " + sides.map((o) => o.name).join(", "))
  if (drinks.length > 0) parts.push("Drink: " + drinks[0].name)
  if (extras.length > 0) parts.push("Extras: " + extras.map((o) => o.name).join(", "))
  if (removed.length > 0) parts.push("No " + removed.map((o) => o.name).join(", "))

  // base price plus the price of the chosen drink and extras (the others cost 0)
  let price = Number(food.price)
  for (const option of chosen) {
    price += Number(option.price)
  }

  return {
    food_id: food.id,
    name: food.name,
    choices: parts.length > 0 ? parts.join(" · ") : null,
    price: Math.round(price * 100) / 100,
    quantity: line.quantity,
  }
}

export const createOrder = async (
  userId: number,
  address: string,
  lines: OrderLine[]
): Promise<Order> => {
  const items: OrderItem[] = []
  for (const line of lines) {
    items.push(await buildItem(line))
  }

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  // the order and its items are saved together, or not at all
  const client = await pool.connect()
  try {
    await client.query("BEGIN")

    const orderResult = await client.query(
      "INSERT INTO orders (user_id, address, total) VALUES ($1, $2, $3) RETURNING *",
      [userId, address, total]
    )
    const order = orderResult.rows[0]

    for (const item of items) {
      await client.query(
        `INSERT INTO order_items (order_id, food_id, name, choices, price, quantity)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [order.id, item.food_id, item.name, item.choices, item.price, item.quantity]
      )
    }

    await client.query("COMMIT")
    return { ...order, items }
  } catch (error) {
    await client.query("ROLLBACK")
    throw error
  } finally {
    client.release()
  }
}