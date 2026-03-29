import { createClient } from '@/lib/supabase/server'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { MapPin, Star } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import ProviderActions from './ProviderActions'

export const metadata = { title: 'Admin – Providers' }

export default async function AdminProvidersPage({
  searchParams,
}: {
  searchParams: { status?: string }
}) {
  const supabase = await createClient()
  const status = searchParams.status || 'pending'

  let query = supabase
    .from('service_providers')
    .select('*, profiles(full_name, email), categories(name, icon)')
    .order('created_at', { ascending: false })

  if (status !== 'all') {
    query = query.eq('status', status)
  }

  const { data: providers } = await query

  const tabs = ['pending', 'approved', 'rejected', 'suspended', 'all']

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Provider Management</h1>
        <p className="text-muted-foreground mt-1">Review and approve service provider applications</p>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {tabs.map((t) => (
          <a
            key={t}
            href={`/admin/providers?status=${t}`}
            className={`px-3 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${
              status === t
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:text-foreground'
            }`}
          >
            {t}
          </a>
        ))}
      </div>

      {(!providers || providers.length === 0) ? (
        <Card>
          <CardContent className="flex items-center justify-center py-16">
            <p className="text-muted-foreground">No {status === 'all' ? '' : status} providers found.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {providers.map((p: any) => (
            <Card key={p.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold">{p.business_name}</h3>
                      <Badge
                        variant={
                          p.status === 'approved' ? 'success' : p.status === 'pending' ? 'warning' : 'destructive'
                        }
                        className="capitalize text-xs"
                      >
                        {p.status}
                      </Badge>
                      {p.is_featured && <Badge variant="secondary" className="text-xs">Featured</Badge>}
                    </div>

                    <p className="text-xs text-muted-foreground">
                      {(p.profiles as any)?.full_name || 'N/A'} &middot; {(p.profiles as any)?.email}
                    </p>

                    <p className="text-sm text-muted-foreground line-clamp-2">{p.description}</p>

                    <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                      <span>
                        {(p.categories as any)?.icon} {(p.categories as any)?.name}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {p.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        {p.avg_rating.toFixed(1)} ({p.total_reviews})
                      </span>
                      <span>Joined {formatDate(p.created_at)}</span>
                    </div>
                  </div>
                  <ProviderActions id={p.id} currentStatus={p.status} isFeatured={p.is_featured} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
