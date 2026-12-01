import { useState, useRef, useEffect } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPaperPlane } from '@fortawesome/free-solid-svg-icons'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { okaidia } from 'react-syntax-highlighter/dist/esm/styles/prism'
import axiosInstance from '@/libs/axios'
import Markdown from 'react-markdown'
import pusher from '@/libs/pusher'
import { useAuth } from '@/contexts/AuthContext'
import ThinkingWindow from '@/components/ThinkingWindow'

function formatTime(date) {
  return new Date(date).toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function MessageBubble({ message, displayMeta, isUser }) {
  const name = message.role === "user" ? 'Me' : "Assistant"
  return (
    <div
      className={`mb-2 flex ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div className={`max-w-[75%] ${isUser ? 'order-2' : ''}`}>
        {displayMeta && (
          <div
            className={`mb-1 flex items-center gap-2 ${isUser ? 'justify-end' : 'justify-start'
              }`}
          >
            <span className="text-xs font-medium text-gray-600">{name}</span>
            <span className="text-xs text-gray-400">
              {formatTime(message.createdAt)}
            </span>
          </div>
        )}
        <div
          className={`rounded-2xl px-4 py-2 ${isUser
            ? 'rounded-br-md bg-[#0084FF] text-white'
            : 'rounded-bl-md bg-[#E4E6EB] text-gray-900'
            }`}
        >
          <div className="text-sm whitespace-pre-wrap">
            <Markdown components={{
              img({ src, alt }) {
                return (
                  <a href={src} target="_blank" rel="noreferrer" className="block">
                    <img src={src} alt={alt} className="my-1 h-auto max-w-full rounded-lg" />
                  </a>
                )
              },
              code(props) {
                const { children, className, node, ...rest } = props
                const match = /language-(\w+)/.exec(className || '')
                return match ? (
                  <SyntaxHighlighter
                    {...rest}
                    PreTag="div"
                    children={String(children).replace(/\n$/, '')}
                    language={match[1]}
                    style={okaidia}
                  />
                ) : (
                  <code {...rest} className={`${className} bg-sky-100`}>
                    {children}
                  </code>
                )
              }
            }}>{message.content}</Markdown>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Agent() {
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [thinkings, setThinkings] = useState([])
  const messagesEndRef = useRef(null)
  const messagesContainerRef = useRef(null)

  const getMessages = async () => {
    const response = await axiosInstance.get('/agentMessages/messages')
    setMessages(prevMessages => [...prevMessages, ...response.data])
  }

  useEffect(() => {
    getMessages()
  }, [])

  useEffect(() => {
    if (!user?.id) return

    const channelName = `agent-${user.id}`
    const channel = pusher.subscribe(channelName)
    channel.bind('agent:thinking', (thinking) => {
      setThinkings(prev => [...prev, thinking])
    })

    return () => {
      channel.unbind('agent:thinking')
      pusher.unsubscribe(channelName)
    }
  }, [user?.id])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, loading, thinkings])

  const getDisplayMeta = (msg, index) => {
    if (index === 0) return true
    return messages[index - 1].role !== msg.role
  }

  const handleSend = async () => {
    const trimmed = inputValue.trim()
    if (!trimmed || loading) return

    setInputValue('')
    setThinkings([])
    setLoading(true)

    setMessages(prevMessages => [...prevMessages, {
      role: "user",
      content: trimmed,
      createdAt: new Date()
    }])

    try {
      const response = await axiosInstance.post('/agentMessages/chat', {
        input: trimmed
      })

      const assistant = response.data
      if (assistant?.role && assistant?.content != null) {
        setMessages(prevMessages => [...prevMessages, assistant])
      }
    } catch (error) {
      console.error("Error sending message:", error)
      setMessages(prevMessages => [...prevMessages, {
        role: "assistant",
        content: "Agent đang gặp lỗi, bạn thử gửi lại sau ít phút nhé.",
        createdAt: new Date()
      }])
    } finally {
      setLoading(false)
      setThinkings([])
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex h-[calc(100vh-60px)] flex-col bg-gray-50">
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto p-4"
      >
        <div className="mx-auto max-w-2xl">
          {messages.map((msg, index) => (
            <MessageBubble
              key={msg.id || `user-${index}`}
              message={msg}
              displayMeta={getDisplayMeta(msg, index)}
              isUser={msg.role === "user"}
            />
          ))}
          {loading && <ThinkingWindow thinkings={thinkings} />}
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
            disabled={loading}
            className="flex-1 rounded-full border border-gray-300 px-4 py-2 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#0084FF] disabled:opacity-50"
          />
          <button
            onClick={handleSend}
            disabled={loading}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0084FF] text-white transition-colors hover:bg-[#0073E6] disabled:bg-gray-400"
            aria-label="Gửi"
          >
            <FontAwesomeIcon icon={faPaperPlane} className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
