import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from '@/libs/axios'
import { useAuth } from '@/contexts/AuthContext'
import { ROUTES } from '@/config/routes.const'

export default function Users() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get('/users')
        const list = (res.data || []).filter((u) => u.id !== currentUser?.id)
        setUsers(list)
      } catch {
        setUsers([])
      } finally {
        setLoading(false)
      }
    }
    if (currentUser) fetch()
  }, [currentUser?.id])

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <span className="text-gray-500">Loading...</span>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md p-6">
      <h1 className="mb-4 text-xl font-semibold text-gray-900">Users</h1>
      <div className="space-y-2">
        {users.map((u) => (
          <Link
            key={u.id}
            to={ROUTES.profile(u.username)}
            className="block rounded-lg border bg-white px-4 py-2 hover:bg-gray-50"
          >
            {u.username}
          </Link>
        ))}
      </div>
    </div>
  )
}
