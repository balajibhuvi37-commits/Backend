
import express from 'express'
import dotenv from 'dotenv'
import studentRoutes from './studentRoutes.js'
import productRoutes from './productRoutes.js'

dotenv.config()

const app = express()

app.use(express.json())

app.use(studentRoutes)
app.use(productRoutes)

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
    console.log(`Server Running on http://localhost:${PORT}`)
})
  