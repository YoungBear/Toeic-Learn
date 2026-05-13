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