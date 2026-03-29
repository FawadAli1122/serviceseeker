import Link from 'next/link'
import { Zap } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t bg-muted/40">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl text-primary mb-3">
              <Zap className="h-5 w-5" />
              <span>ServiceSeeker</span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs">
              Connect with trusted local service providers. Find skilled professionals for any job, big or small.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm">Platform</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/providers" className="hover:text-foreground transition-colors">Find Providers</Link></li>
              <li><Link href="/jobs" className="hover:text-foreground transition-colors">Browse Jobs</Link></li>
              <li><Link href="/auth/register" className="hover:text-foreground transition-colors">Join as Provider</Link></li>
              <li><Link href="/about" className="hover:text-foreground transition-colors">About Us</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm">Account</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/auth/login" className="hover:text-foreground transition-colors">Sign In</Link></li>
              <li><Link href="/auth/register" className="hover:text-foreground transition-colors">Create Account</Link></li>
              <li><Link href="/dashboard" className="hover:text-foreground transition-colors">Dashboard</Link></li>
              <li><Link href="/dashboard/messages" className="hover:text-foreground transition-colors">Messages</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} ServiceSeeker. All rights reserved.</p>
          <p>
            Built with{' '}
            <a href="https://nextjs.org" target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
              Next.js
            </a>{' '}
            &amp;{' '}
            <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
              Supabase
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
