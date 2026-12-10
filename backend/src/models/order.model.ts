export interface OrderItem {
  food_id: number
  name: string
  choices: string | null
  price: number
  quantity: number
}

export interface Order {
  id: number
  user_id: number
  address: string
  total: number
  status: string
  created_at: string
  items: OrderItem[]
}