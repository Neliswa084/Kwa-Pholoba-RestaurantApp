import express from "express"
import dotenv from "dotenv"
import { testDbConnection } from "./config/database"
import { initDb } from "./config/initDb"
import cors from "cors"
import categoryRoutes from "./routes/categoryRoutes"
import foodRoutes from "./routes/foodRoutes"
import authRoutes from "./routes/authRoutes"
import orderRoutes from "./routes/orderRoutes"



dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000

const startServer = async () => {
    await testDbConnection()
    await initDb()

    app.use(express.json())
    app.use(cors())

    app.use("/api/categories", categoryRoutes)
    app.use("/api/foods", foodRoutes)
    app.use("/api/auth", authRoutes)
    app.use("/api/orders", orderRoutes)

    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`)
    })
}

startServer()