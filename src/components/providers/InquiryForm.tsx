'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { inquirySchema, type InquiryInput } from '@/lib/validations'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import type { Profile } from '@/types/database'

interface InquiryFormProps {
  providerId: string
  userProfile: Profile | null
}

export function InquiryForm({ providerId, userProfile }: InquiryFormProps) {
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const { toast } = useToast()
  const supabase = createClient()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InquiryInput>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      name: userProfile?.full_name || '',
      email: userProfile?.email || '',
    },
  })

  const onSubmit = async (data: InquiryInput) => {
    setLoading(true)
    const { error } = await supabase.from('inquiries').insert({
      provider_id: providerId,
      user_id: userProfile?.id || null,
      name: data.name,
      email: data.email || null,
      phone: data.phone,
      message: data.message,
    })
    setLoading(false)

    if (error) {
      toast({ variant: 'destructive', title: 'Failed to send', description: error.message })
      return
    }

    setSubmitted(true)
    reset()
    toast({ title: 'Inquiry sent!', description: 'The provider will get back to you soon.' })
  }

  if (submitted) {
    return (
      <div className="text-center py-4">
        <p className="text-2xl mb-2">✅</p>
        <p className="font-medium">Inquiry sent successfully!</p>
        <p className="text-sm text-muted-foreground mt-1">The provider will contact you soon.</p>
        <button
          className="text-sm text-primary hover:underline mt-3"
          onClick={() => setSubmitted(false)}
        >
          Send another inquiry
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      <div>
        <Label htmlFor="inq-name">Your Name</Label>
        <Input id="inq-name" placeholder="John Doe" {...register('name')} />
        {errors.name && <p className="text-xs text-destructive mt-1">{errors.name.message}</p>}
      </div>
      <div>
        <Label htmlFor="inq-phone">Phone Number *</Label>
        <Input id="inq-phone" placeholder="+1 555 000 0000" {...register('phone')} />
        {errors.phone && <p className="text-xs text-destructive mt-1">{errors.phone.message}</p>}
      </div>
      <div>
        <Label htmlFor="inq-email">Email (optional)</Label>
        <Input id="inq-email" type="email" placeholder="you@example.com" {...register('email')} />
      </div>
      <div>
        <Label htmlFor="inq-message">Message</Label>
        <Textarea
          id="inq-message"
          placeholder="Describe what you need..."
          rows={4}
          {...register('message')}
        />
        {errors.message && <p className="text-xs text-destructive mt-1">{errors.message.message}</p>}
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Send Inquiry
      </Button>
    </form>
  )
}
