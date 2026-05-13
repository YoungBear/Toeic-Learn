# TOEIC Learning System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full-stack TOEIC learning system with React frontend, Express backend, SQLite database, supporting vocabulary, listening, and reading modules with user management.

**Architecture:** Monolithic app with Express API on port 3001, React SPA built with Vite, Nginx reverse proxy, SQLite via Prisma ORM. JWT authentication with stateless tokens.

**Tech Stack:** React 18 + Vite, Express.js, Prisma ORM, SQLite, JWT, bcryptjs, React Router

---

## File Structure

```
Toeic-Learn/
├── client/                           # React Frontend
│   ├── src/
│   │   ├── main.jsx                  # Entry point
│   │   ├── App.jsx                   # Root component
│   │   ├── index.css                 # Global styles
│   │   ├── api/
│   │   │   └── index.js              # Axios instance
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx       # Auth context
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── VocabularyList.jsx
│   │   │   ├── VocabularyPractice.jsx
│   │   │   ├── ListeningList.jsx
│   │   │   ├── ListeningPractice.jsx
│   │   │   ├── ReadingList.jsx
│   │   │   ├── ReadingArticle.jsx
│   │   │   ├── Profile.jsx
│   │   │   └── AdminDashboard.jsx
│   │   └── components/
│   │       ├── Layout.jsx
│   │       ├── VocabularyCard.jsx
│   │       └── PrivateRoute.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                           # Express Backend
│   ├── src/
│   │   ├── index.js                  # Server entry
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── vocabularies.js
│   │   │   ├── listening.js
│   │   │   ├── reading.js
│   │   │   └── progress.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── vocabularyController.js
│   │   │   ├── listeningController.js
│   │   │   ├── readingController.js
│   │   │   └── progressController.js
│   │   ├── middlewares/
│   │   │   └── auth.js
│   │   └── prisma/
│   │       └── client.js
│   ├── prisma/
│   │   └── schema.prisma
│   ├── package.json
│   └── .env
├── docker-compose.yml
├── Dockerfile.client
├── Dockerfile.server
└── nginx.conf
```

---

## Task 1: Project Scaffolding

**Files:**
- Create: `client/package.json`
- Create: `client/vite.config.js`
- Create: `client/index.html`
- Create: `server/package.json`
- Create: `server/.env`
- Create: `docker-compose.yml`
- Create: `Dockerfile.client`
- Create: `Dockerfile.server`
- Create: `nginx.conf`

- [ ] **Step 1: Create client directory structure and package.json**

```bash
mkdir -p client/src/client/api client/src/contexts client/src/pages client/src/components
```

```json
{
  "name": "toeic-learn-client",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.22.0",
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.0",
    "vite": "^5.0.0"
  }
}
```

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  }
})
```

```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>托业学习系统</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- [ ] **Step 2: Create server directory structure and package.json**

```bash
mkdir -p server/src/routes server/src/controllers server/src/middlewares server/src/prisma server/prisma
```

```json
{
  "name": "toeic-learn-server",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "node --watch src/index.js",
    "db:push": "prisma db push",
    "db:generate": "prisma generate",
    "start": "node src/index.js"
  },
  "dependencies": {
    "@prisma/client": "^5.10.0",
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "express": "^4.18.2",
    "jsonwebtoken": "^9.0.2"
  },
  "devDependencies": {
    "prisma": "^5.10.0"
  }
}
```

```env
DATABASE_URL="file:./toeic.db"
JWT_SECRET="your-secret-key-change-in-production"
PORT=3001
```

- [ ] **Step 3: Create Docker and Nginx configuration files**

```yaml
version: '3.8'
services:
  api:
    build:
      context: ./server
      dockerfile: Dockerfile.server
    ports:
      - "3001:3001"
    volumes:
      - ./server:/app
      - db-data:/app/prisma
    environment:
      - DATABASE_URL=file:/app/prisma/toeic.db
      - JWT_SECRET=${JWT_SECRET:-secret-key}
      - PORT=3001
    restart: unless-stopped

  web:
    build:
      context: ./client
      dockerfile: Dockerfile.client
    ports:
      - "80:80"
    depends_on:
      - api
    restart: unless-stopped

volumes:
  db-data:
```

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3001
CMD ["npm", "start"]
```

```dockerfile
FROM node:20-alpine as builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

```nginx
server {
    listen 80;
    server_name _;

    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://api:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

- [ ] **Step 4: Install dependencies**

Run: `cd client && npm install && cd ../server && npm install`
Expected: Dependencies installed successfully

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: project scaffolding with Docker and Nginx"
```

---

## Task 2: Database Schema

**Files:**
- Create: `server/prisma/schema.prisma`

- [ ] **Step 1: Write Prisma schema**

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model User {
  id        Int      @id @default(autoincrement())
  username  String   @unique
  email     String   @unique
  password  String
  role      String   @default("user") // user or admin
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  progress       UserProgress[]
  wrongQuestions UserWrongQuestion[]
}

model VocabularyCategory {
  id          Int      @id @default(autoincrement())
  name        String   @unique
  description String?

  vocabularies Vocabulary[]
}

model Vocabulary {
  id         Int      @id @default(autoincrement())
  word       String
  phonetic   String?
  meaning    String
  example    String?
  categoryId Int
  createdAt  DateTime @default(now())

  category  VocabularyCategory @relation(fields: [categoryId], references: [id])
  progress  UserProgress[]
}

model ListeningQuestion {
  id           Int      @id @default(autoincrement())
  title        String
  audioUrl     String
  transcript   String?
  options      String   // JSON array
  correctAnswer String
  createdAt    DateTime @default(now())
}

model ReadingPassage {
  id        Int      @id @default(autoincrement())
  title     String
  content   String
  questions String   // JSON array with question objects
  createdAt DateTime @default(now())
}

model UserProgress {
  id           Int      @id @default(autoincrement())
  userId       Int
  vocabularyId Int
  masteryLevel Int      @default(0) // 0-5
  lastReviewedAt DateTime?

  user       User       @relation(fields: [userId], references: [id])
  vocabulary Vocabulary @relation(fields: [vocabularyId], references: [id])

  @@unique([userId, vocabularyId])
}

model UserWrongQuestion {
  id          Int      @id @default(autoincrement())
  userId      Int
  questionType String  // vocabulary, listening, reading
  questionId  Int
  wrongAnswer String
  createdAt   DateTime @default(now())

  user User @relation(fields: [userId], references: [id])
}
```

- [ ] **Step 2: Generate Prisma client**

Run: `cd server && npx prisma generate`
Expected: Prisma Client generated

- [ ] **Step 3: Push schema to database**

Run: `cd server && npx prisma db push`
Expected: Database schema created

- [ ] **Step 4: Commit**

```bash
git add server/prisma/schema.prisma
git commit -m "feat: add Prisma schema with User, Vocabulary, Listening, Reading models"
```

---

## Task 3: Express Server Setup

**Files:**
- Create: `server/src/index.js`
- Create: `server/src/prisma/client.js`
- Create: `server/src/middlewares/auth.js`

- [ ] **Step 1: Create Prisma client instance**

```javascript
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default prisma
```

- [ ] **Step 2: Create auth middleware**

```javascript
import jwt from 'jsonwebtoken'

