import { useAuth } from '@/contexts/AuthContext'
import { Link } from 'react-router-dom'
import { ROUTES } from '@/config/routes.const'

export default function Header() {
  const { user, logout } = useAuth()

  return (
    <header className="border-b bg-white px-4 py-3">
      <div className="mx-auto flex max-w-4xl items-center justify-between">
        <div className="flex gap-4">
          <Link to={ROUTES.CHAT} className="text-lg font-semibold text-gray-900">
            Chat
          </Link>
          <Link to={ROUTES.USERS} className="text-gray-600 hover:text-gray-900">
            Users
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">{user?.email}</span>
          <button
            onClick={logout}
            className="text-sm text-[#0084FF] hover:underline"
          >
            Đăng xuất
          </button>
        </div>
      </div>
    </header>
  )
}
