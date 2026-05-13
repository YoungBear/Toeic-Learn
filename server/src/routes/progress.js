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