export const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' })
  }

  const token = authHeader.split(' ')[1]

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = decoded
    next()
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' })
  }
}

export const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' })
  }
  next()
}
```

- [ ] **Step 3: Create Express server entry point**

```javascript
import express from 'express'
import cors from 'cors'
import { config } from 'dotenv'
import authRoutes from './routes/auth.js'
import vocabularyRoutes from './routes/vocabularies.js'
import listeningRoutes from './routes/listening.js'
import readingRoutes from './routes/reading.js'
import progressRoutes from './routes/progress.js'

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

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
```

- [ ] **Step 4: Test server starts**

Run: `cd server && npm run dev`
Expected: Server running on port 3001

- [ ] **Step 5: Commit**

```bash
git add server/src/index.js server/src/prisma/client.js server/src/middlewares/auth.js
git commit -m "feat: Express server setup with routes"
```

---

## Task 4: Authentication API

**Files:**
- Create: `server/src/routes/auth.js`
- Create: `server/src/controllers/authController.js`

- [ ] **Step 1: Create auth controller**

```javascript
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import prisma from '../prisma/client.js'

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )
}

export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' })
    }

    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ username }, { email }] }
    })

    if (existingUser) {
      return res.status(400).json({ error: 'Username or email already exists' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: { username, email, password: hashedPassword }
    })

    const token = generateToken(user)

    res.status(201).json({ token, user: { id: user.id, username, email, role: user.role } })
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' })
  }
}

export const login = async (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' })
    }

    const user = await prisma.user.findUnique({ where: { username } })

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const isValid = await bcrypt.compare(password, user.password)

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const token = generateToken(user)

    res.json({ token, user: { id: user.id, username: user.username, email: user.email, role: user.role } })
  } catch (error) {
    res.status(500).json({ error: 'Login failed' })
  }
}

export const getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, username: true, email: true, role: true, createdAt: true }
    })

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    res.json(user)
  } catch (error) {
    res.status(500).json({ error: 'Failed to get user' })
  }
}
```

- [ ] **Step 2: Create auth routes**

```javascript
import { Router } from 'express'
import { register, login, getMe } from '../controllers/authController.js'
import { authenticate } from '../middlewares/auth.js'

const router = Router()

router.post('/register', register)
router.post('/login', login)
router.get('/me', authenticate, getMe)

export default router
```

- [ ] **Step 3: Test auth endpoints**

Run: `curl -X POST http://localhost:3001/api/auth/register -H "Content-Type: application/json" -d '{"username":"test","email":"test@example.com","password":"password123"}'`
Expected: Returns token and user data

Run: `curl -X POST http://localhost:3001/api/auth/login -H "Content-Type: application/json" -d '{"username":"test","password":"password123"}'`
Expected: Returns token and user data

- [ ] **Step 4: Commit**

```bash
git add server/src/routes/auth.js server/src/controllers/authController.js
git commit -m "feat: add user registration and login endpoints"
```

---

## Task 5: Vocabulary API

**Files:**
- Create: `server/src/routes/vocabularies.js`
- Create: `server/src/controllers/vocabularyController.js`

- [ ] **Step 1: Create vocabulary controller**

```javascript
import prisma from '../prisma/client.js'

export const getVocabularies = async (req, res) => {
  try {
    const { categoryId, search } = req.query

    const where = {}
    if (categoryId) where.categoryId = parseInt(categoryId)
    if (search) where.word = { contains: search }

    const vocabularies = await prisma.vocabulary.findMany({
      where,
      include: { category: true },
      orderBy: { createdAt: 'desc' }
    })

    res.json(vocabularies)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch vocabularies' })
  }
}

export const getVocabularyById = async (req, res) => {
  try {
    const { id } = req.params

    const vocabulary = await prisma.vocabulary.findUnique({
      where: { id: parseInt(id) },
      include: { category: true }
    })

    if (!vocabulary) {
      return res.status(404).json({ error: 'Vocabulary not found' })
    }

    res.json(vocabulary)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch vocabulary' })
  }
}

export const createVocabulary = async (req, res) => {
  try {
    const { word, phonetic, meaning, example, categoryId } = req.body

    if (!word || !meaning || !categoryId) {
      return res.status(400).json({ error: 'Word, meaning and categoryId are required' })
    }

    const vocabulary = await prisma.vocabulary.create({
      data: { word, phonetic, meaning, example, categoryId: parseInt(categoryId) }
    })

    res.status(201).json(vocabulary)
  } catch (error) {
    res.status(500).json({ error: 'Failed to create vocabulary' })
  }
}

export const updateVocabulary = async (req, res) => {
  try {
    const { id } = req.params
    const { word, phonetic, meaning, example, categoryId } = req.body

    const vocabulary = await prisma.vocabulary.update({
      where: { id: parseInt(id) },
      data: { word, phonetic, meaning, example, categoryId: parseInt(categoryId) }
    })

    res.json(vocabulary)
  } catch (error) {
    res.status(500).json({ error: 'Failed to update vocabulary' })
  }
}

export const deleteVocabulary = async (req, res) => {
  try {
    const { id } = req.params

    await prisma.vocabulary.delete({
      where: { id: parseInt(id) }
    })

    res.json({ message: 'Vocabulary deleted' })
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete vocabulary' })
  }
}

export const getCategories = async (req, res) => {
  try {
    const categories = await prisma.vocabularyCategory.findMany({
      include: { _count: { select: { vocabularies: true } } }
    })
    res.json(categories)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories' })
  }
}

export const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body

    if (!name) {
      return res.status(400).json({ error: 'Category name is required' })
    }

    const category = await prisma.vocabularyCategory.create({
      data: { name, description }
    })

    res.status(201).json(category)
  } catch (error) {
    res.status(500).json({ error: 'Failed to create category' })
  }
}
```

- [ ] **Step 2: Create vocabulary routes**

```javascript
import { Router } from 'express'
import {
  getVocabularies,
  getVocabularyById,
  createVocabulary,
  updateVocabulary,
  deleteVocabulary,
  getCategories,
  createCategory
} from '../controllers/vocabularyController.js'
import { authenticate, requireAdmin } from '../middlewares/auth.js'

const router = Router()

router.get('/', getVocabularies)
router.get('/categories', getCategories)
router.get('/:id', getVocabularyById)

router.post('/', authenticate, requireAdmin, createVocabulary)
router.put('/:id', authenticate, requireAdmin, updateVocabulary)
router.delete('/:id', authenticate, requireAdmin, deleteVocabulary)
router.post('/categories', authenticate, requireAdmin, createCategory)

export default router
```

