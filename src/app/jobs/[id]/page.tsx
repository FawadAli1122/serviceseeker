import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, MapPin, DollarSign, Clock, User } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { NavbarWrapper } from '@/components/layout/NavbarWrapper'
import { Footer } from '@/components/layout/Footer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate, formatRelativeTime } from '@/lib/utils'
import type { Category } from '@/types/database'

export default async function JobDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  let profile = null
  if (user) {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    profile = data
  }

  const { data: job } = await supabase
    .from('job_listings')
    .select('*, categories(*), profiles(full_name, avatar_url)')
    .eq('id', params.id)
    .eq('status', 'active')
    .single()

  if (!job) notFound()

  const category = job.categories as unknown as Category
  const poster = job.profiles as unknown as { full_name: string; avatar_url: string }

  return (
    <>
      <NavbarWrapper />
      <main className="min-h-screen">
        <div className="container py-6 max-w-3xl">
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Jobs
          </Link>

          <div className="bg-card border rounded-xl overflow-hidden">
            <div className="h-2 bg-primary" />
            <div className="p-6">
              <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="info">
                      {category?.icon} {category?.name}
                    </Badge>
                    <Badge variant="success">Active</Badge>
                  </div>
                  <h1 className="text-2xl font-bold">{job.title}</h1>
                </div>
                <span className="text-sm text-muted-foreground flex items-center gap-1 shrink-0">
                  <Clock className="h-4 w-4" />
                  {formatRelativeTime(job.created_at)}
                </span>
              </div>

              <div className="flex flex-wrap gap-4 text-sm mb-6">
                <span className="flex items-center gap-1 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  {job.location}{job.area && `, ${job.area}`}
                </span>
                {job.budget && (
                  <span className="flex items-center gap-1 text-green-600 font-semibold">
                    <DollarSign className="h-4 w-4" />
                    {job.budget}
                  </span>
                )}
                {job.expires_at && (
                  <span className="text-muted-foreground">
                    Expires: {formatDate(job.expires_at)}
                  </span>
                )}
              </div>

              <div className="prose prose-sm max-w-none">
                <h2 className="text-lg font-semibold mb-2">Job Description</h2>
                <p className="text-muted-foreground whitespace-pre-line">{job.description}</p>
              </div>

              <div className="mt-6 pt-6 border-t flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                  <User className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium">{poster?.full_name || 'Anonymous'}</p>
                  <p className="text-xs text-muted-foreground">Posted {formatDate(job.created_at)}</p>
                </div>
              </div>

              {user && user.id !== job.user_id && (
                <div className="mt-6">
                  <Button asChild>
                    <Link href={`/dashboard/messages?with=${job.user_id}`}>
                      Contact the Poster
                    </Link>
                  </Button>
                </div>
              )}

              {!user && (
                <div className="mt-6 p-4 bg-muted/50 rounded-lg text-center">
                  <p className="text-sm text-muted-foreground mb-2">
                    Sign in to contact the job poster
                  </p>
                  <Button size="sm" asChild>
                    <Link href="/auth/login">Sign In</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
