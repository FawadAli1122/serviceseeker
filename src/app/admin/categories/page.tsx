'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createClient } from '@/lib/supabase/client'
import { categorySchema, type CategoryInput } from '@/lib/validations'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { Plus, Pencil, Trash2, X, Check } from 'lucide-react'
import { generateSlug } from '@/lib/utils'
import type { Database } from '@/types/database'

type Category = Database['public']['Tables']['categories']['Row']

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [editing, setEditing] = useState<Category | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const supabase = createClient()

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<CategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: { isActive: true },
  })

  const nameValue = watch('name')
  useEffect(() => {
    if (!editing && nameValue) {
      setValue('slug', generateSlug(nameValue))
    }
  }, [nameValue, editing])

  useEffect(() => {
    load()
  }, [])

  async function load() {
    const { data } = await supabase.from('categories').select('*').order('name')
    setCategories(data || [])
  }

  function startEdit(cat: Category) {
    setEditing(cat)
    setShowForm(true)
    reset({
      name: cat.name,
      slug: cat.slug,
      icon: cat.icon,
      description: cat.description || '',
      isActive: cat.is_active,
    })
  }

  function startNew() {
    setEditing(null)
    setShowForm(true)
    reset({ name: '', slug: '', icon: '🔧', description: '', isActive: true })
  }

  async function onSubmit(values: CategoryInput) {
    setLoading(true)
    const payload = {
      name: values.name,
      slug: values.slug,
      icon: values.icon,
      description: values.description || null,
      is_active: values.isActive,
    }

    let error
    if (editing) {
      ;({ error } = await supabase.from('categories').update(payload).eq('id', editing.id))
    } else {
      ;({ error } = await supabase.from('categories').insert(payload))
    }

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
    } else {
      toast({ title: editing ? 'Updated!' : 'Created!', description: `Category "${values.name}" saved.` })
      setShowForm(false)
      setEditing(null)
      reset()
      await load()
    }
    setLoading(false)
  }

  async function deleteCategory(id: string) {
    const { error } = await supabase.from('categories').delete().eq('id', id)
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
    } else {
      setCategories((prev) => prev.filter((c) => c.id !== id))
      toast({ title: 'Deleted' })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Categories</h1>
          <p className="text-muted-foreground mt-1">Manage service categories</p>
        </div>
        <Button onClick={startNew}>
          <Plus className="mr-2 h-4 w-4" />
          Add Category
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">{editing ? 'Edit Category' : 'New Category'}</CardTitle>
            <Button variant="ghost" size="icon" onClick={() => { setShowForm(false); setEditing(null) }}>
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="name">Name *</Label>
                  <Input id="name" {...register('name')} placeholder="e.g. Plumbing" />
                  {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="icon">Icon *</Label>
                  <Input id="icon" {...register('icon')} placeholder="🔧" className="text-lg" />
                  {errors.icon && <p className="text-xs text-destructive">{errors.icon.message}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">Slug *</Label>
                <Input id="slug" {...register('slug')} placeholder="e.g. plumbing" />
                {errors.slug && <p className="text-xs text-destructive">{errors.slug.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" {...register('description')} rows={2} />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  {...register('isActive')}
                  className="h-4 w-4 rounded border"
                />
                <Label htmlFor="isActive" className="cursor-pointer">Active</Label>
              </div>

              <div className="flex gap-3">
                <Button type="submit" disabled={loading}>
                  {loading ? 'Saving…' : editing ? 'Save Changes' : 'Create Category'}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditing(null) }}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <Card key={cat.id}>
            <CardContent className="p-4 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="text-2xl">{cat.icon}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm">{cat.name}</p>
                    <Badge variant={cat.is_active ? 'success' : 'secondary'} className="text-xs">
                      {cat.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{cat.slug}</p>
                  {cat.description && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{cat.description}</p>
                  )}
                </div>
              </div>
              <div className="flex gap-1 shrink-0">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => startEdit(cat)}>
                  <Pencil className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-destructive hover:text-destructive"
                  onClick={() => deleteCategory(cat.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
