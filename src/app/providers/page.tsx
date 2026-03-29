import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { NavbarWrapper } from '@/components/layout/NavbarWrapper'
import { Footer } from '@/components/layout/Footer'
import { ProvidersContent } from '@/components/providers/ProvidersContent'

export const metadata = { title: 'Find Service Providers' }

export default async function ProvidersPage({
  searchParams,
}: {
  searchParams: { category?: string; location?: string; q?: string; sort?: string; page?: string }
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  let profile = null
  if (user) {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    profile = data
  }

  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('name')

  return (
    <>
      <NavbarWrapper />
      <main className="min-h-screen">
        <div className="bg-muted/30 py-8">
          <div className="container">
            <h1 className="text-3xl font-bold">Find Service Providers</h1>
            <p className="text-muted-foreground mt-1">Browse and connect with verified local professionals</p>
          </div>
        </div>
        <Suspense fallback={<div className="container py-8 text-center text-muted-foreground">Loading providers...</div>}>
          <ProvidersContent
            searchParams={searchParams}
            categories={categories || []}
          />
        </Suspense>
      </main>
      <Footer />
    </>
  )
}
