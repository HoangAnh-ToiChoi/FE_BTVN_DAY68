import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from '@/libs/axios'
import { useAuth } from '@/contexts/AuthContext'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { ROUTES } from '@/config/routes.const'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Register() {
  const navigate = useNavigate()
  const { fetchUser, isAuthenticated, loading: authLoading } = useAuth()

  if (!authLoading && isAuthenticated) {
    navigate(ROUTES.CHAT, { replace: true })
    return null
  }
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const validate = () => {
    if (!email.trim()) {
      setError('Vui lòng nhập email')
      return false
    }
    if (!EMAIL_REGEX.test(email)) {
      setError('Email không hợp lệ')
      return false
    }
    if (!username.trim()) {
      setError('Vui lòng nhập username')
      return false
    }
    if (username.length < 3) {
      setError('Username tối thiểu 3 ký tự')
      return false
    }
    if (!password) {
      setError('Vui lòng nhập mật khẩu')
      return false
    }
    if (password.length < 6) {
      setError('Mật khẩu tối thiểu 6 ký tự')
      return false
    }
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!validate()) return

    setLoading(true)
    try {
      const res = await axios.post('/auth/register', {
        email,
        username,
        password,
      })
      const data = res.data
      const accessToken = data?.access_token ?? data?.accessToken
      const refreshToken = data?.refresh_token ?? data?.refreshToken
      if (accessToken) localStorage.setItem('access_token', accessToken)
      if (refreshToken) localStorage.setItem('refresh_token', refreshToken)
      await fetchUser()
      navigate(ROUTES.CHAT)
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng ký thất bại')
      return
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-semibold text-gray-900 mb-6 text-center">Đăng ký</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Username"
            type="text"
            placeholder="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />
          <Input
            label="Email"
            type="email"
            placeholder="email@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
          <Input
            label="Mật khẩu"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Đang đăng ký...' : 'Đăng ký'}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-600">
          Đã có tài khoản?{' '}
          <Link to={ROUTES.LOGIN} className="text-[#0084FF] hover:underline">
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  )
}
