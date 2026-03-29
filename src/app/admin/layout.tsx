import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, Tag, Users, Briefcase, Star, Lightbulb, Zap, LogOut, ShieldCheck, Settings } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'

const navItems = [
  { href: '/admin', icon: LayoutDashboard, label: 'Overview' },
  { href: '/admin/categories', icon: Tag, label: 'Categories' },
  { href: '/admin/providers', icon: Briefcase, label: 'Providers' },
  { href: '/admin/users', icon: Users, label: 'Users' },
  { href: '/admin/reviews', icon: Star, label: 'Reviews' },
  { href: '/admin/category-requests', icon: Lightbulb, label: 'Category Requests' },
  { href: '/admin/settings', icon: Settings, label: 'Site Settings' },
]

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') redirect('/dashboard')

  return (
    <div className="min-h-screen flex">
      <aside className="hidden md:flex w-60 flex-col border-r bg-card sticky top-0 h-screen">
        <div className="p-4 border-b">
          <Link href="/admin" className="flex items-center gap-2 font-bold text-lg text-primary">
            <Zap className="h-5 w-5" />
            Admin Panel
          </Link>
          <div className="flex items-center gap-1 mt-1">
            <ShieldCheck className="h-3 w-3 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">ServiceSeeker</span>
          </div>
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
        <div className="p-3 border-t space-y-1">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 w-full px-3 py-2 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <LayoutDashboard className="h-4 w-4" />
            User Dashboard
          </Link>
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

      <div className="flex-1">
        <main className="p-4 md:p-6">{children}</main>
      </div>
    </div>
  )
}
