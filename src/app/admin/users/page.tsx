import { createClient } from '@/lib/supabase/server'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/utils'
import UserActions from './UserActions'

export const metadata = { title: 'Admin – Users' }

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: { role?: string; q?: string }
}) {
  const supabase = await createClient()
  const role = searchParams.role || 'all'
  const search = searchParams.q || ''

  let query = supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  if (role !== 'all') {
    query = query.eq('role', role)
  }
  if (search) {
    query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`)
  }

  const { data: users } = await query

  const roles = ['all', 'customer', 'provider', 'admin']

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">User Management</h1>
        <p className="text-muted-foreground mt-1">{users?.length || 0} users total</p>
      </div>

      <div className="flex gap-2 flex-wrap items-center">
        {roles.map((r) => (
          <a
            key={r}
            href={`/admin/users?role=${r}${search ? `&q=${search}` : ''}`}
            className={`px-3 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${
              role === r ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'
            }`}
          >
            {r}
          </a>
        ))}
        <form method="GET" action="/admin/users" className="ml-auto">
          <input type="hidden" name="role" value={role} />
          <div className="flex gap-2">
            <input
              name="q"
              defaultValue={search}
              placeholder="Search by name or email…"
              className="h-8 px-3 text-sm border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring w-52"
            />
            <button
              type="submit"
              className="h-8 px-3 text-sm bg-muted rounded-md hover:bg-muted/80 transition-colors"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {(!users || users.length === 0) ? (
        <Card>
          <CardContent className="flex items-center justify-center py-16">
            <p className="text-muted-foreground">No users found.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {users.map((u: any) => (
            <Card key={u.id}>
              <CardContent className="p-4 flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary shrink-0">
                    {(u.full_name || u.email || '?').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{u.full_name || 'No name'}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                    <p className="text-xs text-muted-foreground">Joined {formatDate(u.created_at)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={u.status === 'active' ? 'success' : 'destructive'} className="text-xs capitalize">
                    {u.status}
                  </Badge>
                  <Badge variant="secondary" className="text-xs capitalize">{u.role}</Badge>
                  <UserActions id={u.id} currentStatus={u.status} currentRole={u.role} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
