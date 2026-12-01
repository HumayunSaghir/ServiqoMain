import { useState } from 'react';
﻿import { Navigate } from 'react-router-dom';
import { useSearchParams } from '@/lib/navigation';
import Shell from '@/components/Shell';
import EmailAuth from '@/components/EmailAuth';
import { DemoLoginButtons } from '@/components/DemoLogin';
import { useAuth } from '@/components/Providers';
import { Card } from '@/components/ui';

function destination(user, next) {
  if (user.role === 'admin') return '/admin/dashboard';
  if (user.role === 'worker' && !user.profileComplete) return '/join?step=voice';
  if (next && /^\/(?![\/\\])/.test(next) && !next.includes('\\')) return next;
  return user.role === 'worker' ? '/worker/dashboard' : '/';
}

export default function LoginPage() {
  const params = useSearchParams();
  const { user } = useAuth();
  const [demoTarget, setDemoTarget] = useState(null);
  const next = params.get('next');

  if (user) return <Navigate to={demoTarget || destination(user, next)} replace />;

  return (
    <Shell demoBanner={false}>
      <div className="container-rr flex min-h-[calc(100vh-420px)] items-start justify-center py-10 sm:py-16">
        <Card className="w-full max-w-[560px] p-6 sm:p-10">
          <EmailAuth initialRole={params.get('role') === 'worker' ? 'worker' : 'customer'} />
          <DemoLoginButtons onDone={setDemoTarget} />
        </Card>
      </div>
    </Shell>
  );
}
