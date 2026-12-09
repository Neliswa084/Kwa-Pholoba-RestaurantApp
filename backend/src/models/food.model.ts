export interface Food {
  id: number
  category_id: number
  name: string
  description: string
  price: number
  image_url: string | null
}

export interface Option {
  id: number
  food_id: number
  type: "side" | "drink" | "extra" | "ingredient"
  name: string
  price: number
}