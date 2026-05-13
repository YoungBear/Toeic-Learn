import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function VocabularyPractice() {
  const [vocabularies, setVocabularies] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)
  const [mode, setMode] = useState('card') // card, quiz
  const [options, setOptions] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetchVocabularies()
  }, [])

  const fetchVocabularies = async () => {
    try {
      const res = await api.get('/vocabularies')
      if (res.data.length === 0) {
        navigate('/vocabulary')
        return
      }
      setVocabularies(res.data)
      generateOptions(res.data)
    } catch (err) {
      console.error('Failed to fetch vocabularies', err)
    } finally {
      setLoading(false)
    }
  }

  const generateOptions = (vocabs) => {
    // Generate 4 random options including correct answer
    const correct = vocabs[currentIndex]
    const others = vocabs.filter(v => v.id !== correct.id)
    const shuffled = others.sort(() => Math.random() - 0.5).slice(0, 3)
    const allOptions = [...shuffled, correct].sort(() => Math.random() - 0.5)
    setOptions(allOptions.map(o => ({ id: o.id, meaning: o.meaning })))
  }

  const currentVocab = vocabularies[currentIndex]

  const handleCorrect = async () => {
    try {
      await api.post('/progress/review', {
        vocabularyId: currentVocab.id,
        correct: true
      })
    } catch (err) {
      console.error('Failed to record progress', err)
    }
    nextVocab()
  }

  const handleWrong = async (selectedId) => {
    try {
      await api.post('/progress/review', {
        vocabularyId: currentVocab.id,
        correct: false
      })
      await api.post('/progress/wrong-questions', {
        questionType: 'vocabulary',
        questionId: currentVocab.id,
        wrongAnswer: options.find(o => o.id === selectedId)?.meaning
      })
    } catch (err) {
      console.error('Failed to record wrong answer', err)
    }
    nextVocab()
  }

  const nextVocab = () => {
    if (currentIndex < vocabularies.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setShowAnswer(false)
      generateOptions(vocabularies)
    } else {
      navigate('/vocabulary')
    }
  }

  if (loading) return <p>加载中...</p>
  if (!currentVocab) return <p>暂无词汇</p>

  return (
    <div className="vocabulary-practice">
      <div className="page-header">
        <h1>词汇练习</h1>
        <div className="mode-toggle">
          <button
            className={mode === 'card' ? 'btn active' : 'btn'}
            onClick={() => setMode('card')}
          >
            单词卡
          </button>
          <button
            className={mode === 'quiz' ? 'btn active' : 'btn'}
            onClick={() => setMode('quiz')}
          >
            选择题
          </button>
        </div>
      </div>

      <div className="progress-info">
        <span>进度: {currentIndex + 1} / {vocabularies.length}</span>
      </div>

      <div className="practice-area">
        {mode === 'card' ? (
          <div className="card practice-card">
            <div className="word">{currentVocab.word}</div>
            {currentVocab.phonetic && <div className="phonetic">{currentVocab.phonetic}</div>}
            {showAnswer && (
              <>
                <div className="meaning">{currentVocab.meaning}</div>
                {currentVocab.example && <div className="example">{currentVocab.example}</div>}
              </>
            )}
            {!showAnswer && (
              <button className="btn" onClick={() => setShowAnswer(true)}>显示答案</button>
            )}
            {showAnswer && (
              <div className="practice-actions">
                <button className="btn btn-wrong" onClick={() => handleWrong(currentVocab.id)}>不认识</button>
                <button className="btn btn-correct" onClick={handleCorrect}>认识</button>
              </div>
            )}
          </div>
        ) : (
          <div className="card practice-card">
            <div className="word">{currentVocab.word}</div>
            <div className="options">
              {options.map(opt => (
                <button
                  key={opt.id}
                  className="option-btn"
                  onClick={() => handleWrong(opt.id)}
                >
                  {opt.meaning}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}