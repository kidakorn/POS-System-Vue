import cors from 'cors'
import express from 'express'

import { errorHandler } from './middleware/error-handler.js'
import routes from './routes/index.js'

const app = express()

app.use(cors())
app.use(express.json())

app.use('/api', routes)

app.use((req, res) => {
  res.status(404).json({ message: 'Not found' })
})

app.use(errorHandler)

export default app
