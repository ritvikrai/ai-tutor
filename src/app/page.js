'use client'
import { useState } from 'react'
import { GraduationCap, BookOpen, MessageCircle, Trophy, Star, Send, Loader2 } from 'lucide-react'

const SUBJECTS = ['Mathematics', 'Science', 'English', 'History', 'Coding']
const MOCK_LESSONS = [
  { id: 1, title: 'Introduction to Algebra', progress: 100, score: 95 },
  { id: 2, title: 'Linear Equations', progress: 75, score: null },
  { id: 3, title: 'Quadratic Functions', progress: 0, score: null },
]

export default function Home() {
  const [subject, setSubject] = useState('Mathematics')
  const [chatMessages, setChatMessages] = useState([
    { role: 'tutor', content: "Hi! I'm your AI tutor. What would you like to learn today? I can explain concepts, help with homework, or quiz you on what you've learned!" }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const sendMessage = async () => {
    if (!input.trim() || loading) return
    const userMsg = input
    setInput('')
    setChatMessages(prev => [...prev, { role: 'user', content: userMsg }])
    setLoading(true)
    
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    const responses = [
      "Great question! Let me explain this step by step. First, let's understand the basic concept...",
      "That's a really thoughtful question! Here's how I'd approach this problem...",
      "I can see you're thinking critically about this. The key insight here is...",
      "Let me break this down into simpler parts so it's easier to understand...",
    ]
    
    setChatMessages(prev => [...prev, { 
      role: 'tutor', 
      content: responses[Math.floor(Math.random() * responses.length)] + "\n\nWould you like me to provide some practice problems to reinforce this concept?"
    }])
    setLoading(false)
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-sky-100 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center gap-3">
          <GraduationCap className="text-blue-600" />
          AI Tutor
        </h1>
        <p className="text-gray-600 mb-8">Personalized learning that adapts to you</p>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-5 shadow-sm">
              <h3 className="font-medium text-gray-800 mb-3">Your Progress</h3>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-sky-500 flex items-center justify-center">
                  <span className="text-2xl font-bold text-white">12</span>
                </div>
                <div>
                  <p className="text-gray-800 font-medium">Level 12</p>
                  <p className="text-sm text-gray-500">2,450 XP to next level</p>
                </div>
              </div>
              <div className="flex gap-2">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} className={i <= 4 ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} size={20} />
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm">
              <h3 className="font-medium text-gray-800 mb-3">Subjects</h3>
              <div className="space-y-2">
                {SUBJECTS.map(s => (
                  <button
                    key={s}
                    onClick={() => setSubject(s)}
                    className={`w-full p-3 rounded-lg text-left transition-colors ${subject === s ? 'bg-blue-500 text-white' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm">
              <h3 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
                <BookOpen size={18} className="text-blue-500" /> {subject} Lessons
              </h3>
              <div className="space-y-3">
                {MOCK_LESSONS.map(lesson => (
                  <div key={lesson.id} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-gray-700">{lesson.title}</p>
                      {lesson.score && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">{lesson.score}%</span>}
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500" style={{ width: `${lesson.progress}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="md:col-span-2 bg-white rounded-xl shadow-sm flex flex-col h-[600px]">
            <div className="p-4 border-b border-gray-100 flex items-center gap-2">
              <MessageCircle className="text-blue-500" />
              <span className="font-medium text-gray-800">Chat with your tutor</span>
            </div>
            
            <div className="flex-1 overflow-auto p-4 space-y-4">
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3 rounded-xl ${msg.role === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700'}`}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 p-3 rounded-xl">
                    <Loader2 className="animate-spin text-blue-500" />
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-gray-100">
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Ask a question or describe what you want to learn..."
                  className="flex-1 p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={sendMessage}
                  disabled={loading || !input.trim()}
                  className="px-4 py-3 bg-blue-500 text-white rounded-lg disabled:opacity-50"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
