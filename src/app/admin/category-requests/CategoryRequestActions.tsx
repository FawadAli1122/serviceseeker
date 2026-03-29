'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/hooks/use-toast'
import { CheckCircle, XCircle, MessageSquare } from 'lucide-react'

interface Props {
  id: string
  currentStatus: string
}

export default function CategoryRequestActions({ id, currentStatus }: Props) {
  const [loading, setLoading] = useState(false)
  const [showNote, setShowNote] = useState(false)
  const [note, setNote] = useState('')
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClient()

  async function updateStatus(status: string) {
    setLoading(true)
    const { error } = await supabase
      .from('category_requests')
      .update({ status, admin_note: note || null })
      .eq('id', id)
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
    } else {
      toast({ title: 'Updated', description: `Request ${status}.` })
      setShowNote(false)
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2 flex-wrap">
        {currentStatus !== 'approved' && (
          <Button
            size="sm"
            variant="outline"
            className="text-green-600 border-green-200 hover:bg-green-50"
            onClick={() => updateStatus('approved')}
            disabled={loading}
          >
            <CheckCircle className="mr-1 h-3 w-3" />
            Approve
          </Button>
        )}
        {currentStatus !== 'rejected' && (
          <Button
            size="sm"
            variant="outline"
            className="text-destructive border-destructive/20 hover:bg-destructive/5"
            onClick={() => updateStatus('rejected')}
            disabled={loading}
          >
            <XCircle className="mr-1 h-3 w-3" />
            Reject
          </Button>
        )}
        <Button
          size="sm"
          variant="outline"
          onClick={() => setShowNote(!showNote)}
          title="Add admin note"
        >
          <MessageSquare className="h-3 w-3" />
        </Button>
      </div>
      {showNote && (
        <div className="flex gap-2">
          <Input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a note to the user…"
            className="text-sm h-8"
          />
          <Button size="sm" variant="outline" onClick={() => setShowNote(false)}>Cancel</Button>
        </div>
      )}
    </div>
  )
}
