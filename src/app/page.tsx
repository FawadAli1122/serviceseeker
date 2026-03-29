import Link from 'next/link'
import { Search, Star, Users, Briefcase, ArrowRight, CheckCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { NavbarWrapper } from '@/components/layout/NavbarWrapper'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { Category, ServiceProvider } from '@/types/database'

export default async function HomePage() {
  const supabase = await createClient()

  // Fetch categories, featured providers, and stats in parallel
  const [categoriesResult, providersResult, statsResult] = await Promise.all([
    supabase.from('categories').select('*').eq('is_active', true).order('name'),
    supabase
      .from('service_providers')
      .select('*, categories(name, icon, slug)')
      .eq('status', 'approved')
      .eq('is_featured', true)
      .order('avg_rating', { ascending: false })
      .limit(6),
    Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('service_providers').select('id', { count: 'exact', head: true }).eq('status', 'approved'),
      supabase.from('job_listings').select('id', { count: 'exact', head: true }).eq('status', 'active'),
    ]),
  ])

  const categories: Category[] = categoriesResult.data || []
  const featuredProviders = providersResult.data || []
  const [usersCount, providersCount, jobsCount] = statsResult
  const stats = {
    users: usersCount.count || 0,
    providers: providersCount.count || 0,
    jobs: jobsCount.count || 0,
  }

  return (
    <>
      <NavbarWrapper />
      <main>
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-primary/10 via-primary/5 to-background py-20 px-4">
          <div className="container max-w-4xl mx-auto text-center">
            <Badge variant="info" className="mb-4">
              {stats.providers}+ Verified Providers
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Find Trusted Local{' '}
              <span className="text-primary">Service Providers</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Connect with skilled professionals for any job. Browse verified providers, read reviews, and hire with confidence.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link href="/providers">
                  <Search className="mr-2 h-5 w-5" />
                  Find a Provider
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/auth/register">
                  List Your Services
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
              {['Free to browse', 'Verified providers', 'Secure messaging', 'Read real reviews'].map((item) => (
                <span key={item} className="flex items-center gap-1.5">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="py-12 border-b">
          <div className="container">
            <div className="grid grid-cols-3 gap-6 max-w-2xl mx-auto text-center">
              <div>
                <p className="text-3xl font-bold text-primary">{stats.users.toLocaleString()}+</p>
                <p className="text-sm text-muted-foreground mt-1">Registered Users</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-primary">{stats.providers.toLocaleString()}+</p>
                <p className="text-sm text-muted-foreground mt-1">Service Providers</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-primary">{stats.jobs.toLocaleString()}+</p>
                <p className="text-sm text-muted-foreground mt-1">Active Jobs</p>
              </div>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="py-16">
          <div className="container">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold mb-3">Browse by Category</h2>
              <p className="text-muted-foreground">Find professionals in your area of need</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/providers?category=${cat.slug}`}
                  className="flex flex-col items-center gap-2 p-4 rounded-xl border bg-card hover:border-primary hover:shadow-md transition-all group text-center"
                >
                  <span className="text-3xl">{cat.icon}</span>
                  <span className="text-sm font-medium group-hover:text-primary transition-colors">
                    {cat.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Providers */}
        {featuredProviders.length > 0 && (
          <section className="py-16 bg-muted/30">
            <div className="container">
              <div className="flex items-center justify-between mb-10">
                <div>
                  <h2 className="text-3xl font-bold mb-2">Featured Providers</h2>
                  <p className="text-muted-foreground">Top-rated professionals in your area</p>
                </div>
                <Button variant="outline" asChild>
                  <Link href="/providers">
                    View All <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredProviders.map((provider) => {
                  const cat = provider.categories as unknown as Category
                  return (
                    <Link
                      key={provider.id}
                      href={`/providers/${provider.id}`}
                      className="group block bg-card rounded-xl border hover:shadow-lg transition-all overflow-hidden"
                    >
                      <div className="h-2 bg-primary" />
                      <div className="p-5">
                        <div className="flex items-start gap-4">
                          {provider.image_url ? (
                            <img
                              src={provider.image_url}
                              alt={provider.business_name}
                              className="h-14 w-14 rounded-full object-cover border-2 border-border"
                            />
                          ) : (
                            <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center text-2xl border-2 border-border">
                              {cat?.icon || '🔧'}
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold truncate group-hover:text-primary transition-colors">
                              {provider.business_name}
                            </h3>
                            <p className="text-sm text-muted-foreground">{cat?.name}</p>
                            <div className="flex items-center gap-1 mt-1">
                              <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                              <span className="text-sm font-medium">{provider.avg_rating.toFixed(1)}</span>
                              <span className="text-xs text-muted-foreground">
                                ({provider.total_reviews} reviews)
                              </span>
                            </div>
                          </div>
                        </div>
                        <p className="mt-3 text-sm text-muted-foreground line-clamp-2">
                          {provider.description}
                        </p>
                        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                          <span>📍 {provider.location}</span>
                          {provider.area && <span>· {provider.area}</span>}
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          </section>
        )}

        {/* How it works */}
        <section className="py-16">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-3">How It Works</h2>
              <p className="text-muted-foreground">Get connected with the right professional in 3 simple steps</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  step: '1',
                  icon: <Search className="h-8 w-8 text-primary" />,
                  title: 'Search & Filter',
                  desc: 'Browse providers by category, location, and rating to find the perfect match.',
                },
                {
                  step: '2',
                  icon: <Users className="h-8 w-8 text-primary" />,
                  title: 'Review Profiles',
                  desc: 'Read verified reviews, check experience, and compare providers side by side.',
                },
                {
                  step: '3',
                  icon: <Briefcase className="h-8 w-8 text-primary" />,
                  title: 'Hire & Review',
                  desc: 'Contact directly, hire with confidence, and leave a review to help others.',
                },
              ].map(({ step, icon, title, desc }) => (
                <div key={step} className="text-center">
                  <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
                    {icon}
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">
                      {step}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{title}</h3>
                  <p className="text-muted-foreground text-sm">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 bg-primary text-primary-foreground">
          <div className="container text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
            <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto">
              Join thousands of users and service providers on ServiceSeeker. It&apos;s free to sign up.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary" asChild>
                <Link href="/auth/register">Create Free Account</Link>
              </Button>
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10" asChild>
                <Link href="/providers">Browse Providers</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
