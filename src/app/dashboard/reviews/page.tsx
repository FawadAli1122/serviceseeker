import { redirect } from 'next/navigation'
import { Star } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/utils'

export const metadata = { title: 'My Reviews' }

export default async function ReviewsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: provider } = await supabase
    .from('service_providers')
    .select('id, avg_rating, total_reviews')
    .eq('user_id', user.id)
    .single()

  if (!provider) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Reviews</h1>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 gap-2">
            <Star className="h-8 w-8 text-muted-foreground" />
            <p className="text-muted-foreground text-center">
              Create a provider profile to start receiving reviews.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { data: reviews } = await supabase
    .from('reviews')
    .select('*, profiles(full_name, email, avatar_url)')
    .eq('provider_id', provider.id)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reviews</h1>
        <p className="text-muted-foreground mt-1">Feedback from your customers</p>
      </div>

      {/* Summary */}
      <div className="flex items-center gap-6 p-5 border rounded-lg bg-card">
        <div className="text-center">
          <p className="text-4xl font-bold">{provider.avg_rating.toFixed(1)}</p>
          <div className="flex justify-center mt-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`h-4 w-4 ${s <= Math.round(provider.avg_rating) ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`}
              />
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-1">{provider.total_reviews} reviews</p>
        </div>
        <div className="flex-1 space-y-1">
          {[5, 4, 3, 2, 1].map((rating) => {
            const count = reviews?.filter((r: any) => r.rating === rating && r.is_visible).length || 0
            const pct = provider.total_reviews ? Math.round((count / provider.total_reviews) * 100) : 0
            return (
              <div key={rating} className="flex items-center gap-2">
                <span className="text-xs w-3">{rating}</span>
                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                <div className="flex-1 bg-muted rounded-full h-1.5 overflow-hidden">
                  <div className="bg-yellow-400 h-full rounded-full" style={{ width: `${pct}%` }} />
                </div>
                <span className="text-xs text-muted-foreground w-8 text-right">{pct}%</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Review list */}
      {(!reviews || reviews.length === 0) ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 gap-2">
            <Star className="h-8 w-8 text-muted-foreground" />
            <p className="text-muted-foreground">No reviews yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {reviews.map((review: any) => (
            <Card key={review.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary">
                      {(review.profiles?.full_name || review.profiles?.email || '?').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{review.profiles?.full_name || 'Anonymous'}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(review.created_at)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-4 w-4 ${s <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`}
                        />
                      ))}
                    </div>
                    <Badge
                      variant={review.is_visible ? 'success' : review.status === 'pending' ? 'warning' : 'secondary'}
                      className="text-xs capitalize"
                    >
                      {review.is_visible ? 'Visible' : review.status}
                    </Badge>
                  </div>
                </div>
                {review.comment && (
                  <p className="mt-3 text-sm text-muted-foreground">{review.comment}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
