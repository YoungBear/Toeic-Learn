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
