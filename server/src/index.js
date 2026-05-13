import express from 'express'
import cors from 'cors'
import { config } from 'dotenv'
import authRoutes from './routes/auth.js'
import vocabularyRoutes from './routes/vocabularies.js'
import listeningRoutes from './routes/listening.js'
import readingRoutes from './routes/reading.js'
import progressRoutes from './routes/progress.js'
import prisma from './prisma/client.js'

config()

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/vocabularies', vocabularyRoutes)
app.use('/api/listening', listeningRoutes)
app.use('/api/reading', readingRoutes)
app.use('/api/progress', progressRoutes)

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

// Seed categories on startup
const seedCategories = async () => {
  const categories = [
    { name: '商务', description: 'Business English' },
    { name: '日常', description: 'Daily Conversation' },
    { name: '旅行', description: 'Travel English' },
    { name: '科技', description: 'Technology' },
    { name: '金融', description: 'Finance' }
  ]

  for (const cat of categories) {
    await prisma.vocabularyCategory.upsert({
      where: { name: cat.name },
      update: {},
      create: cat
    })
  }
  console.log('Categories seeded')
}

seedCategories().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
  })
})
