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
