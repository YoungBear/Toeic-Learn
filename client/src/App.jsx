import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import Layout from './components/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import VocabularyList from './pages/VocabularyList'
import VocabularyPractice from './pages/VocabularyPractice'
import ListeningList from './pages/ListeningList'
import ReadingList from './pages/ReadingList'
import ReadingArticle from './pages/ReadingArticle'
import Profile from './pages/Profile'
import AdminDashboard from './pages/AdminDashboard'
import PrivateRoute from './components/PrivateRoute'

function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return <div>Loading...</div>
  }

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="vocabulary" element={
          <PrivateRoute><VocabularyList /></PrivateRoute>
        } />
        <Route path="vocabulary/practice" element={
          <PrivateRoute><VocabularyPractice /></PrivateRoute>
        } />
        <Route path="listening" element={
          <PrivateRoute><ListeningList /></PrivateRoute>
        } />
        <Route path="reading" element={
          <PrivateRoute><ReadingList /></PrivateRoute>
        } />
        <Route path="reading/:id" element={
          <PrivateRoute><ReadingArticle /></PrivateRoute>
        } />
        <Route path="profile" element={
          <PrivateRoute><Profile /></PrivateRoute>
        } />
        <Route path="admin" element={
          <PrivateRoute><AdminDashboard /></PrivateRoute>
        } />
        <Route path="*" element={<Navigate to="/" />} />
      </Route>
    </Routes>
  )
}

export default App
