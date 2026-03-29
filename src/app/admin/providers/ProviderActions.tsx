'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { CheckCircle, XCircle, Star, StarOff } from 'lucide-react'

interface Props {
  id: string
  currentStatus: string
  isFeatured: boolean
}

export default function ProviderActions({ id, currentStatus, isFeatured }: Props) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClient()

  async function updateStatus(status: string) {
    setLoading(true)
    const { error } = await supabase.from('service_providers').update({ status }).eq('id', id)
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
    } else {
      toast({ title: 'Updated', description: `Provider ${status}.` })
      router.refresh()
    }
    setLoading(false)
  }

  async function toggleFeatured() {
    setLoading(true)
    const { error } = await supabase
      .from('service_providers')
      .update({ is_featured: !isFeatured })
      .eq('id', id)
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
    } else {
      toast({ title: isFeatured ? 'Removed from featured' : 'Added to featured' })
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <div className="flex flex-wrap gap-2">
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
      {currentStatus !== 'suspended' && currentStatus === 'approved' && (
        <Button
          size="sm"
          variant="outline"
          className="text-orange-600 border-orange-200 hover:bg-orange-50"
          onClick={() => updateStatus('suspended')}
          disabled={loading}
        >
          Suspend
        </Button>
      )}
      <Button
        size="sm"
        variant="outline"
        onClick={toggleFeatured}
        disabled={loading}
        title={isFeatured ? 'Remove from featured' : 'Add to featured'}
      >
        {isFeatured ? <StarOff className="h-3 w-3" /> : <Star className="h-3 w-3" />}
      </Button>
    </div>
  )
}