- [ ] **Step 3: Seed initial categories**

```javascript
// Add to server/src/index.js after routes setup
import prisma from './prisma/client.js'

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

seedCategories()
```

- [ ] **Step 4: Commit**

```bash
git add server/src/routes/vocabularies.js server/src/controllers/vocabularyController.js
git commit -m "feat: add vocabulary CRUD and categories endpoints"
```

---

## Task 6: Progress API

**Files:**
- Create: `server/src/routes/progress.js`
- Create: `server/src/controllers/progressController.js`

- [ ] **Step 1: Create progress controller**

```javascript
import prisma from '../prisma/client.js'

export const getProgress = async (req, res) => {
  try {
    const progress = await prisma.userProgress.findMany({
      where: { userId: req.user.id },
      include: { vocabulary: { include: { category: true } } }
    })

    res.json(progress)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch progress' })
  }
}

export const recordReview = async (req, res) => {
  try {
    const { vocabularyId, correct } = req.body

    const existing = await prisma.userProgress.findUnique({
      where: {
        userId_vocabularyId: {
          userId: req.user.id,
          vocabularyId
        }
      }
    })

    if (existing) {
      const newLevel = correct
        ? Math.min(existing.masteryLevel + 1, 5)
        : Math.max(existing.masteryLevel - 1, 0)

      const updated = await prisma.userProgress.update({
        where: { id: existing.id },
        data: {
          masteryLevel: newLevel,
          lastReviewedAt: new Date()
        }
      })
      return res.json(updated)
    }

    const progress = await prisma.userProgress.create({
      data: {
        userId: req.user.id,
        vocabularyId,
        masteryLevel: correct ? 1 : 0,
        lastReviewedAt: new Date()
      }
    })

    res.status(201).json(progress)
  } catch (error) {
    res.status(500).json({ error: 'Failed to record review' })
  }
}

export const getWrongQuestions = async (req, res) => {
  try {
    const wrongQuestions = await prisma.userWrongQuestion.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' }
    })

    res.json(wrongQuestions)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch wrong questions' })
  }
}

export const addWrongQuestion = async (req, res) => {
  try {
    const { questionType, questionId, wrongAnswer } = req.body

    const wrong = await prisma.userWrongQuestion.create({
      data: {
        userId: req.user.id,
        questionType,
        questionId,
        wrongAnswer
      }
    })

    res.status(201).json(wrong)
  } catch (error) {
    res.status(500).json({ error: 'Failed to add wrong question' })
  }
}
```

- [ ] **Step 2: Create progress routes**

```javascript
import { Router } from 'express'
import { getProgress, recordReview, getWrongQuestions, addWrongQuestion } from '../controllers/progressController.js'
import { authenticate } from '../middlewares/auth.js'

const router = Router()

router.use(authenticate)

router.get('/', getProgress)
router.post('/review', recordReview)
router.get('/wrong-questions', getWrongQuestions)
router.post('/wrong-questions', addWrongQuestion)

export default router
```

- [ ] **Step 3: Commit**

```bash
git add server/src/routes/progress.js server/src/controllers/progressController.js
git commit -m "feat: add progress tracking and wrong questions endpoints"
```

---

## Task 7: Listening and Reading API

**Files:**
- Create: `server/src/routes/listening.js`
- Create: `server/src/controllers/listeningController.js`
- Create: `server/src/routes/reading.js`
- Create: `server/src/controllers/readingController.js`

- [ ] **Step 1: Create listening controller**

```javascript
import prisma from '../prisma/client.js'

export const getListeningQuestions = async (req, res) => {
  try {
    const questions = await prisma.listeningQuestion.findMany({
      orderBy: { createdAt: 'desc' }
    })

    const formatted = questions.map(q => ({
      ...q,
      options: JSON.parse(q.options)
    }))

    res.json(formatted)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch listening questions' })
  }
}

export const getListeningById = async (req, res) => {
  try {
    const { id } = req.params

    const question = await prisma.listeningQuestion.findUnique({
      where: { id: parseInt(id) }
    })

    if (!question) {
      return res.status(404).json({ error: 'Question not found' })
    }

    res.json({ ...question, options: JSON.parse(question.options) })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch question' })
  }
}

export const createListening = async (req, res) => {
  try {
    const { title, audioUrl, transcript, options, correctAnswer } = req.body

    if (!title || !audioUrl || !correctAnswer) {
      return res.status(400).json({ error: 'Title, audioUrl and correctAnswer are required' })
    }

    const question = await prisma.listeningQuestion.create({
      data: {
        title,
        audioUrl,
        transcript,
        options: JSON.stringify(options || []),
        correctAnswer
      }
    })

    res.status(201).json({ ...question, options: JSON.parse(question.options) })
  } catch (error) {
    res.status(500).json({ error: 'Failed to create question' })
  }
}

export const updateListening = async (req, res) => {
  try {
    const { id } = req.params
    const { title, audioUrl, transcript, options, correctAnswer } = req.body

    const question = await prisma.listeningQuestion.update({
      where: { id: parseInt(id) },
      data: {
        title,
        audioUrl,
        transcript,
        options: options ? JSON.stringify(options) : undefined,
        correctAnswer
      }
    })

    res.json({ ...question, options: JSON.parse(question.options) })
  } catch (error) {
    res.status(500).json({ error: 'Failed to update question' })
  }
}

export const deleteListening = async (req, res) => {
  try {
    const { id } = req.params

    await prisma.listeningQuestion.delete({
      where: { id: parseInt(id) }
    })

    res.json({ message: 'Question deleted' })
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete question' })
  }
}
```

- [ ] **Step 2: Create listening routes**

```javascript
import { Router } from 'express'
import { getListeningQuestions, getListeningById, createListening, updateListening, deleteListening } from '../controllers/listeningController.js'
import { authenticate, requireAdmin } from '../middlewares/auth.js'

const router = Router()

router.get('/', getListeningQuestions)
router.get('/:id', getListeningById)

router.post('/', authenticate, requireAdmin, createListening)
router.put('/:id', authenticate, requireAdmin, updateListening)
router.delete('/:id', authenticate, requireAdmin, deleteListening)

export default router
```

- [ ] **Step 3: Create reading controller**

