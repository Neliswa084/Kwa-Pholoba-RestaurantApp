import { Router } from "express"
import { protect } from "../middleware/authMiddleware"
import { placeOrder } from "../controllers/orderController"

const router = Router()

router.post("/", protect, placeOrder)

export default router