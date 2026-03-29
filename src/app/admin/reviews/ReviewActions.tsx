'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { CheckCircle, XCircle, Eye, EyeOff } from 'lucide-react'

interface Props {
  id: string
  currentStatus: string
  isVisible: boolean
}

export default function ReviewActions({ id, currentStatus, isVisible }: Props) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClient()

  async function updateStatus(status: string, visible: boolean) {
    setLoading(true)
    const { error } = await supabase
      .from('reviews')
      .update({ status, is_visible: visible })
      .eq('id', id)
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
    } else {
      toast({ title: 'Updated' })
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <div className="flex gap-2 flex-wrap">
      {currentStatus !== 'approved' && (
        <Button
          size="sm"
          variant="outline"
          className="text-green-600 border-green-200 hover:bg-green-50"
          onClick={() => updateStatus('approved', true)}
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
          onClick={() => updateStatus('rejected', false)}
          disabled={loading}
        >
          <XCircle className="mr-1 h-3 w-3" />
          Reject
        </Button>
      )}
      {currentStatus === 'approved' && (
        <Button
          size="sm"
          variant="outline"
          onClick={() => updateStatus(currentStatus, !isVisible)}
          disabled={loading}
          title={isVisible ? 'Hide from public' : 'Show to public'}
        >
          {isVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
        </Button>
      )}
    </div>
  )
}
