import Link from 'next/link'
import { User, Briefcase, Star, MessageSquare, ArrowRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export const metadata = { title: 'Dashboard' }

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  const { data: provider } = await supabase
    .from('service_providers')
    .select('id, status, total_reviews, avg_rating')
    .eq('user_id', user.id)
    .single()

  const [listingsResult, messagesResult, reviewsResult] = await Promise.all([
    supabase.from('job_listings').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
    supabase
      .from('messages')
      .select('id', { count: 'exact', head: true })
      .eq('is_read', false)
      .neq('sender_id', user.id),
    provider
      ? supabase
          .from('reviews')
          .select('id', { count: 'exact', head: true })
          .eq('provider_id', provider.id)
          .eq('is_visible', true)
      : Promise.resolve({ count: 0 }),
  ])

  const stats = [
    { label: 'My Listings', value: listingsResult.count || 0, icon: Briefcase, href: '/dashboard/listings' },
    { label: 'Unread Messages', value: messagesResult.count || 0, icon: MessageSquare, href: '/dashboard/messages' },
    { label: 'Total Reviews', value: reviewsResult.count || 0, icon: Star, href: '/dashboard/reviews' },
    {
      label: 'Avg Rating',
      value: provider ? provider.avg_rating.toFixed(1) : '—',
      icon: Star,
      href: '/dashboard/reviews',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Welcome back, {profile?.full_name?.split(' ')[0] || 'there'}!</h1>
        <p className="text-muted-foreground mt-1">Here&apos;s an overview of your account</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, href }) => (
          <Link key={label} href={href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{value}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Provider profile status */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Service Provider Profile</CardTitle>
        </CardHeader>
        <CardContent>
          {provider ? (
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Profile Status</p>
                <Badge
                  variant={
                    provider.status === 'approved'
                      ? 'success'
                      : provider.status === 'pending'
                      ? 'warning'
                      : 'destructive'
                  }
                  className="capitalize"
                >
                  {provider.status}
                </Badge>
                {provider.status === 'pending' && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Your profile is under review. This usually takes 1-2 business days.
                  </p>
                )}
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/dashboard/profile">
                  Edit Profile <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <p className="text-sm font-medium">No provider profile yet</p>
                <p className="text-sm text-muted-foreground">
                  Create a profile to start offering your services.
                </p>
              </div>
              <Button size="sm" asChild>
                <Link href="/dashboard/profile">
                  <User className="mr-2 h-4 w-4" />
                  Create Profile
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="p-5">
          <h3 className="font-medium mb-1">Post a Job</h3>
          <p className="text-sm text-muted-foreground mb-3">
            Looking for a service? Post a job and let providers come to you.
          </p>
          <Button size="sm" asChild>
            <Link href="/dashboard/listings/new">Post Job</Link>
          </Button>
        </Card>
        <Card className="p-5">
          <h3 className="font-medium mb-1">Browse Providers</h3>
          <p className="text-sm text-muted-foreground mb-3">
            Find skilled professionals for any task in your area.
          </p>
          <Button size="sm" variant="outline" asChild>
            <Link href="/providers">Browse Now</Link>
          </Button>
        </Card>
      </div>
    </div>
  )
}
