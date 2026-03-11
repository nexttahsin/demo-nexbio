'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { LoadingSpinner } from '@/components/ui/loading';

export default function UsernamePage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);

  async function checkUsername(value: string) {
    if (value.length < 3) {
      setIsAvailable(null);
      return;
    }

    setIsChecking(true);
    const supabase = createClient();

    const { data } = await supabase
      .from('users')
      .select('username')
      .eq('username', value)
      .single();

    setIsAvailable(!data);
    setIsChecking(false);
  }

  function handleUsernameChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, '');
    setUsername(value);
    setError('');

    // Debounced check
    const timeout = setTimeout(() => checkUsername(value), 500);
    return () => clearTimeout(timeout);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (username.length < 3) {
        setError('Username must be at least 3 characters');
        return;
      }

      if (!isAvailable) {
        setError('This username is already taken');
        return;
      }

      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login');
        return;
      }

      // Create user profile
      const { error: profileError } = await supabase.from('users').insert({
        id: user.id,
        email: user.email!,
        username,
        full_name: fullName || null,
        plan: 'free',
      });

      if (profileError) {
        if (profileError.code === '23505') {
          setError('This username is already taken');
        } else {
          setError(profileError.message);
        }
        return;
      }

      // Create empty portfolio
      await supabase.from('portfolios').insert({
        user_id: user.id,
        username,
      });

      router.push('/dashboard');
    } catch {
      setError('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="text-2xl font-bold tracking-tight">
            NEXBIO
          </Link>
          <p className="text-muted mt-2 text-sm">
            Choose your username. This will be your public URL.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="fullName"
              className="block text-sm text-muted mb-1.5"
            >
              Full Name (optional)
            </label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="input-field"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label
              htmlFor="username"
              className="block text-sm text-muted mb-1.5"
            >
              Username
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted text-sm">
                nexbio.me/
              </span>
              <input
                id="username"
                type="text"
                value={username}
                onChange={handleUsernameChange}
                className="input-field pl-24"
                placeholder="yourname"
                minLength={3}
                maxLength={30}
                required
              />
            </div>
            {username.length >= 3 && (
              <p
                className={`text-xs mt-1.5 ${
                  isChecking
                    ? 'text-muted'
                    : isAvailable
                    ? 'text-green-400'
                    : 'text-red-400'
                }`}
              >
                {isChecking
                  ? 'Checking availability...'
                  : isAvailable
                  ? 'Username is available'
                  : 'Username is taken'}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading || !isAvailable || username.length < 3}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {isLoading ? <LoadingSpinner size="sm" /> : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}
