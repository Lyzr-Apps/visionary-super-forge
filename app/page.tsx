'use client'

import { useState } from 'react'
import { MessageCircle, Menu, X, Settings, BarChart3, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'

// Types
interface ChatMessage {
  id: string
  type: 'user' | 'agent'
  content: string
  timestamp: Date
}

interface ChatSession {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: Date
  resolvedAt?: Date
  status: 'open' | 'resolved' | 'escalated'
}

interface Analytics {
  totalChats: number
  avgResponseTime: number
  resolutionRate: number
  topQueries: string[]
}

// Chat Widget Component
function ChatWidget({ onClose, isOpen }: { onClose: () => void; isOpen: boolean }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'agent',
      content: 'Welcome to Customer Support! How can I help you today?',
      timestamp: new Date(),
    },
  ])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputValue.trim()) return

    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)

    // Call agent API
    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: inputValue,
          agent_id: '69044dcbde7c6b951ae04ef1',
        }),
      })

      const data = await response.json()

      // Extract agent response
      const agentContent =
        typeof data.response === 'string'
          ? data.response
          : data.response?.answer || data.response?.text || JSON.stringify(data.response)

      const agentMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'agent',
        content: agentContent,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, agentMessage])
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 2).toString(),
        type: 'agent',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed bottom-20 right-4 w-96 h-full max-h-96 bg-white rounded-lg shadow-2xl border border-gray-200 flex flex-col z-50">
      {/* Header */}
      <div className="bg-blue-50 border-b border-gray-200 p-4 rounded-t-lg flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-gray-900">Support Chat</h3>
        </div>
        <button
          onClick={onClose}
          className="text-gray-600 hover:text-gray-900 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs px-4 py-2 rounded-lg text-sm ${
                  msg.type === 'agent'
                    ? 'bg-blue-100 text-gray-900'
                    : 'bg-white border border-gray-200 text-gray-900'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-blue-100 px-4 py-2 rounded-lg">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-100" />
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-200" />
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input */}
      <form
        onSubmit={handleSendMessage}
        className="border-t border-gray-200 p-4 flex gap-2 bg-white rounded-b-lg"
      >
        <Input
          type="text"
          placeholder="Type your message..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          disabled={isLoading}
          className="flex-1 text-sm"
        />
        <Button
          type="submit"
          disabled={isLoading || !inputValue.trim()}
          size="sm"
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          Send
        </Button>
      </form>
    </div>
  )
}

