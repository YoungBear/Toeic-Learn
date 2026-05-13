import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-brand">
          <Link to="/">托业学习</Link>
        </div>
        <div className="nav-links">
          {user ? (
            <>
              <Link to="/vocabulary">词汇</Link>
              <Link to="/vocabulary/practice">练习</Link>
              <Link to="/profile">{user.username}</Link>
              <button onClick={handleLogout}>登出</button>
            </>
          ) : (
            <>
              <Link to="/login">登录</Link>
              <Link to="/register">注册</Link>
            </>
          )}
        </div>
      </nav>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}
