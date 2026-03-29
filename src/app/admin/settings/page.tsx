'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { Zap, Upload, RefreshCw, Palette, Type, Image as ImageIcon } from 'lucide-react'
import { hexToHsl, isLightColor } from '@/lib/site-settings'

type Settings = {
  site_name: string
  tagline: string
  logo_url: string
  primary_color: string
  border_radius: string
}

const PRESET_COLORS = [
  { label: 'Blue',   value: '#3b82f6' },
  { label: 'Indigo', value: '#6366f1' },
  { label: 'Purple', value: '#8b5cf6' },
  { label: 'Pink',   value: '#ec4899' },
  { label: 'Rose',   value: '#f43f5e' },
  { label: 'Orange', value: '#f97316' },
  { label: 'Amber',  value: '#f59e0b' },
  { label: 'Green',  value: '#22c55e' },
  { label: 'Teal',   value: '#14b8a6' },
  { label: 'Cyan',   value: '#06b6d4' },
  { label: 'Slate',  value: '#475569' },
  { label: 'Black',  value: '#0f172a' },
]

const RADIUS_OPTIONS = [
  { label: 'None',   value: '0' },
  { label: 'Small',  value: '0.3' },
  { label: 'Medium', value: '0.5' },
  { label: 'Large',  value: '0.75' },
  { label: 'Full',   value: '1' },
]

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings>({
    site_name: 'ServiceSeeker',
    tagline: 'Find trusted local professionals',
    logo_url: '',
    primary_color: '#3b82f6',
    border_radius: '0.5',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState<Settings | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()
  const supabase = createClient()

  useEffect(() => {
    supabase
      .from('site_settings')
      .select('*')
      .eq('id', 1)
      .single()
      .then(({ data }) => {
        if (data) {
          setSettings({
            site_name: data.site_name || 'ServiceSeeker',
            tagline: data.tagline || '',
            logo_url: data.logo_url || '',
            primary_color: data.primary_color || '#3b82f6',
            border_radius: data.border_radius || '0.5',
          })
        }
        setLoading(false)
      })
  }, [])

  // Live preview: inject CSS variables on the page while editing
  useEffect(() => {
    const hsl = hexToHsl(settings.primary_color)
    const fg = isLightColor(settings.primary_color) ? '222.2 47.4% 11.2%' : '210 40% 98%'
    const styleId = 'admin-settings-preview'
    let el = document.getElementById(styleId) as HTMLStyleElement | null
    if (!el) {
      el = document.createElement('style')
      el.id = styleId
      document.head.appendChild(el)
    }
    el.textContent = `:root { --primary: ${hsl}; --primary-foreground: ${fg}; --ring: ${hsl}; --radius: ${settings.border_radius}rem; }`
  }, [settings.primary_color, settings.border_radius])

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)

    const form = new FormData()
    form.append('file', file)

    const res = await fetch('/api/upload', { method: 'POST', body: form })
    const json = await res.json()

    if (json.url) {
      setSettings((s) => ({ ...s, logo_url: json.url }))
      toast({ title: 'Logo uploaded!' })
    } else {
      toast({ title: 'Upload failed', description: json.error, variant: 'destructive' })
    }
    setUploading(false)
  }

  async function save() {
    setSaving(true)
    const { error } = await supabase
      .from('site_settings')
      .update({
        site_name: settings.site_name,
        tagline: settings.tagline || null,
        logo_url: settings.logo_url || null,
        primary_color: settings.primary_color,
        border_radius: settings.border_radius,
      })
      .eq('id', 1)

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
    } else {
      toast({
        title: 'Settings saved!',
        description: 'Changes will reflect site-wide within 60 seconds.',
      })
    }
    setSaving(false)
  }

  function reset() {
    setSettings({
      site_name: 'ServiceSeeker',
      tagline: 'Find trusted local professionals',
      logo_url: '',
      primary_color: '#3b82f6',
      border_radius: '0.5',
    })
    toast({ title: 'Reset to defaults (not yet saved)' })
  }

  if (loading) {
    return <div className="flex items-center justify-center h-48 text-muted-foreground">Loading…</div>
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Site Customization</h1>
          <p className="text-muted-foreground mt-1">
            Change your site name, logo, brand color, and corner radius
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={reset}>
          <RefreshCw className="mr-2 h-3 w-3" />
          Reset Defaults
        </Button>
      </div>

      {/* Identity */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Type className="h-4 w-4 text-primary" />
            Site Identity
          </CardTitle>
          <CardDescription>The name and tagline shown across the site</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="site_name">Site Name</Label>
            <Input
              id="site_name"
              value={settings.site_name}
              onChange={(e) => setSettings((s) => ({ ...s, site_name: e.target.value }))}
              placeholder="ServiceSeeker"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tagline">Tagline</Label>
            <Input
              id="tagline"
              value={settings.tagline}
              onChange={(e) => setSettings((s) => ({ ...s, tagline: e.target.value }))}
              placeholder="Find trusted local professionals"
            />
          </div>
        </CardContent>
      </Card>

      {/* Logo */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-primary" />
            Logo
          </CardTitle>
          <CardDescription>Upload your logo (PNG, SVG, or WebP recommended)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            {/* Preview */}
            <div className="h-16 w-16 rounded-lg border bg-muted flex items-center justify-center overflow-hidden shrink-0">
              {settings.logo_url ? (
                <img src={settings.logo_url} alt="Logo" className="h-full w-full object-contain p-1" />
              ) : (
                <Zap className="h-6 w-6 text-primary" />
              )}
            </div>
            <div className="space-y-1">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLogoUpload}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
              >
                <Upload className="mr-2 h-3 w-3" />
                {uploading ? 'Uploading…' : 'Upload Logo'}
              </Button>
              {settings.logo_url && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={() => setSettings((s) => ({ ...s, logo_url: '' }))}
                >
                  Remove
                </Button>
              )}
              <p className="text-xs text-muted-foreground">Max 5MB. SVG/PNG/WebP recommended.</p>
            </div>
          </div>

          {/* URL override */}
          <div className="space-y-2">
            <Label htmlFor="logo_url">Or paste a logo URL</Label>
            <Input
              id="logo_url"
              value={settings.logo_url}
              onChange={(e) => setSettings((s) => ({ ...s, logo_url: e.target.value }))}
              placeholder="https://example.com/logo.png"
            />
          </div>
        </CardContent>
      </Card>

      {/* Colors */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Palette className="h-4 w-4 text-primary" />
            Brand Color
          </CardTitle>
          <CardDescription>
            Sets the primary color used for buttons, links, and accents across the entire site
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Preset swatches */}
          <div>
            <Label className="mb-2 block">Presets</Label>
            <div className="flex flex-wrap gap-2">
              {PRESET_COLORS.map(({ label, value }) => (
                <button
                  key={value}
                  title={label}
                  onClick={() => setSettings((s) => ({ ...s, primary_color: value }))}
                  className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-110 focus:outline-none ${
                    settings.primary_color === value ? 'border-foreground scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: value }}
                />
              ))}
            </div>
          </div>

          {/* Custom color picker */}
          <div className="space-y-2">
            <Label htmlFor="primary_color">Custom Color</Label>
            <div className="flex items-center gap-3">
              <input
                id="primary_color"
                type="color"
                value={settings.primary_color}
                onChange={(e) => setSettings((s) => ({ ...s, primary_color: e.target.value }))}
                className="h-10 w-16 cursor-pointer rounded border bg-transparent p-0.5"
              />
              <Input
                value={settings.primary_color}
                onChange={(e) => {
                  const v = e.target.value
                  if (/^#[0-9a-fA-F]{0,6}$/.test(v)) {
                    setSettings((s) => ({ ...s, primary_color: v }))
                  }
                }}
                className="w-32 font-mono text-sm"
                placeholder="#3b82f6"
                maxLength={7}
              />
              {/* Live preview button */}
              <Button
                size="sm"
                style={{
                  backgroundColor: settings.primary_color,
                  color: isLightColor(settings.primary_color) ? '#0f172a' : '#ffffff',
                  border: 'none',
                }}
              >
                Preview
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Border Radius */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Corner Radius</CardTitle>
          <CardDescription>Controls how rounded buttons, cards, and inputs appear</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3 flex-wrap">
            {RADIUS_OPTIONS.map(({ label, value }) => (
              <button
                key={value}
                onClick={() => setSettings((s) => ({ ...s, border_radius: value }))}
                className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-colors ${
                  settings.border_radius === value
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-muted-foreground'
                }`}
              >
                <div
                  className="h-8 w-8 border-2 border-current"
                  style={{ borderRadius: `${value}rem`, color: settings.primary_color }}
                />
                <span className="text-xs font-medium">{label}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Live preview strip */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Live Preview</CardTitle>
          <CardDescription>How your brand looks with the current settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
            <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
              {settings.logo_url ? (
                <img src={settings.logo_url} alt="" className="h-8 w-8 object-contain" />
              ) : (
                <Zap className="h-5 w-5 text-primary-foreground" />
              )}
            </div>
            <div>
              <p className="font-bold text-base">{settings.site_name || 'ServiceSeeker'}</p>
              {settings.tagline && (
                <p className="text-xs text-muted-foreground">{settings.tagline}</p>
              )}
            </div>
          </div>
          <div className="flex gap-3 flex-wrap">
            <Button size="sm">Primary Button</Button>
            <Button size="sm" variant="outline">Outline Button</Button>
            <Button size="sm" variant="secondary">Secondary</Button>
          </div>
          <div className="flex gap-2 flex-wrap">
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-primary text-primary-foreground">
              Badge
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground">
              Secondary
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Save */}
      <div className="flex gap-3 pb-8">
        <Button onClick={save} disabled={saving} size="lg">
          {saving ? 'Saving…' : 'Save All Changes'}
        </Button>
        <Button variant="outline" size="lg" onClick={reset}>
          Reset to Defaults
        </Button>
      </div>
    </div>
  )
}
