import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Plus, Pencil, Trash2, MapPin, Tag } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { formatDate } from '@/lib/utils'

export const metadata = { title: 'My Listings' }

export default async function ListingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: listings } = await supabase
    .from('job_listings')
    .select('*, categories(name, icon)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Listings</h1>
          <p className="text-muted-foreground mt-1">Manage your job postings</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/listings/new">
            <Plus className="mr-2 h-4 w-4" />
            Post Job
          </Link>
        </Button>
      </div>

      {(!listings || listings.length === 0) ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 gap-3">
            <p className="text-muted-foreground text-center">You haven&apos;t posted any jobs yet.</p>
            <Button asChild size="sm">
              <Link href="/dashboard/listings/new">Post your first job</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {listings.map((listing: any) => (
            <Card key={listing.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold">{listing.title}</h3>
                      <Badge
                        variant={
                          listing.status === 'active'
                            ? 'success'
                            : listing.status === 'closed'
                            ? 'destructive'
                            : 'secondary'
                        }
                        className="capitalize text-xs"
                      >
                        {listing.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{listing.description}</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                      {listing.categories && (
                        <span className="flex items-center gap-1">
                          <Tag className="h-3 w-3" />
                          {listing.categories.icon} {listing.categories.name}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {listing.location}{listing.area ? `, ${listing.area}` : ''}
                      </span>
                      {listing.budget && <span>Budget: {listing.budget}</span>}
                      <span>Posted {formatDate(listing.created_at)}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/dashboard/listings/${listing.id}/edit`}>
                        <Pencil className="h-4 w-4" />
                        <span className="sr-only">Edit</span>
                      </Link>
                    </Button>
                    <DeleteListingButton id={listing.id} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

function DeleteListingButton({ id }: { id: string }) {
  return (
    <form
      action={async () => {
        'use server'
        const { createClient } = await import('@/lib/supabase/server')
        const supabase = await createClient()
        await supabase.from('job_listings').delete().eq('id', id)
      }}
    >
      <Button variant="outline" size="sm" type="submit" className="text-destructive hover:text-destructive">
        <Trash2 className="h-4 w-4" />
        <span className="sr-only">Delete</span>
      </Button>
    </form>
  )
}
