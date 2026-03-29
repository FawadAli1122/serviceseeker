'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createClient } from '@/lib/supabase/client'
import { categoryRequestSchema, type CategoryRequestInput } from '@/lib/validations'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { Lightbulb } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import type { Database } from '@/types/database'

type CategoryRequest = Database['public']['Tables']['category_requests']['Row']

export default function SuggestCategoryPage() {
  const [requests, setRequests] = useState<CategoryRequest[]>([])
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const supabase = createClient()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryRequestInput>({ resolver: zodResolver(categoryRequestSchema) })

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from('category_requests')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      setRequests(data || [])
    }
    load()
  }, [])

  async function onSubmit(values: CategoryRequestInput) {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('category_requests')
      .insert({
        user_id: user.id,
        name: values.name,
        icon: values.icon || null,
        description: values.description || null,
      })
      .select()
      .single()

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
    } else {
      toast({ title: 'Submitted!', description: 'Your suggestion is under review. Thank you!' })
      setRequests((prev) => [data, ...prev])
      reset()
    }
    setLoading(false)
  }

  return (
    <div className="max-w-xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Suggest a Category</h1>
        <p className="text-muted-foreground mt-1">
          Don&apos;t see your service type listed? Let us know and we&apos;ll review your suggestion.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-primary" />
            New Category Suggestion
          </CardTitle>
          <CardDescription>Fill in the details below and our team will review it within 3–5 days.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Category Name *</Label>
              <Input id="name" {...register('name')} placeholder="e.g. Pet Grooming" />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="icon">Emoji Icon</Label>
              <Input id="icon" {...register('icon')} placeholder="e.g. 🐾" maxLength={4} className="w-24" />
              <p className="text-xs text-muted-foreground">Optional: paste an emoji that represents this category</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                {...register('description')}
                placeholder="Briefly describe what services this category would cover…"
                rows={3}
              />
            </div>

            <Button type="submit" disabled={loading}>
              {loading ? 'Submitting…' : 'Submit Suggestion'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {requests.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Your Past Requests</h2>
          {requests.map((req) => (
            <Card key={req.id}>
              <CardContent className="p-4 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    {req.icon && <span>{req.icon}</span>}
                    <span className="font-medium text-sm">{req.name}</span>
                  </div>
                  {req.description && (
                    <p className="text-xs text-muted-foreground mt-1">{req.description}</p>
                  )}
                  {req.admin_note && (
                    <p className="text-xs text-muted-foreground mt-1 italic">Note: {req.admin_note}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">{formatDate(req.created_at)}</p>
                </div>
                <Badge
                  variant={
                    req.status === 'approved' ? 'success' : req.status === 'pending' ? 'warning' : 'destructive'
                  }
                  className="capitalize shrink-0"
                >
                  {req.status}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
