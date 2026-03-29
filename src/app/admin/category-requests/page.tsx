import { createClient } from '@/lib/supabase/server'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/utils'
import CategoryRequestActions from './CategoryRequestActions'

export const metadata = { title: 'Admin – Category Requests' }

export default async function AdminCategoryRequestsPage({
  searchParams,
}: {
  searchParams: { status?: string }
}) {
  const supabase = await createClient()
  const status = searchParams.status || 'pending'

  let query = supabase
    .from('category_requests')
    .select('*, profiles(full_name, email)')
    .order('created_at', { ascending: false })

  if (status !== 'all') {
    query = query.eq('status', status)
  }

  const { data: requests } = await query
  const tabs = ['pending', 'approved', 'rejected', 'all']

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Category Requests</h1>
        <p className="text-muted-foreground mt-1">Review user-submitted category suggestions</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {tabs.map((t) => (
          <a
            key={t}
            href={`/admin/category-requests?status=${t}`}
            className={`px-3 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${
              status === t ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'
            }`}
          >
            {t}
          </a>
        ))}
      </div>

      {(!requests || requests.length === 0) ? (
        <Card>
          <CardContent className="flex items-center justify-center py-16">
            <p className="text-muted-foreground">No {status === 'all' ? '' : status} requests.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {requests.map((req: any) => (
            <Card key={req.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      {req.icon && <span className="text-xl">{req.icon}</span>}
                      <h3 className="font-semibold">{req.name}</h3>
                      <Badge
                        variant={
                          req.status === 'approved' ? 'success' : req.status === 'pending' ? 'warning' : 'destructive'
                        }
                        className="capitalize text-xs"
                      >
                        {req.status}
                      </Badge>
                    </div>
                    {req.description && (
                      <p className="text-sm text-muted-foreground">{req.description}</p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      By {req.profiles?.full_name || req.profiles?.email} &middot; {formatDate(req.created_at)}
                    </p>
                    {req.admin_note && (
                      <p className="text-xs text-muted-foreground italic">Admin note: {req.admin_note}</p>
                    )}
                  </div>
                  <CategoryRequestActions id={req.id} currentStatus={req.status} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
