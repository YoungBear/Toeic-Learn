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
