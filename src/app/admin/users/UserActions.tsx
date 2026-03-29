'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'

interface Props {
  id: string
  currentStatus: string
  currentRole: string
}

export default function UserActions({ id, currentStatus, currentRole }: Props) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClient()

  async function toggleSuspend() {
    setLoading(true)
    const newStatus = currentStatus === 'active' ? 'suspended' : 'active'
    const { error } = await supabase.from('profiles').update({ status: newStatus }).eq('id', id)
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
    } else {
      toast({ title: `User ${newStatus}` })
      router.refresh()
    }
    setLoading(false)
  }

  async function makeAdmin() {
    setLoading(true)
    const { error } = await supabase.from('profiles').update({ role: 'admin' }).eq('id', id)
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
    } else {
      toast({ title: 'User promoted to admin' })
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <div className="flex gap-2">
      <Button
        size="sm"
        variant="outline"
        onClick={toggleSuspend}
        disabled={loading}
        className={currentStatus === 'active' ? 'text-orange-600' : 'text-green-600'}
      >
        {currentStatus === 'active' ? 'Suspend' : 'Activate'}
      </Button>
      {currentRole !== 'admin' && (
        <Button size="sm" variant="outline" onClick={makeAdmin} disabled={loading}>
          Make Admin
        </Button>
      )}
    </div>
  )
}
