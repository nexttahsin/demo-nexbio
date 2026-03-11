import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-lg font-bold tracking-tight mb-3">NEXBIO</h3>
            <p className="text-muted text-sm max-w-sm">
              AI-powered portfolio and link-in-bio builder. Create your
              professional portfolio in seconds.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-medium mb-3">Product</h4>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/templates"
                  className="text-muted hover:text-white transition-colors text-sm"
                >
                  Templates
                </Link>
              </li>
              <li>
                <Link
                  href="/pricing"
                  className="text-muted hover:text-white transition-colors text-sm"
                >
                  Pricing
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-medium mb-3">Legal</h4>
            <ul className="space-y-2">
              <li>
                <span className="text-muted text-sm">Privacy Policy</span>
              </li>
              <li>
                <span className="text-muted text-sm">Terms of Service</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-muted text-xs">
            &copy; {new Date().getFullYear()} NEXBIO. All rights reserved.
          </p>
          <p className="text-muted text-xs font-mono">
            Built with AI
          </p>
        </div>
      </div>
    </footer>
  );
}
