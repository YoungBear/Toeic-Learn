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
