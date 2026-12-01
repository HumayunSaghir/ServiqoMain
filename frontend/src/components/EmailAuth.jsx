import { useState } from 'react';
import { useAuth, useLang } from './Providers';
import { Button, Notice } from './ui';
import { api } from '@/lib/api';

const inputClass = 'mt-1 h-14 w-full rounded-2xl border-2 border-neutral-300 px-4 text-lg outline-none focus:border-green-800';

export default function EmailAuth({ fixedRole, initialRole = 'customer', startWithSignup = false, onDone }) {
  const { loginDone, ready } = useAuth();
  const { tr } = useLang();
  const [signup, setSignup] = useState(startWithSignup);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    const input = Object.fromEntries(new FormData(event.currentTarget));
    if (signup && fixedRole) input.role = fixedRole;
    setBusy(true);
    setError('');
    try {
      const { user } = await api.post(signup ? '/auth/signup' : '/auth/login', input);
      loginDone(user);
      onDone?.(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1 className="t-heading-xl text-3xl">{tr(signup ? 'Create an account' : 'Log in with email')}</h1>
      <form onSubmit={submit} className="mt-5 space-y-4">
        {signup && (
          <label className="block font-bold">{tr('Name')}
            <input name="name" autoComplete="name" maxLength={60} required className={inputClass} />
          </label>
        )}
        <label className="block font-bold">{tr('Email address')}
          <input name="email" type="email" autoComplete="email" maxLength={254} dir="ltr" required className={inputClass} />
        </label>
        <label className="block font-bold">{tr('Password')}
          <input name="password" type="password" autoComplete={signup ? 'new-password' : 'current-password'} minLength={signup ? 8 : undefined} maxLength={128} required className={inputClass} />
        </label>
        {signup && !fixedRole && (
          <label className="block font-bold">{tr('Account type')}
            <select name="role" defaultValue={initialRole} className={inputClass}>
              <option value="customer">{tr('Customer')}</option>
              <option value="worker">{tr('Worker')}</option>
            </select>
          </label>
        )}
        {error && <Notice tone="error">{tr(error)}</Notice>}
        <Button type="submit" className="w-full" loading={busy} disabled={!ready}>{tr(signup ? 'Create an account' : 'Log in')}</Button>
      </form>
      <button type="button" disabled={busy} className="mt-4 min-h-11 cursor-pointer font-bold text-green-800 underline" onClick={() => { setSignup(!signup); setError(''); }}>
        {tr(signup ? 'Already have an account? Log in' : 'New to Serviqo? Create an account')}
      </button>
    </>
  );
}