// Dashboard Tab Component
function DashboardTab() {
  const [sessions, setSessions] = useState<ChatSession[]>([
    {
      id: '1',
      title: 'Billing Question',
      messages: [
        {
          id: '1',
          type: 'user',
          content: 'How do I upgrade my plan?',
          timestamp: new Date(Date.now() - 3600000),
        },
        {
          id: '2',
          type: 'agent',
          content: 'You can upgrade your plan from the Settings page.',
          timestamp: new Date(Date.now() - 3540000),
        },
      ],
      createdAt: new Date(Date.now() - 3600000),
      status: 'resolved',
      resolvedAt: new Date(Date.now() - 1800000),
    },
  ])

  const analytics: Analytics = {
    totalChats: 24,
    avgResponseTime: 2.3,
    resolutionRate: 92,
    topQueries: ['Billing', 'Account Settings', 'Features', 'Troubleshooting'],
  }

  return (
    <div className="space-y-6">
      {/* Analytics Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="text-sm text-gray-600">Total Chats</div>
          <div className="text-3xl font-bold text-gray-900">{analytics.totalChats}</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-600">Avg Response Time</div>
          <div className="text-3xl font-bold text-gray-900">{analytics.avgResponseTime}s</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-600">Resolution Rate</div>
          <div className="text-3xl font-bold text-gray-900">{analytics.resolutionRate}%</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-600">Top Categories</div>
          <div className="text-sm text-gray-900 mt-2 space-y-1">
            {analytics.topQueries.map((q) => (
              <div key={q} className="text-xs text-gray-600">
                • {q}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Chat Sessions */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Chats</h3>
        <div className="space-y-3">
          {sessions.map((session) => (
            <div
              key={session.id}
              className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900">{session.title}</h4>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    session.status === 'resolved'
                      ? 'bg-green-100 text-green-700'
                      : session.status === 'escalated'
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-blue-100 text-blue-700'
                  }`}
                >
                  {session.status}
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-2">
                {session.messages[0]?.content || 'No messages'}
              </p>
              <div className="text-xs text-gray-500">
                {session.createdAt.toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

// Knowledge Base Tab Component
function KnowledgeBaseTab() {
  const [kbItems, setKbItems] = useState<
    Array<{ id: string; title: string; type: 'url' | 'document'; content: string }>
  >([
    {
      id: '1',
      title: 'How to upgrade your plan',
      type: 'url',
      content: 'Visit settings and select upgrade option...',
    },
    {
      id: '2',
      title: 'Billing FAQ',
      type: 'document',
      content: 'Common questions about billing...',
    },
  ])
  const [uploadType, setUploadType] = useState<'url' | 'document'>('url')
  const [uploadValue, setUploadValue] = useState('')

  const handleAddKB = (e: React.FormEvent) => {
    e.preventDefault()
    if (!uploadValue.trim()) return

    const newItem = {
      id: Date.now().toString(),
      title: uploadValue.split('\n')[0] || 'Untitled',
      type: uploadType,
      content: uploadValue,
    }
    setKbItems((prev) => [...prev, newItem])
    setUploadValue('')
  }

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Add to Knowledge Base</h3>
        <form onSubmit={handleAddKB} className="space-y-4">
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value="url"
                checked={uploadType === 'url'}
                onChange={(e) => setUploadType(e.target.value as 'url')}
              />
              <span className="text-sm text-gray-700">URL</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value="document"
                checked={uploadType === 'document'}
                onChange={(e) => setUploadType(e.target.value as 'document')}
              />
              <span className="text-sm text-gray-700">Document (PDF, DOCX, TXT)</span>
            </label>
          </div>

          <div>
            {uploadType === 'url' ? (
              <Input
                type="url"
                placeholder="Paste URL..."
                value={uploadValue}
                onChange={(e) => setUploadValue(e.target.value)}
                className="text-sm"
              />
            ) : (
              <textarea
                placeholder="Paste document content..."
                value={uploadValue}
                onChange={(e) => setUploadValue(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={4}
              />
            )}
          </div>

          <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white w-full">
            Add to Knowledge Base
          </Button>
        </form>
      </Card>

      {/* Knowledge Base Items */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Knowledge Base Items</h3>
        <div className="space-y-3">
          {kbItems.map((item) => (
            <div key={item.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900">{item.title}</h4>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    item.type === 'url'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-purple-100 text-purple-700'
                  }`}
                >
                  {item.type.toUpperCase()}
                </span>
              </div>
              <p className="text-sm text-gray-600 line-clamp-2">{item.content}</p>
              <div className="mt-3 flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={() => {
                    /* Edit handler */
                  }}
                >
                  Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs text-red-600"
                  onClick={() => setKbItems((prev) => prev.filter((i) => i.id !== item.id))}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

// Main App Component
export default function HomePage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('dashboard')

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MessageCircle className="w-6 h-6 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">Support Hub</h1>
          </div>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-gray-600 hover:text-gray-900"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 bg-white sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="border-b-0 bg-transparent">
              <TabsTrigger value="dashboard" className="gap-2 flex items-center">
                <BarChart3 className="w-4 h-4" />
                <span className="hidden md:inline">Dashboard</span>
              </TabsTrigger>
              <TabsTrigger value="knowledge-base" className="gap-2 flex items-center">
                <BookOpen className="w-4 h-4" />
                <span className="hidden md:inline">Knowledge Base</span>
              </TabsTrigger>
              <TabsTrigger value="settings" className="gap-2 flex items-center">
                <Settings className="w-4 h-4" />
                <span className="hidden md:inline">Settings</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'dashboard' && <DashboardTab />}
        {activeTab === 'knowledge-base' && <KnowledgeBaseTab />}
        {activeTab === 'settings' && (
          <Card className="p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Settings</h2>
            <p className="text-gray-600">Settings coming soon...</p>
          </Card>
        )}
      </main>

      {/* Chat Widget Button */}
      <button
        onClick={() => setIsChatOpen(!isChatOpen)}
        className={`fixed bottom-4 right-4 w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all z-40 ${
          isChatOpen
            ? 'bg-gray-900 text-white'
            : 'bg-blue-600 hover:bg-blue-700 text-white'
        }`}
      >
        <MessageCircle className="w-6 h-6" />
      </button>

      {/* Chat Widget */}
      <ChatWidget isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  )
}
