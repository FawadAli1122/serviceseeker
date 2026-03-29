import { createClient } from '@/lib/supabase/server'
import { getSiteSettings } from '@/lib/site-settings'
import { Navbar } from './Navbar'

/** Server component: fetches auth + site settings, renders the client Navbar */
export async function NavbarWrapper() {
  const [supabase, settings] = await Promise.all([
    createClient(),
    getSiteSettings(),
  ])

  const { data: { user } } = await supabase.auth.getUser()
  let profile = null
  if (user) {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    profile = data
  }

  return (
    <Navbar
      user={profile}
      siteName={settings.site_name}
      logoUrl={settings.logo_url ?? undefined}
    />
  )
}
