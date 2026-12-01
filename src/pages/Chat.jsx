import { useState, useRef, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from '@/libs/axios'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPaperPlane } from '@fortawesome/free-solid-svg-icons'
import { useAuth } from '@/contexts/AuthContext'
import { ROUTES } from '@/config/routes.const'
import pusher from "@/libs/pusher"

function formatTime(date) {
  return new Date(date).toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
  })
}

function MessageBubble({ message, displayMeta, currentUserId }) {
  const isUser = message.sender?.id === currentUserId
  const name = message.sender?.username || 'User'

  return (
    <div
      className={`mb-2 flex ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div className={`max-w-[75%] ${isUser ? 'order-2' : ''}`}>
        {displayMeta && (
          <div
            className={`mb-1 flex items-center gap-2 ${
              isUser ? 'justify-end' : 'justify-start'
            }`}
          >
            <span className="text-xs font-medium text-gray-600">{name}</span>
            <span className="text-xs text-gray-400">
              {formatTime(message.createdAt)}
            </span>
          </div>
        )}
        <div
          className={`rounded-2xl px-4 py-2 ${
            isUser
              ? 'rounded-br-md bg-[#0084FF] text-white'
              : 'rounded-bl-md bg-[#E4E6EB] text-gray-900'
          }`}
        >
          <p className="text-sm">{message.content}</p>
        </div>
      </div>
    </div>
  )
}

export default function Chat() {
  const { conversationId } = useParams()
  const navigate = useNavigate()
  const { user: currentUser } = useAuth()
  const [conversations, setConversations] = useState([])
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [nextCursor, setNextCursor] = useState(null)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const messagesEndRef = useRef(null)
  const messagesContainerRef = useRef(null)

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    if (!conversationId) return;

    const channel = pusher.subscribe(`conversation-${conversationId}`)
      .bind("message:created", message => {
        if (currentUser.id === message.senderId) return;
        setMessages(prev => [...prev, message]);
      });

      return () => channel.unsubscribe();
  }, [conversationId]);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get('/conversations')
        setConversations(res.data)
        if (!conversationId && res.data.length > 0) {
          navigate(`${ROUTES.CHAT}/${res.data[0].id}`, { replace: true })
        }
      } catch {}
    }
    fetch()
  }, [conversationId, navigate])

  const loadMessages = useCallback(
    async (cursor) => {
      if (!conversationId) return
      if (cursor) setLoadingMore(true)
      else setLoadingMessages(true)
      try {
        const url = cursor
          ? `/conversations/${conversationId}/messages?cursor=${cursor}&limit=20`
          : `/conversations/${conversationId}/messages?limit=20`
        const res = await axios.get(url)
        const { items, nextCursor: nc } = res.data
        if (cursor) {
          setMessages((prev) => [...items, ...prev])
        } else {
          setMessages(items)
        }
        setNextCursor(nc)
        if (!cursor) scrollToBottom()
      } catch {
        setMessages([])
      } finally {
        setLoadingMore(false)
        setLoadingMessages(false)
      }
    },
    [conversationId, scrollToBottom]
  )

  useEffect(() => {
    if (conversationId) loadMessages()
  }, [conversationId, loadMessages])

  useEffect(() => {
    if (!conversationId) return
    scrollToBottom()
  }, [messages, conversationId, scrollToBottom])

  const loadingMoreRef = useRef(false)
  const handleScroll = useCallback(() => {
    const el = messagesContainerRef.current
    if (!el || !nextCursor || loadingMore || loadingMoreRef.current) return
    if (el.scrollTop < 100) {
      loadingMoreRef.current = true
      const prevHeight = el.scrollHeight
      const prevScrollTop = el.scrollTop
      loadMessages(nextCursor)
        .then(() => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              if (el) el.scrollTop = el.scrollHeight - prevHeight + prevScrollTop
            })
          })
        })
        .finally(() => {
          loadingMoreRef.current = false
        })
    }
  }, [nextCursor, loadingMore, loadMessages])

  const getDisplayMeta = (msg, index) => {
    if (index === 0) return true
    return messages[index - 1].sender?.id !== msg.sender?.id
  }

  const handleSend = async () => {
    const trimmed = inputValue.trim()
    if (!trimmed || !conversationId) return
    setInputValue('')
    try {
      const res = await axios.post(
        `/conversations/${conversationId}/messages`,
        { content: trimmed }
      )
      setMessages((prev) => [...prev, res.data])
      scrollToBottom()
    } catch {
      setInputValue(trimmed)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  if (!conversationId && conversations.length === 0) {
    return (
      <div className="flex h-[calc(100vh-60px)] items-center justify-center">
        <p className="text-gray-500">Chưa có cuộc hội thoại</p>
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-60px)] bg-gray-50">
      <aside className="w-64 shrink-0 border-r bg-white">
        <div className="overflow-y-auto p-2">
          {conversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => navigate(`${ROUTES.CHAT}/${conv.id}`)}
              className={`w-full rounded-lg px-3 py-2 text-left text-sm ${
                conv.id === conversationId
                  ? 'bg-[#E4E6EB]'
                  : 'hover:bg-gray-100'
              }`}
            >
              <span className="font-medium">Chat</span>
              <span className="ml-1 text-xs text-gray-500">
                {formatDate(conv.lastMessageAt)}
              </span>
            </button>
          ))}
        </div>
      </aside>
      <div className="flex flex-1 flex-col">
        {loadingMessages ? (
          <div className="flex flex-1 items-center justify-center">
            <span className="text-gray-500">Loading...</span>
          </div>
        ) : (
          <>
            <div
              ref={messagesContainerRef}
              onScroll={handleScroll}
              className="flex-1 overflow-y-auto p-4"
            >
              {loadingMore && (
                <div className="py-2 text-center text-sm text-gray-500">
                  Loading...
                </div>
              )}
              <div className="mx-auto max-w-2xl">
                {messages.map((msg, index) => (
                  <MessageBubble
                    key={msg.id}
                    message={msg}
                    displayMeta={getDisplayMeta(msg, index)}
                    currentUserId={currentUser?.id}
                  />
                ))}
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
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0084FF] text-white transition-colors hover:bg-[#0073E6]"
                  aria-label="Gửi"
                >
                  <FontAwesomeIcon icon={faPaperPlane} className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
