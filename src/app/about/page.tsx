import Link from 'next/link'
import { Zap, Shield, Users, Star, Search, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export const metadata = {
  title: 'About ServiceSeeker',
  description: 'Learn about ServiceSeeker — the platform connecting customers with skilled service providers.',
}

const values = [
  {
    icon: Shield,
    title: 'Trust & Safety',
    description:
      'Every provider goes through a manual review process before being approved. We verify business information and monitor reviews to keep the platform safe.',
  },
  {
    icon: Users,
    title: 'Community First',
    description:
      'ServiceSeeker was built to strengthen local economies by connecting skilled professionals with the customers who need them most.',
  },
  {
    icon: Star,
    title: 'Quality Service',
    description:
      'Our review system ensures providers maintain high standards. Real reviews from verified customers help you make informed decisions.',
  },
  {
    icon: Search,
    title: 'Easy Discovery',
    description:
      'Advanced search and filter tools make it simple to find exactly the right provider by category, location, rating, and more.',
  },
  {
    icon: MessageSquare,
    title: 'Direct Communication',
    description:
      'Contact providers directly through our platform. No middlemen, no hidden fees — just straightforward, transparent service booking.',
  },
  {
    icon: Zap,
    title: 'Fast & Reliable',
    description:
      'Built on modern infrastructure, ServiceSeeker delivers a fast, responsive experience on any device, anywhere.',
  },
]

const team = [
  { name: 'Alex Rivera', role: 'Founder & CEO', initials: 'AR' },
  { name: 'Jordan Lee', role: 'Head of Product', initials: 'JL' },
  { name: 'Sam Chen', role: 'Lead Engineer', initials: 'SC' },
  { name: 'Morgan Davis', role: 'Head of Operations', initials: 'MD' },
]

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-b from-primary/5 to-background py-20 px-4">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <div className="flex items-center justify-center gap-2 text-primary">
            <Zap className="h-8 w-8" />
            <span className="text-2xl font-bold">ServiceSeeker</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
            Connecting People with{' '}
            <span className="text-primary">Skilled Professionals</span>
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            ServiceSeeker is a marketplace platform that makes it easy to find trusted, local service
            providers — from plumbers and electricians to tutors and personal trainers. We believe everyone
            deserves access to quality services and every skilled professional deserves to be discovered.
          </p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Button asChild size="lg">
              <Link href="/providers">Find a Provider</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/auth/register">Join as Provider</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-muted/30">
        <div className="max-w-4xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { value: '10,000+', label: 'Registered Users' },
              { value: '2,500+', label: 'Service Providers' },
              { value: '50+', label: 'Service Categories' },
              { value: '4.8★', label: 'Average Rating' },
            ].map(({ value, label }) => (
              <div key={label}>
                <p className="text-3xl font-bold text-primary">{value}</p>
                <p className="text-sm text-muted-foreground mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-6">Our Mission</h2>
          <p className="text-muted-foreground text-center leading-relaxed text-lg">
            We started ServiceSeeker because finding reliable local services was unnecessarily hard. Too many
            platforms are cluttered with ads and fake reviews. We built something different — a clean,
            transparent marketplace where trust is earned, not bought. Our mission is to make quality service
            accessible to everyone and help skilled professionals grow their business.
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 px-4 bg-muted/20">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-2">What We Stand For</h2>
          <p className="text-muted-foreground text-center mb-10">
            The principles that guide everything we build
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {values.map(({ icon: Icon, title, description }) => (
              <Card key={title} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6 space-y-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-10">How ServiceSeeker Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Search & Discover',
                desc: 'Browse providers by category, location, and rating. Read verified reviews to make confident decisions.',
              },
              {
                step: '02',
                title: 'Connect Directly',
                desc: 'Contact providers through their profile, send an inquiry, or message them directly — no booking fees.',
              },
              {
                step: '03',
                title: 'Get It Done',
                desc: 'Hire the provider that fits your needs. Leave a review to help the community after the job is complete.',
              },
            ].map(({ step, title, desc }) => (
              <div key={step} className="text-center space-y-3">
                <div className="h-14 w-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg font-bold mx-auto">
                  {step}
                </div>
                <h3 className="font-semibold text-lg">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-16 px-4 bg-muted/20">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-2">Meet the Team</h2>
          <p className="text-muted-foreground text-center mb-10">
            Passionate people building something they believe in
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {team.map(({ name, role, initials }) => (
              <div key={name} className="text-center space-y-2">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-xl font-bold text-primary mx-auto">
                  {initials}
                </div>
                <p className="font-medium text-sm">{name}</p>
                <p className="text-xs text-muted-foreground">{role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 text-center">
        <div className="max-w-xl mx-auto space-y-5">
          <h2 className="text-3xl font-bold">Ready to Get Started?</h2>
          <p className="text-muted-foreground">
            Join thousands of users already finding great services and growing their businesses on ServiceSeeker.
          </p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Button asChild size="lg">
              <Link href="/auth/register">Create Free Account</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/providers">Browse Providers</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
