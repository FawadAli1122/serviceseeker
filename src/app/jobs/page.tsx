import Link from 'next/link'
import { MapPin, DollarSign, Clock } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { NavbarWrapper } from '@/components/layout/NavbarWrapper'
import { Footer } from '@/components/layout/Footer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatRelativeTime } from '@/lib/utils'
import type { Category } from '@/types/database'

export const metadata = { title: 'Browse Job Listings' }

export default async function JobsPage({
  searchParams,
}: {
  searchParams: { category?: string; q?: string; page?: string }
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  let profile = null
  if (user) {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    profile = data
  }

  const page = parseInt(searchParams.page || '1') - 1
  const PAGE_SIZE = 12
  const from = page * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  let query = supabase
    .from('job_listings')
    .select('*, categories(name, icon, slug), profiles(full_name)', { count: 'exact' })
    .eq('status', 'active')

  if (searchParams.category) {
    const { data: cat } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', searchParams.category)
      .single()
    if (cat) query = query.eq('category_id', cat.id)
  }

  if (searchParams.q) {
    query = query.or(`title.ilike.%${searchParams.q}%,description.ilike.%${searchParams.q}%`)
  }

  const { data: jobs, count } = await query
    .order('created_at', { ascending: false })
    .range(from, to)

  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('name')

  const totalPages = Math.ceil((count || 0) / PAGE_SIZE)

  return (
    <>
      <NavbarWrapper />
      <main className="min-h-screen">
        <div className="bg-muted/30 py-8">
          <div className="container flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold">Job Listings</h1>
              <p className="text-muted-foreground mt-1">Find work opportunities in your field</p>
            </div>
            {user && (
              <Button asChild>
                <Link href="/dashboard/listings/new">Post a Job</Link>
              </Button>
            )}
          </div>
        </div>

        <div className="container py-6">
          {/* Filter bar */}
          <div className="flex flex-wrap gap-3 mb-6">
            <form method="get" className="flex gap-2 flex-1 min-w-[200px]">
              {searchParams.category && (
                <input type="hidden" name="category" value={searchParams.category} />
              )}
              <input
                name="q"
                defaultValue={searchParams.q}
                placeholder="Search jobs..."
                className="h-10 flex-1 px-3 rounded-md border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <button
                type="submit"
                className="h-10 px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90"
              >
                Search
              </button>
            </form>
          </div>

          {/* Category pills */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
            <Link
              href="/jobs"
              className={`shrink-0 px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                !searchParams.category
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background hover:bg-muted border-border'
              }`}
            >
              All Jobs
            </Link>
            {(categories || []).map((cat) => (
              <Link
                key={cat.id}
                href={`/jobs?category=${cat.slug}`}
                className={`shrink-0 px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                  searchParams.category === cat.slug
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background hover:bg-muted border-border'
                }`}
              >
                {cat.icon} {cat.name}
              </Link>
            ))}
          </div>

          <p className="text-sm text-muted-foreground mb-4">{count} job{count !== 1 ? 's' : ''} found</p>

          {jobs && jobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {jobs.map((job) => {
                const cat = job.categories as unknown as Category
                const poster = job.profiles as unknown as { full_name: string }
                return (
                  <Link
                    key={job.id}
                    href={`/jobs/${job.id}`}
                    className="group bg-card border rounded-xl p-5 hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{cat?.icon}</span>
                        <Badge variant="info" className="text-xs">{cat?.name}</Badge>
                      </div>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatRelativeTime(job.created_at)}
                      </span>
                    </div>
                    <h3 className="font-semibold group-hover:text-primary transition-colors line-clamp-1">
                      {job.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{job.description}</p>
                    <div className="mt-3 flex items-center flex-wrap gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {job.location}
                        {job.area && `, ${job.area}`}
                      </span>
                      {job.budget && (
                        <span className="flex items-center gap-1 text-green-600 font-medium">
                          <DollarSign className="h-3 w-3" /> {job.budget}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      Posted by {poster?.full_name || 'Anonymous'}
                    </p>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-4xl mb-3">📋</p>
              <h3 className="font-semibold text-lg mb-1">No jobs found</h3>
              <p className="text-muted-foreground text-sm">Try adjusting your filters</p>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={`/jobs?${new URLSearchParams({ ...searchParams, page: String(p) })}`}
                  className={`w-9 h-9 flex items-center justify-center rounded-md border text-sm font-medium ${
                    p === page + 1
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background hover:bg-muted'
                  }`}
                >
                  {p}
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
