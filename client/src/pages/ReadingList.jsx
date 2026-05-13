import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'

export default function ReadingList() {
  const [passages, setPassages] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPassages()
  }, [])

  const fetchPassages = async () => {
    try {
      const res = await api.get('/reading')
      setPassages(res.data)
    } catch (err) {
      console.error('Failed to fetch passages', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="reading-list">
      <h1>阅读理解</h1>

      {loading ? (
        <p>加载中...</p>
      ) : passages.length === 0 ? (
        <div className="card">
          <p style={{ textAlign: 'center', color: '#666' }}>暂无阅读材料</p>
        </div>
      ) : (
        <div className="reading-grid">
          {passages.map(passage => (
            <div key={passage.id} className="card reading-card">
              <h3>{passage.title}</h3>
              <p className="reading-preview">{passage.content.substring(0, 200)}...</p>
              <Link to={`/reading/${passage.id}`} className="btn">开始阅读</Link>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
