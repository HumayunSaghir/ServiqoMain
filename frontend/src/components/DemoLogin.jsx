import { useState } from 'react';
import { useRouter } from '@/lib/navigation';
import { Briefcase, Home, X } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth, useLang } from './Providers';
import { Notice } from './ui';

// Where each demo role lands after signing in
const LANDING = { customer: '/workers?trade=electrician&when=tomorrow', worker: '/worker/dashboard' };

/** Signs in as the seeded demo customer or worker with one click. */
export function useDemoLogin(onDone) {
  const { loginDone } = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');

  const start = async (role) => {
    setError('');
    setBusy(role);
    try {
      const { user } = await api.post('/auth/demo', { role });
      if (onDone) onDone(LANDING[role]);
      else router.push(LANDING[role]);
      loginDone(user);
    } catch (e) {
      setError(e.message);
      setBusy(null);
    }
  };
  return { start, busy, error };
}

/** "Try the demo" block for the sign-in page. */
export function DemoLoginButtons({ onDone }) {
  const { tr } = useLang();
  const { start, busy, error } = useDemoLogin(onDone);
  const { ready } = useAuth();
  const options = [
    { role: 'customer', Icon: Home, title: 'Customer', name: 'Sana Khan', hint: 'Find and book a worker' },
    { role: 'worker', Icon: Briefcase, title: 'Worker', name: 'Muhammad Arif', hint: 'Get jobs and bookings' },
  ];
  return (
    <section className="mt-7 border-t border-neutral-200 pt-6" aria-labelledby="demo-title">
      <h3 id="demo-title" className="text-center font-bold">{tr('Just exploring? Try the demo')}</h3>
      <p className="t-body-sm mt-1 text-center text-neutral-600">{tr('Sign in instantly with a demo account.')}</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {options.map(({ role, Icon, title, name, hint }) => (
          <button
            key={role}
            type="button"
            onClick={() => start(role)}
            disabled={!ready || Boolean(busy)}
            className="flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-neutral-300 bg-white p-4 text-center hover:border-green-500 hover:bg-green-50 disabled:cursor-wait disabled:opacity-60"
          >
            <Icon className="h-7 w-7 text-green-800" aria-hidden />
            <span className="font-bold">{busy === role ? tr('Signing in…') : tr('Try as {role}', { role: tr(title) })}</span>
            <span className="font-semibold">{name}</span>
            <span className="t-body-sm text-neutral-600">{tr(hint)}</span>
          </button>
        ))}
      </div>
      {error && <Notice tone="error" className="mt-3">{error}</Notice>}
    </section>
  );
}

/** Slim banner for signed-out visitors, shown above the header. */
export function DemoBanner() {
  const { user, ready } = useAuth();
  const { tr } = useLang();
  const { start, busy, error } = useDemoLogin();
  const [hidden, setHidden] = useState(false);
  if (!ready || user || hidden) return null;

  return (
    <div className="bg-green-900 text-white">
      <div className="container-rr flex flex-wrap items-center justify-center gap-x-4 gap-y-1 py-2 text-sm">
        <span className="font-semibold">{tr('Exploring Serviqo? Try it instantly:')}</span>
        <span className="flex items-center gap-3">
          <button type="button" onClick={() => start('customer')} disabled={Boolean(busy)} className="min-h-8 cursor-pointer font-bold text-green-300 underline-offset-4 hover:underline disabled:opacity-60">
            {busy === 'customer' ? tr('Signing in…') : tr('as a customer')}
          </button>
          <span aria-hidden className="text-green-600">·</span>
          <button type="button" onClick={() => start('worker')} disabled={Boolean(busy)} className="min-h-8 cursor-pointer font-bold text-green-300 underline-offset-4 hover:underline disabled:opacity-60">
            {busy === 'worker' ? tr('Signing in…') : tr('as a worker')}
          </button>
        </span>
        {error && <span className="text-red-200">{error}</span>}
        <button type="button" onClick={() => setHidden(true)} aria-label={tr('Dismiss')} className="ml-auto inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-green-200 hover:bg-green-800 sm:ml-2">
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
