'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createClient } from '@/lib/supabase/client'
import { providerProfileSchema, type ProviderProfileInput } from '@/lib/validations'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { LOCATIONS } from '@/lib/utils'
import type { Database } from '@/types/database'

type Category = Database['public']['Tables']['categories']['Row']
type Provider = Database['public']['Tables']['service_providers']['Row']

export default function ProfilePage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [provider, setProvider] = useState<Provider | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const { toast } = useToast()
  const supabase = createClient()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ProviderProfileInput>({
    resolver: zodResolver(providerProfileSchema),
  })

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const [{ data: cats }, { data: prov }] = await Promise.all([
        supabase.from('categories').select('*').eq('is_active', true).order('name'),
        supabase.from('service_providers').select('*').eq('user_id', user.id).single(),
      ])

      setCategories(cats || [])
      if (prov) {
        setProvider(prov)
        reset({
          categoryId: prov.category_id,
          providerType: prov.provider_type,
          businessName: prov.business_name,
          description: prov.description,
          location: prov.location,
          area: prov.area || '',
          contactPhone: prov.contact_phone || '',
          whatsapp: prov.whatsapp || '',
          website: prov.website || '',
        })
      }
      setLoading(false)
    }
    load()
  }, [])

  async function onSubmit(values: ProviderProfileInput) {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const payload = {
      user_id: user.id,
      category_id: values.categoryId,
      provider_type: values.providerType,
      business_name: values.businessName,
      description: values.description,
      location: values.location,
      area: values.area || null,
      contact_phone: values.contactPhone || null,
      whatsapp: values.whatsapp || null,
      website: values.website || null,
    }

    let error
    if (provider) {
      ;({ error } = await supabase
        .from('service_providers')
        .update(payload)
        .eq('id', provider.id))
    } else {
      ;({ error } = await supabase.from('service_providers').insert(payload))
    }

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
    } else {
      toast({ title: 'Saved!', description: 'Your provider profile has been updated.' })
      // Reload provider data
      const { data: updated } = await supabase
        .from('service_providers')
        .select('*')
        .eq('user_id', user.id)
        .single()
      setProvider(updated)
    }
    setSaving(false)
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !provider) return

    setUploading(true)
    const form = new FormData()
    form.append('file', file)

    const res = await fetch('/api/upload', { method: 'POST', body: form })
    const json = await res.json()

    if (json.url) {
      await supabase
        .from('service_providers')
        .update({ image_url: json.url })
        .eq('id', provider.id)
      setProvider({ ...provider, image_url: json.url })
      toast({ title: 'Image uploaded!' })
    } else {
      toast({ title: 'Upload failed', description: json.error, variant: 'destructive' })
    }
    setUploading(false)
  }

  if (loading) {
    return <div className="flex items-center justify-center h-48 text-muted-foreground">Loading…</div>
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Provider Profile</h1>
        <p className="text-muted-foreground mt-1">
          {provider ? 'Edit your service provider profile' : 'Create your provider profile to start offering services'}
        </p>
      </div>

      {provider && (
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">Status:</span>
          <Badge
            variant={
              provider.status === 'approved' ? 'success' : provider.status === 'pending' ? 'warning' : 'destructive'
            }
            className="capitalize"
          >
            {provider.status}
          </Badge>
        </div>
      )}

      {provider && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Profile Image</CardTitle>
            <CardDescription>Upload a photo or logo for your profile</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-4">
            {provider.image_url && (
              <img
                src={provider.image_url}
                alt="Profile"
                className="h-16 w-16 rounded-full object-cover border"
              />
            )}
            <div>
              <Label htmlFor="image" className="cursor-pointer">
                <div className="text-sm font-medium text-primary hover:underline">
                  {uploading ? 'Uploading…' : 'Choose image'}
                </div>
              </Label>
              <input
                id="image"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
                disabled={uploading}
              />
              <p className="text-xs text-muted-foreground mt-1">JPEG, PNG, WebP up to 5MB</p>
            </div>
          </CardContent>
        </Card>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Category *</Label>
            <Select
              value={watch('categoryId')}
              onValueChange={(v) => setValue('categoryId', v, { shouldValidate: true })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.icon} {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.categoryId && <p className="text-xs text-destructive">{errors.categoryId.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Provider Type *</Label>
            <Select
              value={watch('providerType')}
              onValueChange={(v) => setValue('providerType', v as 'individual' | 'business', { shouldValidate: true })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="individual">Individual</SelectItem>
                <SelectItem value="business">Business</SelectItem>
              </SelectContent>
            </Select>
            {errors.providerType && <p className="text-xs text-destructive">{errors.providerType.message}</p>}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="businessName">Business / Display Name *</Label>
          <Input id="businessName" {...register('businessName')} placeholder="Your name or business name" />
          {errors.businessName && <p className="text-xs text-destructive">{errors.businessName.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description *</Label>
          <Textarea
            id="description"
            {...register('description')}
            placeholder="Describe your services, experience, and what makes you unique…"
            rows={5}
          />
          {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Location *</Label>
            <Select
              value={watch('location')}
              onValueChange={(v) => setValue('location', v, { shouldValidate: true })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select location" />
              </SelectTrigger>
              <SelectContent>
                {LOCATIONS.map((l) => (
                  <SelectItem key={l} value={l}>{l}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.location && <p className="text-xs text-destructive">{errors.location.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="area">Specific Area</Label>
            <Input id="area" {...register('area')} placeholder="Neighborhood, district, etc." />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="contactPhone">Phone</Label>
            <Input id="contactPhone" {...register('contactPhone')} placeholder="+1 (555) 000-0000" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="whatsapp">WhatsApp</Label>
            <Input id="whatsapp" {...register('whatsapp')} placeholder="+1 (555) 000-0000" />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="website">Website</Label>
          <Input id="website" {...register('website')} placeholder="https://yourwebsite.com" type="url" />
          {errors.website && <p className="text-xs text-destructive">{errors.website.message}</p>}
        </div>

        <Button type="submit" disabled={saving} className="w-full sm:w-auto">
          {saving ? 'Saving…' : provider ? 'Save Changes' : 'Create Profile'}
        </Button>
      </form>
    </div>
  )
}
