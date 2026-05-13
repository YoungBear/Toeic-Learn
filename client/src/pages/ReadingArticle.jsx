import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import api from '../api'

export default function ReadingArticle() {
  const { id } = useParams()
  const [passage, setPassage] = useState(null)
  const [answers, setAnswers] = useState({})
  const [showResults, setShowResults] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPassage()
  }, [id])

  const fetchPassage = async () => {
    try {
      const res = await api.get(`/reading/${id}`)
      setPassage(res.data)
    } catch (err) {
      console.error('Failed to fetch passage', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAnswerChange = (questionIndex, answer) => {
    setAnswers(prev => ({ ...prev, [questionIndex]: answer }))
  }

  const handleSubmit = () => {
    setShowResults(true)
  }

  const calculateScore = () => {
    if (!passage) return 0
    let correct = 0
    passage.questions.forEach((q, index) => {
      if (answers[index] === q.correctAnswer) {
        correct++
      }
    })
    return Math.round((correct / passage.questions.length) * 100)
  }

  if (loading) return <p>加载中...</p>
  if (!passage) return <p>文章不存在</p>

  return (
    <div className="reading-article">
      <h1>{passage.title}</h1>

      <div className="card article-content">
        <div className="article-text">{passage.content}</div>
      </div>

      {passage.questions && passage.questions.length > 0 && (
        <div className="questions-section">
          <h2>阅读理解</h2>
          {passage.questions.map((q, index) => (
            <div key={index} className="card question-card">
              <p className="question-text">{index + 1}. {q.question}</p>
              <div className="options">
                {q.options.map((opt, optIndex) => (
                  <label key={optIndex} className="option-label">
                    <input
                      type="radio"
                      name={`question-${index}`}
                      value={opt}
                      checked={answers[index] === opt}
                      onChange={() => handleAnswerChange(index, opt)}
                      disabled={showResults}
                    />
                    {opt}
                  </label>
                ))}
              </div>
              {showResults && (
                <div className={`result ${answers[index] === q.correctAnswer ? 'correct' : 'wrong'}`}>
                  {answers[index] === q.correctAnswer ? '正确' : `错误 (正确答案: ${q.correctAnswer})`}
                </div>
              )}
            </div>
          ))}

          {!showResults ? (
            <button className="btn" onClick={handleSubmit}>提交答案</button>
          ) : (
            <div className="score card">
              <h3>得分: {calculateScore()}%</h3>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
