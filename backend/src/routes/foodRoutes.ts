import { Router } from "express"
import { getFoods, getFood } from "../controllers/foodController"

const router = Router()

router.get("/", getFoods)
router.get("/:id", getFood)

export default router