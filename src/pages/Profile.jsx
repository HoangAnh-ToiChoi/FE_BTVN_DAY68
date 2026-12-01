import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from '@/libs/axios'
import Button from '@/components/ui/Button'
import { ROUTES } from '@/config/routes.const'

export default function Profile() {
  const { username } = useParams()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get(`/users/${username}`)
        setUser(res.data)
      } catch (err) {
        setError(err.response?.data?.message || 'Không tìm thấy user')
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [username])

  const handleChat = async () => {
    if (!user) return
    try {
      const res = await axios.get(`/conversations/dm/${user.id}`)
      navigate(`${ROUTES.CHAT}/${res.data.id}`)
    } catch {
      navigate(`${ROUTES.NEW_CHAT}?userId=${user.id}`)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <span className="text-gray-500">Loading...</span>
      </div>
    )
  }

  if (error || !user) {
    return (
      <div className="p-4">
        <p className="text-red-500">{error || 'Không tìm thấy'}</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md p-6">
      <div className="rounded-lg border bg-white p-6">
        <h1 className="text-xl font-semibold text-gray-900">{user.username}</h1>
        <p className="mt-1 text-sm text-gray-600">{user.email}</p>
        <Button className="mt-4" onClick={handleChat}>
          Chat
        </Button>
      </div>
    </div>
  )
}
