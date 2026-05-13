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
