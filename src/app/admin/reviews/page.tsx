import { createClient } from '@/lib/supabase/server'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Star } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import ReviewActions from './ReviewActions'

export const metadata = { title: 'Admin – Reviews' }

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: { status?: string }
}) {
  const supabase = await createClient()
  const status = searchParams.status || 'pending'

  let query = supabase
    .from('reviews')
    .select('*, profiles(full_name, email), service_providers(business_name)')
    .order('created_at', { ascending: false })

  if (status !== 'all') {
    query = query.eq('status', status)
  }

  const { data: reviews } = await query
  const tabs = ['pending', 'approved', 'rejected', 'all']

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Review Moderation</h1>
        <p className="text-muted-foreground mt-1">Approve or reject customer reviews</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {tabs.map((t) => (
          <a
            key={t}
            href={`/admin/reviews?status=${t}`}
            className={`px-3 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${
              status === t ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'
            }`}
          >
            {t}
          </a>
        ))}
      </div>

      {(!reviews || reviews.length === 0) ? (
        <Card>
          <CardContent className="flex items-center justify-center py-16">
            <p className="text-muted-foreground">No {status === 'all' ? '' : status} reviews.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {reviews.map((r: any) => (
            <Card key={r.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium">
                        {r.profiles?.full_name || r.profiles?.email || 'Anonymous'}
                      </span>
                      <span className="text-xs text-muted-foreground">&rarr;</span>
                      <span className="text-sm font-medium">{r.service_providers?.business_name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${s <= r.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`}
                          />
                        ))}
                      </div>
                      <Badge
                        variant={r.status === 'approved' ? 'success' : r.status === 'pending' ? 'warning' : 'destructive'}
                        className="text-xs capitalize"
                      >
                        {r.status}
                      </Badge>
                      {r.is_visible && <Badge variant="secondary" className="text-xs">Visible</Badge>}
                    </div>
                    {r.comment && (
                      <p className="text-sm text-muted-foreground">{r.comment}</p>
                    )}
                    <p className="text-xs text-muted-foreground">{formatDate(r.created_at)}</p>
                  </div>
                  <ReviewActions id={r.id} currentStatus={r.status} isVisible={r.is_visible} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
