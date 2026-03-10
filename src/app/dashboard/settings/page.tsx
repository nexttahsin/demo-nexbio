'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useUserStore } from '@/store/use-user-store';
import { LoadingSpinner } from '@/components/ui/loading';

export default function SettingsPage() {
  const router = useRouter();
  const { user, setUser } = useUserStore();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;

    setIsSaving(true);
    setMessage('');

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('users')
        .update({
          full_name: fullName || null,
          bio: bio || null,
        })
        .eq('id', user.id);

      if (error) {
        setMessage('Failed to save settings');
        return;
      }

      setUser({ ...user, full_name: fullName || null, bio: bio || null });
      setMessage('Settings saved successfully');
    } catch {
      setMessage('An error occurred');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
    router.push('/');
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted mt-1 text-sm">
          Manage your account settings.
        </p>
      </div>

      <div className="max-w-xl">
        <form onSubmit={handleSave} className="space-y-6">
          {message && (
            <div className="bg-green-500/10 border border-green-500/20 rounded-lg px-4 py-3 text-green-400 text-sm">
              {message}
            </div>
          )}

          <div className="card space-y-4">
            <h2 className="font-medium">Profile</h2>

            <div>
              <label className="block text-sm text-muted mb-1.5">Email</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="input-field opacity-50 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm text-muted mb-1.5">
                Username
              </label>
              <input
                type="text"
                value={user?.username || ''}
                disabled
                className="input-field opacity-50 cursor-not-allowed font-mono"
              />
              <p className="text-muted text-xs mt-1">
                Username cannot be changed
              </p>
            </div>

            <div>
              <label className="block text-sm text-muted mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input-field"
                placeholder="John Doe"
              />
            </div>

            <div>
              <label className="block text-sm text-muted mb-1.5">Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="input-field min-h-[100px] resize-none"
                placeholder="Tell us about yourself..."
              />
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="btn-primary flex items-center gap-2"
            >
              {isSaving ? <LoadingSpinner size="sm" /> : 'Save Changes'}
            </button>
          </div>
        </form>

        <div className="card mt-6">
          <h2 className="font-medium mb-2">Plan</h2>
          <p className="text-muted text-sm mb-4">
            Current plan:{' '}
            <span className="text-white font-medium capitalize">
              {user?.plan || 'free'}
            </span>
          </p>
          {user?.plan !== 'pro' && (
            <button
              onClick={() => router.push('/dashboard/upgrade')}
              className="btn-secondary text-sm"
            >
              Upgrade to Pro
            </button>
          )}
        </div>

        <div className="card mt-6 border-red-500/20">
          <h2 className="font-medium mb-2">Account</h2>
          <button
            onClick={handleSignOut}
            className="text-red-400 hover:text-red-300 text-sm transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
