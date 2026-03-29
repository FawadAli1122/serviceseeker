import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, Briefcase, Star, Lightbulb, Tag, Clock } from 'lucide-react'
import Link from 'next/link'

export const metadata = { title: 'Admin Overview' }

export default async function AdminPage() {
  const supabase = await createClient()

  const [
    { count: totalUsers },
    { count: totalProviders },
    { count: pendingProviders },
    { count: totalListings },
    { count: pendingReviews },
    { count: pendingRequests },
  ] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('service_providers').select('id', { count: 'exact', head: true }),
    supabase.from('service_providers').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('job_listings').select('id', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('reviews').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('category_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
  ])

  const stats = [
    { label: 'Total Users', value: totalUsers || 0, icon: Users, href: '/admin/users', color: 'text-blue-500' },
    { label: 'Total Providers', value: totalProviders || 0, icon: Briefcase, href: '/admin/providers', color: 'text-green-500' },
    { label: 'Active Listings', value: totalListings || 0, icon: Tag, href: '/admin/providers', color: 'text-purple-500' },
    { label: 'Pending Providers', value: pendingProviders || 0, icon: Clock, href: '/admin/providers', color: 'text-orange-500' },
    { label: 'Pending Reviews', value: pendingReviews || 0, icon: Star, href: '/admin/reviews', color: 'text-yellow-500' },
    { label: 'Category Requests', value: pendingRequests || 0, icon: Lightbulb, href: '/admin/category-requests', color: 'text-pink-500' },
  ]

  // Recent activity
  const { data: recentProviders } = await supabase
    .from('service_providers')
    .select('id, business_name, status, created_at')
    .order('created_at', { ascending: false })
    .limit(5)

  const { data: recentUsers } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, created_at')
    .order('created_at', { ascending: false })
    .limit(5)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Overview</h1>
        <p className="text-muted-foreground mt-1">Platform statistics and recent activity</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon, href, color }) => (
          <Link key={label} href={href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
                  <Icon className={`h-4 w-4 ${color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{value}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Provider Registrations</CardTitle>
          </CardHeader>
          <CardContent>
            {recentProviders && recentProviders.length > 0 ? (
              <div className="space-y-3">
                {recentProviders.map((p: any) => (
                  <div key={p.id} className="flex items-center justify-between">
                    <span className="text-sm font-medium">{p.business_name}</span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                        p.status === 'approved'
                          ? 'bg-green-100 text-green-700'
                          : p.status === 'pending'
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No providers yet.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent User Sign-ups</CardTitle>
          </CardHeader>
          <CardContent>
            {recentUsers && recentUsers.length > 0 ? (
              <div className="space-y-3">
                {recentUsers.map((u: any) => (
                  <div key={u.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{u.full_name || 'No name'}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </div>
                    <span className="text-xs text-muted-foreground capitalize">{u.role}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No users yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
