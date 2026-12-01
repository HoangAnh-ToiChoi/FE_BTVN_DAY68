import { createContext, useContext, useState, useEffect } from 'react'
import axios from '@/libs/axios'
import { ROUTES } from '@/config/routes.const'

const AuthContext = createContext(null)

function getUserIdFromToken(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(payload)).sub ?? null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchUser = async () => {
    const token = localStorage.getItem('access_token')
    if (!token) {
      setLoading(false)
      return
    }
    try {
      const res = await axios.get('/auth/me')
      setUser(res.data)
    } catch {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUser()
  }, [])

  // Các tab dùng chung localStorage. Tab khác đổi tài khoản thì tab này tải lại,
  // nếu không màn hình hiện người cũ nhưng request lại gửi bằng token người mới.
  // Sự kiện "storage" chỉ bắn ở các tab KHÁC tab vừa ghi.
  useEffect(() => {
    if (loading) return

    const handleStorage = (event) => {
      if (event.key !== 'access_token' && event.key !== null) return
      const nextUserId = getUserIdFromToken(localStorage.getItem('access_token'))
      if (nextUserId !== (user?.id ?? null)) window.location.reload()
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [user?.id, loading])

  const logout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    setUser(null)
    window.location.href = ROUTES.LOGIN
  }

  const value = {
    user,
    setUser,
    loading,
    fetchUser,
    logout,
    isAuthenticated: !!user,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
