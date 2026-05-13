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
