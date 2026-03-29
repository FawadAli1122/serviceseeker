'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Menu, X, Zap, User, LogOut, LayoutDashboard, Shield } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import type { Profile } from '@/types/database'

interface NavbarProps {
  user: Profile | null
  siteName?: string
  logoUrl?: string
}

export function Navbar({ user, siteName = 'ServiceSeeker', logoUrl }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-xl text-primary">
          {logoUrl ? (
            <img src={logoUrl} alt={siteName} className="h-7 w-7 object-contain" />
          ) : (
            <Zap className="h-6 w-6" />
          )}
          <span>{siteName}</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <Link href="/providers" className="text-muted-foreground hover:text-foreground transition-colors">
            Find Providers
          </Link>
          <Link href="/jobs" className="text-muted-foreground hover:text-foreground transition-colors">
            Browse Jobs
          </Link>
          <Link href="/about" className="text-muted-foreground hover:text-foreground transition-colors">
            About
          </Link>
        </nav>

        {/* Desktop Auth */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2">
              {user.role === 'admin' && (
                <Button variant="outline" size="sm" asChild>
                  <Link href="/admin">
                    <Shield className="h-4 w-4 mr-1" />
                    Admin
                  </Link>
                </Button>
              )}
              <Button variant="outline" size="sm" asChild>
                <Link href="/dashboard">
                  <LayoutDashboard className="h-4 w-4 mr-1" />
                  Dashboard
                </Link>
              </Button>
              <Button variant="ghost" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-1" />
                Sign Out
              </Button>
            </div>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/auth/login">Sign In</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/auth/register">Get Started</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden border-t bg-background px-4 py-4 space-y-3">
          <Link
            href="/providers"
            className="block py-2 text-sm text-muted-foreground hover:text-foreground"
            onClick={() => setMenuOpen(false)}
          >
            Find Providers
          </Link>
          <Link
            href="/jobs"
            className="block py-2 text-sm text-muted-foreground hover:text-foreground"
            onClick={() => setMenuOpen(false)}
          >
            Browse Jobs
          </Link>
          <Link
            href="/about"
            className="block py-2 text-sm text-muted-foreground hover:text-foreground"
            onClick={() => setMenuOpen(false)}
          >
            About
          </Link>
          <div className="pt-2 border-t flex flex-col gap-2">
            {user ? (
              <>
                {user.role === 'admin' && (
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/admin" onClick={() => setMenuOpen(false)}>
                      <Shield className="h-4 w-4 mr-1" /> Admin Panel
                    </Link>
                  </Button>
                )}
                <Button variant="outline" size="sm" asChild>
                  <Link href="/dashboard" onClick={() => setMenuOpen(false)}>
                    <LayoutDashboard className="h-4 w-4 mr-1" /> Dashboard
                  </Link>
                </Button>
                <Button variant="ghost" size="sm" onClick={handleSignOut}>
                  <LogOut className="h-4 w-4 mr-1" /> Sign Out
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/auth/login" onClick={() => setMenuOpen(false)}>
                    Sign In
                  </Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href="/auth/register" onClick={() => setMenuOpen(false)}>
                    Get Started
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
