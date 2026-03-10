import Link from 'next/link';

export function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold tracking-tight">
          NEXBIO
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link
            href="/templates"
            className="text-muted hover:text-white transition-colors text-sm"
          >
            Templates
          </Link>
          <Link
            href="/pricing"
            className="text-muted hover:text-white transition-colors text-sm"
          >
            Pricing
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/login" className="btn-secondary text-sm py-2 px-4">
            Log in
          </Link>
          <Link href="/signup" className="btn-primary text-sm py-2 px-4">
            Get Started
          </Link>
        </div>
      </div>
    </nav>
  );
}
