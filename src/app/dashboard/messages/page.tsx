'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { messageSchema, type MessageInput } from '@/lib/validations'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Send, MessageSquare } from 'lucide-react'
import { getInitials, formatRelativeTime } from '@/lib/utils'
import type { Database } from '@/types/database'

type Profile = Database['public']['Tables']['profiles']['Row']
type Message = Database['public']['Tables']['messages']['Row']
type Conversation = Database['public']['Tables']['conversations']['Row'] & {
  other_user: Profile
  last_message?: Message
  unread_count: number
}

export default function MessagesPage() {
  const [userId, setUserId] = useState<string | null>(null)
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selected, setSelected] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [loadingConvos, setLoadingConvos] = useState(true)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()

  const { register, handleSubmit, reset, formState: { errors } } = useForm<MessageInput>({
    resolver: zodResolver(messageSchema),
  })

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      setUserId(user.id)
      await loadConversations(user.id)
    }
    init()
  }, [])

  async function loadConversations(uid: string) {
    const { data } = await supabase
      .from('conversations')
      .select('*, user1:profiles!conversations_user1_id_fkey(*), user2:profiles!conversations_user2_id_fkey(*)')
      .or(`user1_id.eq.${uid},user2_id.eq.${uid}`)
      .order('updated_at', { ascending: false })

    if (!data) { setLoadingConvos(false); return }

    const enriched: Conversation[] = await Promise.all(
      data.map(async (c: any) => {
        const otherUser = c.user1_id === uid ? c.user2 : c.user1
        const { data: msgs } = await supabase
          .from('messages')
          .select('*')
          .eq('conversation_id', c.id)
          .order('created_at', { ascending: false })
          .limit(1)

        const { count: unread } = await supabase
          .from('messages')
          .select('id', { count: 'exact', head: true })
          .eq('conversation_id', c.id)
          .eq('is_read', false)
          .neq('sender_id', uid)

        return {
          ...c,
          other_user: otherUser,
          last_message: msgs?.[0] || null,
          unread_count: unread || 0,
        }
      })
    )
    setConversations(enriched)
    setLoadingConvos(false)
  }

  async function selectConversation(convo: Conversation) {
    setSelected(convo)
    setLoadingMessages(true)

    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', convo.id)
      .order('created_at', { ascending: true })

    setMessages(data || [])
    setLoadingMessages(false)

    // Mark as read
    if (userId) {
      await supabase
        .from('messages')
        .update({ is_read: true })
        .eq('conversation_id', convo.id)
        .neq('sender_id', userId)
    }

    // Update local unread count
    setConversations((prev) =>
      prev.map((c) => (c.id === convo.id ? { ...c, unread_count: 0 } : c))
    )
  }

  async function onSend(values: MessageInput) {
    if (!selected || !userId) return

    const { data, error } = await supabase
      .from('messages')
      .insert({
        conversation_id: selected.id,
        sender_id: userId,
        content: values.content,
      })
      .select()
      .single()

    if (!error && data) {
      setMessages((prev) => [...prev, data])
      reset()
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
    }
  }

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      <div className="mb-4">
        <h1 className="text-2xl font-bold">Messages</h1>
      </div>

      <div className="flex flex-1 border rounded-lg overflow-hidden min-h-0">
        {/* Sidebar */}
        <div className="w-full sm:w-72 border-r flex flex-col">
          <div className="p-3 border-b text-sm font-medium text-muted-foreground">Conversations</div>
          {loadingConvos ? (
            <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">Loading…</div>
          ) : conversations.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 p-6 text-center">
              <MessageSquare className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No conversations yet</p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto">
              {conversations.map((c) => (
                <button
                  key={c.id}
                  onClick={() => selectConversation(c)}
                  className={`w-full flex items-center gap-3 p-3 text-left hover:bg-muted transition-colors border-b last:border-0 ${
                    selected?.id === c.id ? 'bg-muted' : ''
                  }`}
                >
                  <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary shrink-0">
                    {c.other_user?.avatar_url ? (
                      <img src={c.other_user.avatar_url} alt="" className="h-9 w-9 rounded-full object-cover" />
                    ) : (
                      getInitials(c.other_user?.full_name || c.other_user?.email || '?')
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium truncate">
                        {c.other_user?.full_name || c.other_user?.email}
                      </span>
                      {c.unread_count > 0 && (
                        <Badge variant="default" className="text-xs ml-1 h-4 min-w-4 px-1">
                          {c.unread_count}
                        </Badge>
                      )}
                    </div>
                    {c.last_message && (
                      <p className="text-xs text-muted-foreground truncate">{c.last_message.content}</p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Chat area */}
        <div className="hidden sm:flex flex-1 flex-col min-w-0">
          {!selected ? (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              Select a conversation to start messaging
            </div>
          ) : (
            <>
              <div className="p-3 border-b flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary">
                  {getInitials(selected.other_user?.full_name || selected.other_user?.email || '?')}
                </div>
                <span className="font-medium text-sm">
                  {selected.other_user?.full_name || selected.other_user?.email}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {loadingMessages ? (
                  <div className="text-center text-muted-foreground text-sm">Loading…</div>
                ) : messages.length === 0 ? (
                  <div className="text-center text-muted-foreground text-sm">No messages yet. Say hi!</div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.sender_id === userId ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-3 py-2 rounded-2xl text-sm ${
                          msg.sender_id === userId
                            ? 'bg-primary text-primary-foreground rounded-br-sm'
                            : 'bg-muted rounded-bl-sm'
                        }`}
                      >
                        <p>{msg.content}</p>
                        <p className={`text-xs mt-1 ${msg.sender_id === userId ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                          {formatRelativeTime(msg.created_at)}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={handleSubmit(onSend)} className="p-3 border-t flex gap-2">
                <Input
                  {...register('content')}
                  placeholder="Type a message…"
                  autoComplete="off"
                  className="flex-1"
                />
                <Button type="submit" size="icon">
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
