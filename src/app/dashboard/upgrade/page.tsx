'use client';

import { useUserStore } from '@/store/use-user-store';
import { PLANS } from '@/lib/constants';

export default function UpgradePage() {
  const { user } = useUserStore();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Upgrade to Pro</h1>
        <p className="text-muted mt-1 text-sm">
          Unlock unlimited AI generations and premium templates.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl">
        {/* Free Plan */}
        <div
          className={`card ${
            user?.plan === 'free' ? 'border-white/30' : ''
          }`}
        >
          <h3 className="text-lg font-bold">{PLANS.free.name}</h3>
          <div className="mt-2 mb-6">
            <span className="text-3xl font-bold">${PLANS.free.price}</span>
            <span className="text-muted">/month</span>
          </div>

          <ul className="space-y-3">
            {PLANS.free.features.map((feature) => (
              <li key={feature} className="flex items-center gap-2 text-sm">
                <span className="text-muted">—</span>
                <span className="text-muted">{feature}</span>
              </li>
            ))}
          </ul>

          {user?.plan === 'free' && (
            <p className="mt-6 text-sm text-muted text-center">Current plan</p>
          )}
        </div>

        {/* Pro Plan */}
        <div
          className={`card ${
            user?.plan === 'pro' ? 'border-white/30' : 'border-white/10'
          }`}
        >
          <h3 className="text-lg font-bold">{PLANS.pro.name}</h3>
          <div className="mt-2 mb-6">
            <span className="text-3xl font-bold">${PLANS.pro.price}</span>
            <span className="text-muted">/month</span>
          </div>

          <ul className="space-y-3">
            {PLANS.pro.features.map((feature) => (
              <li key={feature} className="flex items-center gap-2 text-sm">
                <span className="text-white">+</span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>

          {user?.plan === 'pro' ? (
            <p className="mt-6 text-sm text-muted text-center">Current plan</p>
          ) : (
            <button className="btn-primary w-full mt-6">
              Upgrade — ${PLANS.pro.price}/mo
            </button>
          )}
        </div>
      </div>

      <p className="text-muted text-xs mt-8 max-w-3xl">
        Payment processing coming soon. Contact us for early access to Pro
        features.
      </p>
    </div>
  );
}
