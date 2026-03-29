import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, User, Briefcase, MessageSquare, Star, Lightbulb, LogOut, Zap } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
  { href: '/dashboard/profile', icon: User, label: 'My Profile' },
  { href: '/dashboard/listings', icon: Briefcase, label: 'My Listings' },
  { href: '/dashboard/messages', icon: MessageSquare, label: 'Messages' },
  { href: '/dashboard/reviews', icon: Star, label: 'Reviews' },
  { href: '/dashboard/suggest-category', icon: Lightbulb, label: 'Suggest Category' },
]

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="hidden md:flex w-60 flex-col border-r bg-card sticky top-0 h-screen">
        <div className="p-4 border-b">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg text-primary">
            <Zap className="h-5 w-5" />
            ServiceSeeker
          </Link>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t">
          <div className="px-3 py-2 mb-2">
            <p className="text-sm font-medium truncate">{profile?.full_name || user.email}</p>
            <p className="text-xs text-muted-foreground capitalize">{profile?.role}</p>
          </div>
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="flex items-center gap-2 w-full px-3 py-2 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </form>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col">
        <main className="flex-1 p-4 md:p-6">{children}</main>
        {/* Mobile bottom nav */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 bg-card border-t flex justify-around py-2 z-40">
          {navItems.slice(0, 5).map(({ href, icon: Icon, label }) => (
            <Link key={href} href={href} className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-primary px-2">
              <Icon className="h-5 w-5" />
              <span className="text-[10px]">{label.split(' ')[0]}</span>
            </Link>
          ))}
        </nav>
      </div>
    </div>
  )
}
