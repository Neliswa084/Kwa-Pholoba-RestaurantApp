import { Router } from "express"
import { protect } from "../middleware/authMiddleware"
import { registerUser, loginUser, getMe, updateMyInfo } from "../controllers/userController"

const router = Router()

router.post("/register", registerUser)
router.post("/login", loginUser)
router.get("/me", protect, getMe)
router.patch("/me", protect, updateMyInfo)

export default router