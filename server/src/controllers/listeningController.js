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
