import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import api from '../api'

export default function Profile() {
  const { user } = useAuth()
  const [progress, setProgress] = useState([])
  const [wrongQuestions, setWrongQuestions] = useState([])
  const [stats, setStats] = useState({
    totalLearned: 0,
    mastered: 0,
    learning: 0,
    wrongCount: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProgress()
    fetchWrongQuestions()
  }, [])

  const fetchProgress = async () => {
    try {
      const res = await api.get('/progress')
      setProgress(res.data)

      const total = res.data.length
      const mastered = res.data.filter(p => p.masteryLevel >= 4).length
      const learning = res.data.filter(p => p.masteryLevel > 0 && p.masteryLevel < 4).length

      setStats(prev => ({
        ...prev,
        totalLearned: total,
        mastered,
        learning
      }))
    } catch (err) {
      console.error('Failed to fetch progress', err)
    }
  }

  const fetchWrongQuestions = async () => {
    try {
      const res = await api.get('/progress/wrong-questions')
      setWrongQuestions(res.data)
      setStats(prev => ({ ...prev, wrongCount: res.data.length }))
    } catch (err) {
      console.error('Failed to fetch wrong questions', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <p>加载中...</p>

  return (
    <div className="profile">
      <h1>个人中心</h1>

      <div className="profile-header card">
        <div className="user-info">
          <h2>{user.username}</h2>
          <p>{user.email}</p>
          <span className="role-badge">{user.role === 'admin' ? '管理员' : '普通用户'}</span>
        </div>
      </div>

      <div className="stats-grid grid grid-4">
        <div className="stat-card card">
          <div className="stat-value">{stats.totalLearned}</div>
          <div className="stat-label">已学习</div>
        </div>
        <div className="stat-card card">
          <div className="stat-value">{stats.learning}</div>
          <div className="stat-label">学习中</div>
        </div>
        <div className="stat-card card">
          <div className="stat-value">{stats.mastered}</div>
          <div className="stat-label">已掌握</div>
        </div>
        <div className="stat-card card">
          <div className="stat-value">{stats.wrongCount}</div>
          <div className="stat-label">错题数</div>
        </div>
      </div>

      <div className="wrong-questions">
        <h2>错题本</h2>
        {wrongQuestions.length === 0 ? (
          <div className="card">
            <p style={{ textAlign: 'center', color: '#666' }}>暂无错题记录</p>
          </div>
        ) : (
          <div className="grid grid-2">
            {wrongQuestions.slice(0, 10).map(wq => (
              <div key={wq.id} className="card wrong-card">
                <div className="wrong-type">{wq.questionType}</div>
                <div className="wrong-answer">错误答案: {wq.wrongAnswer}</div>
                <div className="wrong-date">
                  {new Date(wq.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
