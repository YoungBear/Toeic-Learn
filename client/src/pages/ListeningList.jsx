import { useState, useEffect } from 'react'
import api from '../api'

export default function ListeningList() {
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchQuestions()
  }, [])

  const fetchQuestions = async () => {
    try {
      const res = await api.get('/listening')
      setQuestions(res.data)
    } catch (err) {
      console.error('Failed to fetch questions', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="listening-list">
      <h1>听力练习</h1>

      {loading ? (
        <p>加载中...</p>
      ) : questions.length === 0 ? (
        <div className="card">
          <p style={{ textAlign: 'center', color: '#666' }}>暂无听力材料</p>
        </div>
      ) : (
        <div className="listening-grid grid grid-2">
          {questions.map(q => (
            <div key={q.id} className="card listening-card">
              <h3>{q.title}</h3>
              <audio controls src={q.audioUrl} style={{ width: '100%', marginTop: '1rem' }}>
                您的浏览器不支持音频播放
              </audio>
              {q.transcript && (
                <details style={{ marginTop: '1rem' }}>
                  <summary>原文</summary>
                  <p style={{ color: '#666', marginTop: '0.5rem' }}>{q.transcript}</p>
                </details>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
