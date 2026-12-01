import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import Layout from '@/components/Layout'
import PrivateRoute from '@/components/PrivateRoute'
import { ROUTES } from '@/config/routes.const'

const Login = lazy(() => import('@/pages/Login'))
const Register = lazy(() => import('@/pages/Register'))
const Chat = lazy(() => import('@/pages/Chat'))
const ChatBot = lazy(() => import('@/pages/ChatBot'))
const Agent = lazy(() => import('@/pages/Agent'))
const Profile = lazy(() => import('@/pages/Profile'))
const NewChat = lazy(() => import('@/pages/NewChat'))
const Users = lazy(() => import('@/pages/Users'))

const fallback = (
  <div className="flex min-h-screen items-center justify-center">
    <span className="text-gray-500">Loading...</span>
  </div>
)

const withSuspense = (Comp) => (
  <Suspense fallback={fallback}>
    <Comp />
  </Suspense>
)

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.LOGIN} element={withSuspense(Login)} />
        <Route path={ROUTES.REGISTER} element={withSuspense(Register)} />
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/chat" replace />} />
          <Route
            path="chat"
            element={
              <PrivateRoute>
                {withSuspense(Chat)}
              </PrivateRoute>
            }
          />
          <Route
            path="chat/:conversationId"
            element={
              <PrivateRoute>
                {withSuspense(Chat)}
              </PrivateRoute>
            }
          />
          <Route
            path="chatbot"
            element={
              <PrivateRoute>
                {withSuspense(ChatBot)}
              </PrivateRoute>
            }
          />
          <Route
            path="agent"
            element={
              <PrivateRoute>
                {withSuspense(Agent)}
              </PrivateRoute>
            }
          />
          <Route
            path="new-chat"
            element={
              <PrivateRoute>
                {withSuspense(NewChat)}
              </PrivateRoute>
            }
          />
          <Route
            path="profile/:username"
            element={
              <PrivateRoute>
                {withSuspense(Profile)}
              </PrivateRoute>
            }
          />
          <Route
            path="users"
            element={
              <PrivateRoute>
                {withSuspense(Users)}
              </PrivateRoute>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to={ROUTES.LOGIN} replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
