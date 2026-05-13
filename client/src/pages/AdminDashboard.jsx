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