'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from '@/lib/auth-client';
import Link from 'next/link';

function PricingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending } = useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const canceled = searchParams.get('canceled') === 'true';

  const handleSubscribe = async () => {
    if (!session) {
      router.push('/signup');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/stripe/create-checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to start checkout');
        setLoading(false);
        return;
      }

      // Redirect to Stripe Checkout
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error('Checkout error:', err);
      setError('Failed to start checkout. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Header */}
      <header className="bg-white/70 backdrop-blur-md border-b border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <span className="font-semibold text-slate-800">Healthic</span>
          </Link>

          {!isPending && (
            <div>
              {session ? (
                <Link
                  href="/"
                  className="px-4 py-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                >
                  Go to App
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="px-4 py-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                >
                  Sign In
                </Link>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        {/* Hero */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-slate-800 mb-4">
            Your Personal Health Coach
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Get personalized health plans, track your progress, and achieve your wellness goals with AI-powered coaching.
          </p>
        </div>

        {canceled && (
          <div className="max-w-md mx-auto mb-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800 text-sm text-center">
            Checkout canceled. You can try again whenever you&apos;re ready.
          </div>
        )}

        {error && (
          <div className="max-w-md mx-auto mb-8 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm text-center">
            {error}
          </div>
        )}

        {/* Pricing Card */}
        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8 border-2 border-emerald-500">
            <div className="text-center mb-6">
              <div className="inline-block px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium mb-4">
                Monthly Plan
              </div>
              <div className="flex items-baseline justify-center gap-1 mb-2">
                <span className="text-5xl font-bold text-slate-800">$9</span>
                <span className="text-xl text-slate-600">/month</span>
              </div>
              <p className="text-slate-600">Everything you need to reach your health goals</p>
            </div>

            {/* Features */}
            <ul className="space-y-4 mb-8">
              {[
                'AI-powered personalized health plans',
                'Daily action tracking with gamification',
                'Smart progress monitoring & adaptation',
                'Points, levels, and achievement badges',
                'Unlimited coaching conversations',
                'Pattern detection & insights',
              ].map((feature, i) => (
                <li key={i} className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-slate-700">{feature}</span>
                </li>
              ))}
            </ul>

            {/* CTA Button */}
            <button
              onClick={handleSubscribe}
              disabled={loading || isPending}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold rounded-xl hover:from-emerald-600 hover:to-teal-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {loading ? 'Loading...' : session ? 'Subscribe Now' : 'Sign Up & Subscribe'}
            </button>

            <p className="text-center text-xs text-slate-500 mt-4">
              Cancel anytime. No long-term commitment.
            </p>
          </div>
        </div>

        {/* Trust Signals */}
        <div className="max-w-3xl mx-auto mt-16 text-center">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="text-3xl font-bold text-emerald-600 mb-2">Secure</div>
              <p className="text-sm text-slate-600">Your data is encrypted and private</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-emerald-600 mb-2">Flexible</div>
              <p className="text-sm text-slate-600">Cancel your subscription anytime</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-emerald-600 mb-2">Powered by AI</div>
              <p className="text-sm text-slate-600">Advanced Gemini 2.0 technology</p>
            </div>
          </div>
        </div>

        {/* Footer disclaimer */}
        <p className="text-center text-xs text-slate-500 mt-16">
          Not medical advice. Consult a healthcare professional before starting any health program.
        </p>
      </div>
    </div>
  );
}

export default function PricingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    }>
      <PricingContent />
    </Suspense>
  );
}
