import { useState, useEffect, useRef } from 'react'

const TYPING_SPEED_MS = 15

function TypingText({ text }) {
  const [length, setLength] = useState(0)

  useEffect(() => {
    if (length >= text.length) return
    const timer = setTimeout(() => setLength((prev) => prev + 1), TYPING_SPEED_MS)
    return () => clearTimeout(timer)
  }, [length, text])

  return (
    <>
      {text.slice(0, length)}
      {/* Phần chưa gõ vẫn chiếm chỗ (nhưng ẩn) để ô không giãn dần khi đang gõ */}
      <span className="invisible">{text.slice(length)}</span>
    </>
  )
}

export default function ThinkingWindow({ thinkings }) {
  const contentRef = useRef(null)
  const [view, setView] = useState({ top: 0, height: 28 })

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      const latest = contentRef.current?.lastElementChild
      if (latest) setView({ top: latest.offsetTop, height: latest.offsetHeight })
    })
    observer.observe(contentRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="mb-2 flex justify-start">
      <div className="w-[75%]">
        <div className="mb-1 flex items-center gap-2">
          <span className="text-xs font-medium text-gray-600">Assistant</span>
          <span className="animate-pulse text-xs text-gray-400">đang suy nghĩ...</span>
        </div>
        <div className="rounded-2xl rounded-bl-md border border-gray-200 bg-white px-4 py-2">
          <div
            className="overflow-hidden transition-[height] duration-500 ease-out"
            style={{ height: view.height }}
          >
            <div
              ref={contentRef}
              className="relative transition-transform duration-500 ease-out"
              style={{ transform: `translateY(-${view.top}px)` }}
            >
              {thinkings.length === 0 && (
                <p className="animate-pulse py-1 text-sm text-gray-400">Thinking...</p>
              )}
              {thinkings.map((item, index) => {
                const isLatest = index === thinkings.length - 1
                return (
                  <p
                    key={item.step}
                    className={`py-1 text-sm text-gray-700 transition-all duration-500 starting:translate-y-4 starting:opacity-0 ${
                      isLatest ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    {isLatest ? <TypingText text={item.content} /> : item.content}
                  </p>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