```javascript
import prisma from '../prisma/client.js'

export const getReadingPassages = async (req, res) => {
  try {
    const passages = await prisma.readingPassage.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        content: true,
        createdAt: true
      }
    })

    res.json(passages)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch passages' })
  }
}

export const getReadingById = async (req, res) => {
  try {
    const { id } = req.params

    const passage = await prisma.readingPassage.findUnique({
      where: { id: parseInt(id) }
    })

    if (!passage) {
      return res.status(404).json({ error: 'Passage not found' })
    }

    res.json({ ...passage, questions: JSON.parse(passage.questions) })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch passage' })
  }
}

export const createReading = async (req, res) => {
  try {
    const { title, content, questions } = req.body

    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required' })
    }

    const passage = await prisma.readingPassage.create({
      data: {
        title,
        content,
        questions: JSON.stringify(questions || [])
      }
    })

    res.status(201).json({ ...passage, questions: JSON.parse(passage.questions) })
  } catch (error) {
    res.status(500).json({ error: 'Failed to create passage' })
  }
}

export const updateReading = async (req, res) => {
  try {
    const { id } = req.params
    const { title, content, questions } = req.body

    const passage = await prisma.readingPassage.update({
      where: { id: parseInt(id) },
      data: {
        title,
        content,
        questions: questions ? JSON.stringify(questions) : undefined
      }
    })

    res.json({ ...passage, questions: JSON.parse(passage.questions) })
  } catch (error) {
    res.status(500).json({ error: 'Failed to update passage' })
  }
}

export const deleteReading = async (req, res) => {
  try {
    const { id } = req.params

    await prisma.readingPassage.delete({
      where: { id: parseInt(id) }
    })

    res.json({ message: 'Passage deleted' })
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete passage' })
  }
}
```

- [ ] **Step 4: Create reading routes**

```javascript
import { Router } from 'express'
import { getReadingPassages, getReadingById, createReading, updateReading, deleteReading } from '../controllers/readingController.js'
import { authenticate, requireAdmin } from '../middlewares/auth.js'

const router = Router()

router.get('/', getReadingPassages)
router.get('/:id', getReadingById)

router.post('/', authenticate, requireAdmin, createReading)
router.put('/:id', authenticate, requireAdmin, updateReading)
router.delete('/:id', authenticate, requireAdmin, deleteReading)

export default router
```

- [ ] **Step 5: Commit**

```bash
git add server/src/routes/listening.js server/src/controllers/listeningController.js server/src/routes/reading.js server/src/controllers/readingController.js
git commit -m "feat: add listening and reading CRUD endpoints"
```

---

## Task 8: React Frontend Setup

**Files:**
- Create: `client/src/main.jsx`
- Create: `client/src/App.jsx`
- Create: `client/src/index.css`
- Create: `client/src/api/index.js`

- [ ] **Step 1: Create React entry point**

```javascript
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './contexts/AuthContext'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
)
```

- [ ] **Step 2: Create API client**

```javascript
import axios from 'axios'

const api = axios.create({
  baseURL: '/api'
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
```

- [ ] **Step 3: Create AuthContext**

```javascript
import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      api.get('/auth/me')
        .then(res => setUser(res.data))
        .catch(() => localStorage.removeItem('token'))
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (username, password) => {
    const res = await api.post('/auth/login', { username, password })
    localStorage.setItem('token', res.data.token)
    setUser(res.data.user)
    return res.data
  }

  const register = async (username, email, password) => {
    const res = await api.post('/auth/register', { username, email, password })
    localStorage.setItem('token', res.data.token)
    setUser(res.data.user)
    return res.data
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
```

- [ ] **Step 4: Create basic App with routing**

```javascript
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import Layout from './components/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import VocabularyList from './pages/VocabularyList'
import VocabularyPractice from './pages/VocabularyPractice'
import Profile from './pages/Profile'
import PrivateRoute from './components/PrivateRoute'

function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return <div>Loading...</div>
  }

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="vocabulary" element={
          <PrivateRoute><VocabularyList /></PrivateRoute>
        } />
        <Route path="vocabulary/practice" element={
          <PrivateRoute><VocabularyPractice /></PrivateRoute>
        } />
        <Route path="profile" element={
          <PrivateRoute><Profile /></PrivateRoute>
        } />
        <Route path="*" element={<Navigate to="/" />} />
      </Route>
    </Routes>
  )
}

export default App
```

- [ ] **Step 5: Create Layout component**

```javascript
import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-brand">
          <Link to="/">托业学习</Link>
        </div>
        <div className="nav-links">
          {user ? (
            <>
              <Link to="/vocabulary">词汇</Link>
              <Link to="/vocabulary/practice">练习</Link>
              <Link to="/profile">{user.username}</Link>
              <button onClick={handleLogout}>登出</button>
            </>
          ) : (
            <>
              <Link to="/login">登录</Link>
              <Link to="/register">注册</Link>
            </>
          )}
        </div>
      </nav>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}
```

- [ ] **Step 6: Create PrivateRoute component**

```javascript
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function PrivateRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" />
}
```

- [ ] **Step 7: Create global CSS**

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  line-height: 1.6;
  color: #333;
  background: #f5f5f5;
}

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background: #2c3e50;
  color: white;
}

.nav-brand a {
  font-size: 1.5rem;
  font-weight: bold;
  color: white;
  text-decoration: none;
}

