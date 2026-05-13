import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Home() {
  const { user } = useAuth()

  return (
    <div className="home">
      <div className="hero">
        <h1>欢迎使用托业学习系统</h1>
        <p>高效备考托业，提升英语能力</p>
        {!user && (
          <div className="hero-actions">
            <Link to="/register" className="btn">立即注册</Link>
            <Link to="/login" className="btn btn-secondary">登录</Link>
          </div>
        )}
      </div>

      <div className="features grid grid-3">
        <div className="card">
          <h3>词汇学习</h3>
          <p>丰富的托业词汇库，支持多种练习模式</p>
        </div>
        <div className="card">
          <h3>听力训练</h3>
          <p>真实的听力材料，帮助提升听力理解</p>
        </div>
        <div className="card">
          <h3>阅读理解</h3>
          <p>全面的阅读练习，提高阅读速度</p>
        </div>
      </div>
    </div>
  )
}