import { useState, useRef, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import axios from '@/libs/axios'
import { useAuth } from '@/contexts/AuthContext'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPaperPlane } from '@fortawesome/free-solid-svg-icons'
import { ROUTES } from '@/config/routes.const'

function formatTime(date) {
  return new Date(date).toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function NewChat() {
  const { user: currentUser } = useAuth()
  const [searchParams] = useSearchParams()
  const userId = searchParams.get('userId')
  const navigate = useNavigate()
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [conversationId, setConversationId] = useState(null)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async () => {
    const trimmed = inputValue.trim()
    if (!trimmed || !userId) return

    setLoading(true)
    setInputValue('')
    try {
      let convId = conversationId
      if (!convId) {
        const createRes = await axios.post('/conversations', {
          type: 'dm',
          userId,
        })
        convId = createRes.data.id
        setConversationId(convId)
      }
      const res = await axios.post(`/conversations/${convId}/messages`, {
        content: trimmed,
      })
      setMessages((prev) => [...prev, res.data])
      if (!conversationId) {
        navigate(`${ROUTES.CHAT}/${convId}`, { replace: true })
      }
    } catch (err) {
      setInputValue(trimmed)
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  if (!userId) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-500">Thiếu userId</p>
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-60px)] flex-col">
      <div className="flex-1 overflow-y-auto p-4">
        <div className="mx-auto max-w-2xl">
          {messages.map((msg) => {
            const isUser = msg.sender?.id === currentUser?.id
            return (
              <div
                key={msg.id}
                className={`mb-2 flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2 ${
                    isUser
                      ? 'bg-[#0084FF] text-white rounded-br-md'
                      : 'bg-[#E4E6EB] text-gray-900 rounded-bl-md'
                  }`}
                >
                  <p className="text-sm">{msg.content}</p>
                  <span className="text-xs opacity-80">
                    {formatTime(msg.createdAt)}
                  </span>
                </div>
              </div>
            )
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>
      <div className="border-t bg-white p-4">
        <div className="mx-auto flex max-w-2xl gap-2">
          <input
            type="text"
            placeholder="Nhập tin nhắn..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 rounded-full border border-gray-300 px-4 py-2 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#0084FF]"
          />
          <button
            onClick={handleSend}
            disabled={loading}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0084FF] text-white transition-colors hover:bg-[#0073E6] disabled:opacity-50"
            aria-label="Gửi"
          >
            <FontAwesomeIcon icon={faPaperPlane} className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