.nav-links {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.nav-links a {
  color: white;
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  transition: background 0.2s;
}

.nav-links a:hover {
  background: rgba(255,255,255,0.1);
}

.nav-links button {
  background: #e74c3c;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
}

.main-content {
  max-width: 1200px;
  margin: 2rem auto;
  padding: 0 2rem;
}

.btn {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  text-decoration: none;
  transition: background 0.2s;
}

.btn:hover {
  background: #2980b9;
}

.btn:disabled {
  background: #95a5a6;
  cursor: not-allowed;
}

.card {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  margin-bottom: 1rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: #3498db;
}

.grid {
  display: grid;
  gap: 1rem;
}

.grid-2 {
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
}

.grid-3 {
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
}
```

- [ ] **Step 8: Commit**

```bash
git add client/src/
git commit -m "feat: React frontend setup with routing and auth context"
```

---

## Task 9: Home and Auth Pages

**Files:**
- Create: `client/src/pages/Home.jsx`
- Create: `client/src/pages/Login.jsx`
- Create: `client/src/pages/Register.jsx`

- [ ] **Step 1: Create Home page**

```javascript
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Home() {
  const { user } = useAuth()

  return (
    <div className="home">
      <div className="hero">
        <h1>欢迎使用托业学习系统</h1>
        <p>高效备考托业，提升英语能力</p>
        {!user && (
          <div className="hero-actions">
            <Link to="/register" className="btn">立即注册</Link>
            <Link to="/login" className="btn btn-secondary">登录</Link>
          </div>
        )}
      </div>

      <div className="features grid grid-3">
        <div className="card">
          <h3>词汇学习</h3>
          <p>丰富的托业词汇库，支持多种练习模式</p>
        </div>
        <div className="card">
          <h3>听力训练</h3>
          <p>真实的听力材料，帮助提升听力理解</p>
        </div>
        <div className="card">
          <h3>阅读理解</h3>
          <p>全面的阅读练习，提高阅读速度</p>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create Login page**

```javascript
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(username, password)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || '登录失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="card" style={{ maxWidth: '400px', margin: '2rem auto' }}>
        <h2>登录</h2>
        {error && <div className="error" style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>用户名</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn" disabled={loading} style={{ width: '100%' }}>
            {loading ? '登录中...' : '登录'}
          </button>
        </form>
        <p style={{ marginTop: '1rem', textAlign: 'center' }}>
          还没有账号？<Link to="/register">立即注册</Link>
        </p>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Create Register page**

```javascript
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Register() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('两次密码输入不一致')
      return
    }

    if (password.length < 6) {
      setError('密码至少6位')
      return
    }

    setLoading(true)

    try {
      await register(username, email, password)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || '注册失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-page">
      <div className="card" style={{ maxWidth: '400px', margin: '2rem auto' }}>
        <h2>注册</h2>
        {error && <div className="error" style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>用户名</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              minLength={3}
            />
          </div>
          <div className="form-group">
            <label>邮箱</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
          <div className="form-group">
            <label>确认密码</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn" disabled={loading} style={{ width: '100%' }}>
            {loading ? '注册中...' : '注册'}
          </button>
        </form>
        <p style={{ marginTop: '1rem', textAlign: 'center' }}>
          已有账号？<Link to="/login">立即登录</Link>
        </p>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add client/src/pages/Home.jsx client/src/pages/Login.jsx client/src/pages/Register.jsx
git commit -m "feat: add Home, Login, Register pages"
```

---

## Task 10: Vocabulary Pages

**Files:**
- Create: `client/src/pages/VocabularyList.jsx`
- Create: `client/src/pages/VocabularyPractice.jsx`

- [ ] **Step 1: Create VocabularyList page**

```javascript
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'

export default function VocabularyList() {
  const [vocabularies, setVocabularies] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCategories()
    fetchVocabularies()
  }, [])

  useEffect(() => {
    fetchVocabularies()
  }, [selectedCategory])

  const fetchCategories = async () => {
    try {
      const res = await api.get('/vocabularies/categories')
      setCategories(res.data)
    } catch (err) {
      console.error('Failed to fetch categories', err)
    }
  }

  const fetchVocabularies = async () => {
    try {
      setLoading(true)
      const params = {}
      if (selectedCategory) params.categoryId = selectedCategory
      if (search) params.search = search

      const res = await api.get('/vocabularies', { params })
      setVocabularies(res.data)
    } catch (err) {
      console.error('Failed to fetch vocabularies', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    fetchVocabularies()
  }

  return (
    <div className="vocabulary-list">
      <div className="page-header">
        <h1>词汇学习</h1>
        <Link to="/vocabulary/practice" className="btn">开始练习</Link>
      </div>

      <div className="filters card">
        <form onSubmit={handleSearch} className="filter-row">
          <input
            type="text"
            placeholder="搜索单词..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">所有分类</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
          <button type="submit" className="btn">搜索</button>
        </form>
      </div>

      {loading ? (
        <p>加载中...</p>
      ) : (
        <div className="vocabulary-grid grid grid-2">
          {vocabularies.map(vocab => (
            <div key={vocab.id} className="card vocabulary-card">
              <div className="word">{vocab.word}</div>
              {vocab.phonetic && <div className="phonetic">{vocab.phonetic}</div>}
              <div className="meaning">{vocab.meaning}</div>
              {vocab.example && <div className="example">{vocab.example}</div>}
              <div className="category-tag">{vocab.category?.name}</div>
            </div>
          ))}
        </div>
      )}

      {!loading && vocabularies.length === 0 && (
        <div className="card">
          <p style={{ textAlign: 'center', color: '#666' }}>暂无词汇</p>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Create VocabularyPractice page**

```javascript
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function VocabularyPractice() {
  const [vocabularies, setVocabularies] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)
  const [mode, setMode] = useState('card') // card, quiz
  const [options, setOptions] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetchVocabularies()
  }, [])

  const fetchVocabularies = async () => {
    try {
      const res = await api.get('/vocabularies')
      if (res.data.length === 0) {
        navigate('/vocabulary')
        return
      }
      setVocabularies(res.data)
      generateOptions(res.data)
    } catch (err) {
      console.error('Failed to fetch vocabularies', err)
    } finally {
      setLoading(false)
    }
  }

  const generateOptions = (vocabs) => {
    // Generate 4 random options including correct answer
    const correct = vocabs[currentIndex]
    const others = vocabs.filter(v => v.id !== correct.id)
    const shuffled = others.sort(() => Math.random() - 0.5).slice(0, 3)
    const allOptions = [...shuffled, correct].sort(() => Math.random() - 0.5)
    setOptions(allOptions.map(o => ({ id: o.id, meaning: o.meaning })))
  }

  const currentVocab = vocabularies[currentIndex]

  const handleCorrect = async () => {
    try {
      await api.post('/progress/review', {
        vocabularyId: currentVocab.id,
        correct: true
      })
    } catch (err) {
      console.error('Failed to record progress', err)
    }
    nextVocab()
  }

  const handleWrong = async (selectedId) => {
    try {
      await api.post('/progress/review', {
        vocabularyId: currentVocab.id,
        correct: false
      })
      await api.post('/progress/wrong-questions', {
        questionType: 'vocabulary',
        questionId: currentVocab.id,
        wrongAnswer: options.find(o => o.id === selectedId)?.meaning
      })
    } catch (err) {
      console.error('Failed to record wrong answer', err)
    }
    nextVocab()
  }

  const nextVocab = () => {
    if (currentIndex < vocabularies.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setShowAnswer(false)
      generateOptions(vocabularies)
    } else {
      navigate('/vocabulary')
    }
  }

  if (loading) return <p>加载中...</p>
  if (!currentVocab) return <p>暂无词汇</p>

  return (
    <div className="vocabulary-practice">
      <div className="page-header">
        <h1>词汇练习</h1>
        <div className="mode-toggle">
          <button
            className={mode === 'card' ? 'btn active' : 'btn'}
            onClick={() => setMode('card')}
          >
            单词卡
          </button>
          <button
            className={mode === 'quiz' ? 'btn active' : 'btn'}
            onClick={() => setMode('quiz')}
          >
            选择题
          </button>
        </div>
      </div>

      <div className="progress-info">
        <span>进度: {currentIndex + 1} / {vocabularies.length}</span>
      </div>

      <div className="practice-area">
        {mode === 'card' ? (
          <div className="card practice-card">
            <div className="word">{currentVocab.word}</div>
            {currentVocab.phonetic && <div className="phonetic">{currentVocab.phonetic}</div>}
            {showAnswer && (
              <>
                <div className="meaning">{currentVocab.meaning}</div>
                {currentVocab.example && <div className="example">{currentVocab.example}</div>}
              </>
            )}
            {!showAnswer && (
              <button className="btn" onClick={() => setShowAnswer(true)}>显示答案</button>
            )}
            {showAnswer && (
              <div className="practice-actions">
                <button className="btn btn-wrong" onClick={() => handleWrong(currentVocab.id)}>不认识</button>
                <button className="btn btn-correct" onClick={handleCorrect}>认识</button>
              </div>
            )}
          </div>
        ) : (
          <div className="card practice-card">
            <div className="word">{currentVocab.word}</div>
            <div className="options">
              {options.map(opt => (
                <button
                  key={opt.id}
                  className="option-btn"
                  onClick={() => handleWrong(opt.id)}
                >
                  {opt.meaning}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Add practice page styles**

Add to `client/src/index.css`:

```css
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.filter-row {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.search-input {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.vocabulary-card {
  position: relative;
}

.vocabulary-card .word {
  font-size: 1.5rem;
  font-weight: bold;
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.vocabulary-card .phonetic {
  color: #666;
  font-style: italic;
  margin-bottom: 0.5rem;
}

.vocabulary-card .meaning {
  color: #333;
  margin-bottom: 0.5rem;
}

.vocabulary-card .example {
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}

.category-tag {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: #3498db;
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
}

.mode-toggle {
  display: flex;
  gap: 0.5rem;
}

.mode-toggle .btn.active {
  background: #2c3e50;
}

.progress-info {
  text-align: center;
  margin-bottom: 1rem;
  color: #666;
}

.practice-card {
  max-width: 600px;
  margin: 0 auto;
  text-align: center;
  padding: 3rem;
}

.practice-card .word {
  font-size: 3rem;
  font-weight: bold;
  margin-bottom: 1rem;
}

.practice-card .phonetic {
  font-size: 1.5rem;
  color: #666;
  margin-bottom: 1rem;
}

.practice-card .meaning {
  font-size: 1.5rem;
  color: #2c3e50;
  margin-bottom: 1rem;
}

.practice-card .example {
  color: #666;
  margin-bottom: 2rem;
}

.practice-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.btn-wrong {
  background: #e74c3c;
}

.btn-wrong:hover {
  background: #c0392b;
}

.btn-correct {
  background: #27ae60;
}

.btn-correct:hover {
  background: #229954;
}

.options {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 2rem;
}

.option-btn {
  padding: 1rem;
  background: #ecf0f1;
  border: 2px solid #bdc3c7;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
}

.option-btn:hover {
  background: #3498db;
  color: white;
  border-color: #3498db;
}
```

- [ ] **Step 4: Commit**

```bash
git add client/src/pages/VocabularyList.jsx client/src/pages/VocabularyPractice.jsx
git add client/src/index.css
git commit -m "feat: add vocabulary list and practice pages"
```

---

## Task 11: Profile Page

**Files:**
- Create: `client/src/pages/Profile.jsx`

- [ ] **Step 1: Create Profile page**

```javascript
import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import api from '../api'

export default function Profile() {
  const { user } = useAuth()
  const [progress, setProgress] = useState([])
  const [wrongQuestions, setWrongQuestions] = useState([])
  const [stats, setStats] = useState({
    totalLearned: 0,
    mastered: 0,
    learning: 0,
    wrongCount: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProgress()
    fetchWrongQuestions()
  }, [])

  const fetchProgress = async () => {
    try {
      const res = await api.get('/progress')
      setProgress(res.data)

      const total = res.data.length
      const mastered = res.data.filter(p => p.masteryLevel >= 4).length
      const learning = res.data.filter(p => p.masteryLevel > 0 && p.masteryLevel < 4).length

      setStats(prev => ({
        ...prev,
        totalLearned: total,
        mastered,
        learning
      }))
    } catch (err) {
      console.error('Failed to fetch progress', err)
    }
  }

  const fetchWrongQuestions = async () => {
    try {
      const res = await api.get('/progress/wrong-questions')
      setWrongQuestions(res.data)
      setStats(prev => ({ ...prev, wrongCount: res.data.length }))
    } catch (err) {
      console.error('Failed to fetch wrong questions', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <p>加载中...</p>

  return (
    <div className="profile">
      <h1>个人中心</h1>

      <div className="profile-header card">
        <div className="user-info">
          <h2>{user.username}</h2>
          <p>{user.email}</p>
          <span className="role-badge">{user.role === 'admin' ? '管理员' : '普通用户'}</span>
        </div>
      </div>

      <div className="stats-grid grid grid-4">
        <div className="stat-card card">
          <div className="stat-value">{stats.totalLearned}</div>
          <div className="stat-label">已学习</div>
        </div>
        <div className="stat-card card">
          <div className="stat-value">{stats.learning}</div>
          <div className="stat-label">学习中</div>
        </div>
        <div className="stat-card card">
          <div className="stat-value">{stats.mastered}</div>
          <div className="stat-label">已掌握</div>
        </div>
        <div className="stat-card card">
          <div className="stat-value">{stats.wrongCount}</div>
          <div className="stat-label">错题数</div>
        </div>
      </div>

      <div className="wrong-questions">
        <h2>错题本</h2>
        {wrongQuestions.length === 0 ? (
          <div className="card">
            <p style={{ textAlign: 'center', color: '#666' }}>暂无错题记录</p>
          </div>
        ) : (
          <div className="grid grid-2">
            {wrongQuestions.slice(0, 10).map(wq => (
              <div key={wq.id} className="card wrong-card">
                <div className="wrong-type">{wq.questionType}</div>
                <div className="wrong-answer">错误答案: {wq.wrongAnswer}</div>
                <div className="wrong-date">
                  {new Date(wq.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Add profile styles**

Add to `client/src/index.css`:

```css
.profile-header {
  display: flex;
  align-items: center;
  margin-bottom: 2rem;
}

.user-info h2 {
  margin-bottom: 0.5rem;
}

.user-info p {
  color: #666;
  margin-bottom: 0.5rem;
}

.role-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  background: #3498db;
  color: white;
  border-radius: 4px;
  font-size: 0.85rem;
}

.stats-grid {
  margin-bottom: 2rem;
}

.stat-card {
  text-align: center;
  padding: 1.5rem;
}

.stat-value {
  font-size: 2.5rem;
  font-weight: bold;
  color: #2c3e50;
}

.stat-label {
  color: #666;
  margin-top: 0.5rem;
}

.wrong-questions h2 {
  margin-bottom: 1rem;
}

.wrong-card {
  position: relative;
}

.wrong-type {
  font-size: 0.8rem;
  color: #666;
  margin-bottom: 0.5rem;
  text-transform: capitalize;
}

.wrong-answer {
  color: #e74c3c;
}

.wrong-date {
  position: absolute;
  top: 1rem;
  right: 1rem;
  color: #999;
  font-size: 0.85rem;
}
```

- [ ] **Step 3: Commit**

```bash
git add client/src/pages/Profile.jsx
git add client/src/index.css
git commit -m "feat: add profile page with progress stats"
```

---

## Task 12: Listening and Reading Pages

**Files:**
- Create: `client/src/pages/ListeningList.jsx`
- Create: `client/src/pages/ReadingList.jsx`
- Create: `client/src/pages/ReadingArticle.jsx`

- [ ] **Step 1: Create ListeningList page**

```javascript
import { useState, useEffect } from 'react'
import api from '../api'

export default function ListeningList() {
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchQuestions()
  }, [])

  const fetchQuestions = async () => {
    try {
      const res = await api.get('/listening')
      setQuestions(res.data)
    } catch (err) {
      console.error('Failed to fetch questions', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="listening-list">
      <h1>听力练习</h1>

      {loading ? (
        <p>加载中...</p>
      ) : questions.length === 0 ? (
        <div className="card">
          <p style={{ textAlign: 'center', color: '#666' }}>暂无听力材料</p>
        </div>
      ) : (
        <div className="listening-grid grid grid-2">
          {questions.map(q => (
            <div key={q.id} className="card listening-card">
              <h3>{q.title}</h3>
              <audio controls src={q.audioUrl} style={{ width: '100%', marginTop: '1rem' }}>
                您的浏览器不支持音频播放
              </audio>
              {q.transcript && (
                <details style={{ marginTop: '1rem' }}>
                  <summary>原文</summary>
                  <p style={{ color: '#666', marginTop: '0.5rem' }}>{q.transcript}</p>
                </details>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Create ReadingList page**

```javascript
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'

export default function ReadingList() {
  const [passages, setPassages] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPassages()
  }, [])

  const fetchPassages = async () => {
    try {
      const res = await api.get('/reading')
      setPassages(res.data)
    } catch (err) {
      console.error('Failed to fetch passages', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="reading-list">
      <h1>阅读理解</h1>

      {loading ? (
        <p>加载中...</p>
      ) : passages.length === 0 ? (
        <div className="card">
          <p style={{ textAlign: 'center', color: '#666' }}>暂无阅读材料</p>
        </div>
      ) : (
        <div className="reading-grid">
          {passages.map(passage => (
            <div key={passage.id} className="card reading-card">
              <h3>{passage.title}</h3>
              <p className="reading-preview">{passage.content.substring(0, 200)}...</p>
              <Link to={`/reading/${passage.id}`} className="btn">开始阅读</Link>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 3: Create ReadingArticle page**

```javascript
import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import api from '../api'

export default function ReadingArticle() {
  const { id } = useParams()
  const [passage, setPassage] = useState(null)
  const [answers, setAnswers] = useState({})
  const [showResults, setShowResults] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPassage()
  }, [id])

  const fetchPassage = async () => {
    try {
      const res = await api.get(`/reading/${id}`)
      setPassage(res.data)
    } catch (err) {
      console.error('Failed to fetch passage', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAnswerChange = (questionIndex, answer) => {
    setAnswers(prev => ({ ...prev, [questionIndex]: answer }))
  }

  const handleSubmit = () => {
    setShowResults(true)
  }

  const calculateScore = () => {
    if (!passage) return 0
    let correct = 0
    passage.questions.forEach((q, index) => {
      if (answers[index] === q.correctAnswer) {
        correct++
      }
    })
    return Math.round((correct / passage.questions.length) * 100)
  }

  if (loading) return <p>加载中...</p>
  if (!passage) return <p>文章不存在</p>

  return (
    <div className="reading-article">
      <h1>{passage.title}</h1>

      <div className="card article-content">
        <div className="article-text">{passage.content}</div>
      </div>

      {passage.questions && passage.questions.length > 0 && (
        <div className="questions-section">
          <h2>阅读理解</h2>
          {passage.questions.map((q, index) => (
            <div key={index} className="card question-card">
              <p className="question-text">{index + 1}. {q.question}</p>
              <div className="options">
                {q.options.map((opt, optIndex) => (
                  <label key={optIndex} className="option-label">
                    <input
                      type="radio"
                      name={`question-${index}`}
                      value={opt}
                      checked={answers[index] === opt}
                      onChange={() => handleAnswerChange(index, opt)}
                      disabled={showResults}
                    />
                    {opt}
                  </label>
                ))}
              </div>
              {showResults && (
                <div className={`result ${answers[index] === q.correctAnswer ? 'correct' : 'wrong'}`}>
                  {answers[index] === q.correctAnswer ? '正确' : `错误 (正确答案: ${q.correctAnswer})`}
                </div>
              )}
            </div>
          ))}

          {!showResults ? (
            <button className="btn" onClick={handleSubmit}>提交答案</button>
          ) : (
            <div className="score card">
              <h3>得分: {calculateScore()}%</h3>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 4: Add reading styles**

Add to `client/src/index.css`:

```css
.listening-card audio {
  margin-top: 1rem;
}

.reading-card {
  display: flex;
  flex-direction: column;
}

.reading-preview {
  color: #666;
  margin: 1rem 0;
  flex: 1;
}

.article-content {
  margin-bottom: 2rem;
}

.article-text {
  line-height: 1.8;
  font-size: 1.1rem;
}

.question-card {
  margin-bottom: 1.5rem;
}

.question-text {
  font-weight: 500;
  margin-bottom: 1rem;
}

.options {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.option-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.option-label input {
  width: auto;
}

.result {
  margin-top: 1rem;
  padding: 0.75rem;
  border-radius: 4px;
}

.result.correct {
  background: #d4edda;
  color: #155724;
}

.result.wrong {
  background: #f8d7da;
  color: #721c24;
}

.score {
  text-align: center;
  background: #e8f4f8;
}

.score h3 {
  color: #2c3e50;
  font-size: 1.5rem;
}
```

- [ ] **Step 5: Commit**

```bash
git add client/src/pages/ListeningList.jsx client/src/pages/ReadingList.jsx client/src/pages/ReadingArticle.jsx
git add client/src/index.css
git commit -m "feat: add listening and reading pages"
```

---

## Task 13: Admin Dashboard

**Files:**
- Create: `client/src/pages/AdminDashboard.jsx`

- [ ] **Step 1: Create AdminDashboard page**

```javascript
import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import api from '../api'

export default function AdminDashboard() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('vocabulary')
  const [vocabularies, setVocabularies] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState({ word: '', phonetic: '', meaning: '', example: '', categoryId: '' })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user.role !== 'admin') return
    fetchCategories()
    fetchVocabularies()
  }, [user])

  const fetchCategories = async () => {
    try {
      const res = await api.get('/vocabularies/categories')
      setCategories(res.data)
    } catch (err) {
      console.error('Failed to fetch categories', err)
    }
  }

  const fetchVocabularies = async () => {
    try {
      const res = await api.get('/vocabularies')
      setVocabularies(res.data)
    } catch (err) {
      console.error('Failed to fetch vocabularies', err)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      await api.post('/vocabularies', form)
      setForm({ word: '', phonetic: '', meaning: '', example: '', categoryId: '' })
      fetchVocabularies()
    } catch (err) {
      console.error('Failed to create vocabulary', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('确定要删除吗？')) return

    try {
      await api.delete(`/vocabularies/${id}`)
      fetchVocabularies()
    } catch (err) {
      console.error('Failed to delete vocabulary', err)
    }
  }

  const handleCreateCategory = async () => {
    const name = prompt('请输入分类名称：')
    if (!name) return

    try {
      await api.post('/vocabularies/categories', { name })
      fetchCategories()
    } catch (err) {
      console.error('Failed to create category', err)
    }
  }

  if (user.role !== 'admin') {
    return <div className="card"><p>您没有权限访问此页面</p></div>
  }

  return (
    <div className="admin-dashboard">
      <h1>管理后台</h1>

      <div className="tabs">
        <button
          className={activeTab === 'vocabulary' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('vocabulary')}
        >
          词汇管理
        </button>
        <button
          className={activeTab === 'categories' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('categories')}
        >
          分类管理
        </button>
      </div>

      {activeTab === 'vocabulary' && (
        <div className="tab-content">
          <div className="card form-card">
            <h3>添加词汇</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>单词</label>
                  <input
                    type="text"
                    value={form.word}
                    onChange={(e) => setForm({ ...form, word: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>音标</label>
                  <input
                    type="text"
                    value={form.phonetic}
                    onChange={(e) => setForm({ ...form, phonetic: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>含义</label>
                <input
                  type="text"
                  value={form.meaning}
                  onChange={(e) => setForm({ ...form, meaning: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>例句</label>
                <textarea
                  value={form.example}
                  onChange={(e) => setForm({ ...form, example: e.target.value })}
                  rows={2}
                />
              </div>
              <div className="form-group">
                <label>分类</label>
                <select
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  required
                >
                  <option value="">选择分类</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn" disabled={loading}>
                {loading ? '添加中...' : '添加词汇'}
              </button>
            </form>
          </div>

          <div className="card">
            <h3>词汇列表</h3>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>单词</th>
                  <th>含义</th>
                  <th>分类</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {vocabularies.map(vocab => (
                  <tr key={vocab.id}>
                    <td>{vocab.word}</td>
                    <td>{vocab.meaning}</td>
                    <td>{vocab.category?.name}</td>
                    <td>
                      <button
                        className="btn-delete"
                        onClick={() => handleDelete(vocab.id)}
                      >
                        删除
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="tab-content">
          <div className="card">
            <div className="card-header">
              <h3>分类列表</h3>
              <button className="btn" onClick={handleCreateCategory}>添加分类</button>
            </div>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>名称</th>
                  <th>描述</th>
                  <th>词汇数</th>
                </tr>
              </thead>
              <tbody>
                {categories.map(cat => (
                  <tr key={cat.id}>
                    <td>{cat.id}</td>
                    <td>{cat.name}</td>
                    <td>{cat.description || '-'}</td>
                    <td>{cat._count?.vocabularies || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Add admin styles**

Add to `client/src/index.css`:

```css
.tabs {
  display: flex;
  gap: 0;
  margin-bottom: 2rem;
  border-bottom: 2px solid #ddd;
}

.tab {
  padding: 1rem 2rem;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  color: #666;
  border-bottom: 2px solid transparent;
  margin-bottom: -2px;
  transition: all 0.2s;
}

.tab:hover {
  color: #3498db;
}

.tab.active {
  color: #3498db;
  border-bottom-color: #3498db;
}

.form-card {
  margin-bottom: 2rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.admin-table {
  width: 100%;
  border-collapse: collapse;
}

.admin-table th,
.admin-table td {
  padding: 0.75rem;
  text-align: left;
  border-bottom: 1px solid #ddd;
}

.admin-table th {
  background: #f8f9fa;
  font-weight: 600;
}

.admin-table tr:hover {
  background: #f8f9fa;
}

.btn-delete {
  background: #e74c3c;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
}

.btn-delete:hover {
  background: #c0392b;
}
```

- [ ] **Step 3: Add AdminDashboard route to App.jsx**

```javascript
// Add to App.jsx imports
import AdminDashboard from './pages/AdminDashboard'

// Add route inside Routes
<Route path="admin" element={
  <PrivateRoute><AdminDashboard /></PrivateRoute>
} />
```

- [ ] **Step 4: Commit**

```bash
git add client/src/pages/AdminDashboard.jsx
git add client/src/App.jsx
git add client/src/index.css
git commit -m "feat: add admin dashboard for content management"
```

---

## Task 14: Final Verification

- [ ] **Step 1: Verify all dependencies installed**

Run: `cd client && npm install && cd ../server && npm install`
Expected: No errors

- [ ] **Step 2: Verify database setup**

Run: `cd server && npx prisma generate && npx prisma db push`
Expected: Database created successfully

- [ ] **Step 3: Start backend server**

Run: `cd server && npm run dev`
Expected: Server running on port 3001

- [ ] **Step 4: Build frontend**

Run: `cd client && npm run build`
Expected: Build completes without errors

- [ ] **Step 5: Final commit**

```bash
git add -A
git commit -m "feat: complete TOEIC learning system with all modules"
```

---

## Task 15: Docker Deployment Test

- [ ] **Step 1: Test docker-compose build**

Run: `docker-compose build`
Expected: Both services build successfully

- [ ] **Step 2: Test docker-compose up**

Run: `docker-compose up -d`
Expected: Services start without errors

- [ ] **Step 3: Verify all containers running**

Run: `docker-compose ps`
Expected: api and web containers running

- [ ] **Step 4: Test API health endpoint**

Run: `curl http://localhost:3001/api/health`
Expected: `{"status":"ok"}`

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: Docker deployment configuration"
```

---

## Spec Coverage Check

| Spec Section | Task(s) |
|--------------|---------|
| 用户注册/登录 | Task 4 |
| JWT 认证 | Task 3, 4 |
| 词汇 CRUD | Task 5 |
| 词汇分类 | Task 5 |
| 词汇练习 | Task 10 |
| 错题本 | Task 6, 11 |
| 学习进度 | Task 6, 11 |
| 听力模块 | Task 7, 12 |
| 阅读模块 | Task 7, 12 |
| 管理后台 | Task 13 |
| Docker 部署 | Task 1, 15 |

---

## Plan Complete

All tasks documented. Next step: implementation using subagent-driven-development or executing-plans.
