import { createClient } from './supabase/server'
import { cache } from 'react'

export type SiteSettings = {
  site_name: string
  tagline: string | null
  logo_url: string | null
  primary_color: string
  border_radius: string
}

const DEFAULT_SETTINGS: SiteSettings = {
  site_name: 'ServiceSeeker',
  tagline: 'Find trusted local professionals',
  logo_url: null,
  primary_color: '#3b82f6',
  border_radius: '0.5',
}

// cache() memoizes per-request (server components) — no Supabase round trip duplication
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('site_settings')
      .select('site_name, tagline, logo_url, primary_color, border_radius')
      .eq('id', 1)
      .single()

    return data ?? DEFAULT_SETTINGS
  } catch {
    return DEFAULT_SETTINGS
  }
})

/** Convert a hex color string to the `H S% L%` format used by Tailwind CSS variables */
export function hexToHsl(hex: string): string {
  const clean = hex.replace('#', '')
  const r = parseInt(clean.substring(0, 2), 16) / 255
  const g = parseInt(clean.substring(2, 4), 16) / 255
  const b = parseInt(clean.substring(4, 6), 16) / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  let s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6
        break
      case g:
        h = ((b - r) / d + 2) / 6
        break
      case b:
        h = ((r - g) / d + 4) / 6
        break
    }
  }

  return `${(h * 360).toFixed(1)} ${(s * 100).toFixed(1)}% ${(l * 100).toFixed(1)}%`
}

/** Determine if a hex color is light or dark, for auto-selecting foreground */
export function isLightColor(hex: string): boolean {
  const clean = hex.replace('#', '')
  const r = parseInt(clean.substring(0, 2), 16)
  const g = parseInt(clean.substring(2, 4), 16)
  const b = parseInt(clean.substring(4, 6), 16)
  // Perceived luminance formula
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.55
}

/** Build a <style> tag string that overrides Tailwind CSS variables with the saved settings */
export function buildCustomCss(settings: SiteSettings): string {
  const primaryHsl = hexToHsl(settings.primary_color)
  const fgHsl = isLightColor(settings.primary_color) ? '222.2 47.4% 11.2%' : '210 40% 98%'
  const radius = `${settings.border_radius}rem`

  return `
    :root {
      --primary: ${primaryHsl};
      --primary-foreground: ${fgHsl};
      --ring: ${primaryHsl};
      --radius: ${radius};
    }
  `.trim()
}
