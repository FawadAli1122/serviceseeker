import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Star, Phone, Globe, MapPin, MessageSquare, ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { NavbarWrapper } from '@/components/layout/NavbarWrapper'
import { Footer } from '@/components/layout/Footer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { InquiryForm } from '@/components/providers/InquiryForm'
import { ReviewForm } from '@/components/reviews/ReviewForm'
import { formatDate } from '@/lib/utils'
import type { Category } from '@/types/database'

export default async function ProviderDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  let profile = null
  if (user) {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    profile = data
  }

  const { data: provider } = await supabase
    .from('service_providers')
    .select('*, categories(*)')
    .eq('id', params.id)
    .eq('status', 'approved')
    .single()

  if (!provider) notFound()

  const { data: reviews } = await supabase
    .from('reviews')
    .select('*, profiles(full_name, avatar_url)')
    .eq('provider_id', provider.id)
    .eq('is_visible', true)
    .order('created_at', { ascending: false })
    .limit(10)

  const category = provider.categories as unknown as Category

  const hasReviewed = user
    ? reviews?.some((r) => r.user_id === user.id)
    : false

  return (
    <>
      <NavbarWrapper />
      <main className="min-h-screen">
        <div className="container py-6">
          <Link href="/providers" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="h-4 w-4" /> Back to Providers
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Profile Card */}
              <div className="bg-card border rounded-xl overflow-hidden">
                <div className="h-3 bg-primary" />
                <div className="p-6">
                  <div className="flex items-start gap-5">
                    {provider.image_url ? (
                      <img
                        src={provider.image_url}
                        alt={provider.business_name}
                        className="h-20 w-20 rounded-full object-cover border-2 border-border"
                      />
                    ) : (
                      <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center text-4xl border-2 border-border">
                        {category?.icon || '🔧'}
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="flex items-start justify-between flex-wrap gap-2">
                        <div>
                          <h1 className="text-2xl font-bold">{provider.business_name}</h1>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <Badge variant="info">{category?.name}</Badge>
                            <Badge variant="secondary">{provider.provider_type === 'business' ? 'Business' : 'Individual'}</Badge>
                            {provider.is_featured && <Badge variant="success">Featured</Badge>}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 mt-3 text-sm flex-wrap">
                        {provider.total_reviews > 0 && (
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="font-semibold">{provider.avg_rating.toFixed(1)}</span>
                            <span className="text-muted-foreground">({provider.total_reviews} reviews)</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          {provider.location}{provider.area && `, ${provider.area}`}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5">
                    <h2 className="font-semibold mb-2">About</h2>
                    <p className="text-muted-foreground whitespace-pre-line">{provider.description}</p>
                  </div>

                  {/* Contact info */}
                  <div className="mt-5 pt-5 border-t grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {provider.contact_phone && (
                      <a
                        href={`tel:${provider.contact_phone}`}
                        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                      >
                        <Phone className="h-4 w-4" /> {provider.contact_phone}
                      </a>
                    )}
                    {provider.whatsapp && (
                      <a
                        href={`https://wa.me/${provider.whatsapp.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-green-600 hover:text-green-700"
                      >
                        <MessageSquare className="h-4 w-4" /> WhatsApp
                      </a>
                    )}
                    {provider.website && (
                      <a
                        href={provider.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-primary hover:underline"
                      >
                        <Globe className="h-4 w-4" /> Website
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Reviews */}
              <div className="bg-card border rounded-xl p-6">
                <h2 className="text-xl font-bold mb-4">Reviews ({reviews?.length || 0})</h2>

                {user && !hasReviewed && user.id !== provider.user_id && (
                  <ReviewForm providerId={provider.id} />
                )}

                {reviews && reviews.length > 0 ? (
                  <div className="space-y-4 mt-4">
                    {reviews.map((review) => {
                      const reviewer = review.profiles as unknown as { full_name: string; avatar_url: string }
                      return (
                        <div key={review.id} className="border-b last:border-0 pb-4 last:pb-0">
                          <div className="flex items-start gap-3">
                            <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center text-sm font-medium">
                              {reviewer?.full_name?.[0] || 'U'}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-sm">{reviewer?.full_name || 'Anonymous'}</span>
                                <div className="flex">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <Star
                                      key={i}
                                      className={`h-3.5 w-3.5 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted'}`}
                                    />
                                  ))}
                                </div>
                              </div>
                              {review.comment && (
                                <p className="text-sm text-muted-foreground mt-1">{review.comment}</p>
                              )}
                              <p className="text-xs text-muted-foreground mt-1">{formatDate(review.created_at)}</p>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm text-center py-6">
                    No reviews yet. Be the first to review!
                  </p>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              {/* Contact form */}
              <div className="bg-card border rounded-xl p-5">
                <h3 className="font-semibold mb-4">Send Inquiry</h3>
                <InquiryForm providerId={provider.id} userProfile={profile} />
              </div>

              {/* Quick info */}
              <div className="bg-card border rounded-xl p-5">
                <h3 className="font-semibold mb-3">Quick Info</h3>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Type</dt>
                    <dd className="font-medium capitalize">{provider.provider_type}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Location</dt>
                    <dd className="font-medium">{provider.location}</dd>
                  </div>
                  {provider.area && (
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Area</dt>
                      <dd className="font-medium">{provider.area}</dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Member since</dt>
                    <dd className="font-medium">{formatDate(provider.created_at)}</dd>
                  </div>
                </dl>
              </div>

              {user && (
                <Button className="w-full" asChild>
                  <Link href={`/dashboard/messages?with=${provider.user_id}`}>
                    <MessageSquare className="mr-2 h-4 w-4" />
                    Send Message
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
