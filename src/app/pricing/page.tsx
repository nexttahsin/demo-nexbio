import Link from 'next/link';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { PLANS } from '@/lib/constants';

export default function PricingPage() {
  return (
    <>
      <Navbar />

      <section className="min-h-screen pt-32 pb-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Simple pricing
            </h1>
            <p className="text-muted text-lg">
              Start free. Upgrade when you need more.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {/* Free Plan */}
            <div className="card">
              <h3 className="text-xl font-bold">{PLANS.free.name}</h3>
              <div className="mt-3 mb-8">
                <span className="text-4xl font-bold">${PLANS.free.price}</span>
                <span className="text-muted">/month</span>
              </div>

              <ul className="space-y-3 mb-8">
                {PLANS.free.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-2 text-sm text-muted"
                  >
                    <span>—</span>
                    {feature}
                  </li>
                ))}
              </ul>

              <Link
                href="/signup"
                className="btn-secondary w-full text-center block"
              >
                Get Started
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="card border-white/20">
              <h3 className="text-xl font-bold">{PLANS.pro.name}</h3>
              <div className="mt-3 mb-8">
                <span className="text-4xl font-bold">${PLANS.pro.price}</span>
                <span className="text-muted">/month</span>
              </div>

              <ul className="space-y-3 mb-8">
                {PLANS.pro.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm">
                    <span className="text-white">+</span>
                    {feature}
                  </li>
                ))}
              </ul>

              <Link
                href="/signup"
                className="btn-primary w-full text-center block"
              >
                Upgrade to Pro
              </Link>
            </div>
          </div>

          <p className="text-center text-muted text-xs mt-8">
            Payment processing coming soon. All accounts start with the Free
            plan.
          </p>
        </div>
      </section>

      <Footer />
    </>
  );
}
