import { Component, Suspense, lazy, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import Providers, { useAuth } from '@/components/Providers';
import PageLoader from '@/components/PageLoader';
import BrandPage from '@/components/BrandPage';
import Home from './app/page';
import Workers from './app/workers/page';
import WorkerDetails from './app/workers/[id]/page';
import Login from './app/login/page';
import Join from './app/join/page';
import Profile from './app/profile/page';
import Messages from './app/messages/page';
import Bookings from './app/bookings/page';
import BookingDetails from './app/bookings/[id]/page';
import Jobs from './app/jobs/page';
import JobDetails from './app/jobs/[id]/page';
import WorkerLayout from './app/worker/layout';
import WorkerJobs from './app/worker/jobs/page';
import WorkerJobFeed from './app/worker/find-jobs/page';
import WorkerMessages from './app/worker/messages/page';
import WorkerProfile from './app/worker/profile/page';
import WorkerReviews from './app/worker/reviews/page';
import AdminLayout from './app/admin/layout';
import NotFound from './app/not-found';
import './app/globals.css';

const WorkerDashboard = lazy(() => import('./app/worker/dashboard/page'));
const WorkerVerification = lazy(() => import('./app/worker/verification/page'));
const AdminDashboard = lazy(() => import('./app/admin/dashboard/page'));
const WorkerJobDetails = lazy(() => import('./app/worker/find-jobs/[id]/page'));
const NewJob = lazy(() => import('./app/jobs/new/page'));

class RouteErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return <BrandPage code="500" title="Something went wrong" onRetry={() => this.setState({ failed: false })} />;
    }
    return this.props.children;
  }
}

function RequireSession({ role }) {
  const { pathname, search } = useLocation();
  const { ready, user } = useAuth();
  if (!ready) return <PageLoader />;
  if (!user) return <Navigate to={`/login?${new URLSearchParams({ next: pathname + search })}`} replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return <Outlet />;
}

function App() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [pathname, hash]);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-full focus:bg-green-800 focus:px-5 focus:py-3 focus:font-bold focus:text-white">
        Skip to content
      </a>
      <RouteErrorBoundary key={pathname}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route index element={<Home />} />
            <Route path="workers" element={<Workers />} />
            <Route path="workers/:id" element={<WorkerDetails />} />
            <Route path="login" element={<Login />} />
            <Route path="join" element={<Join />} />
            <Route element={<RequireSession />}>
              <Route path="profile" element={<Profile />} />
              <Route path="messages" element={<Messages />} />
              <Route path="bookings" element={<Bookings />} />
              <Route path="bookings/:id" element={<BookingDetails />} />
            </Route>
            <Route element={<RequireSession role="customer" />}>
              <Route path="jobs" element={<Jobs />} />
              <Route path="jobs/new" element={<NewJob />} />
              <Route path="jobs/:id" element={<JobDetails />} />
            </Route>
            <Route element={<RequireSession role="worker" />}>
              <Route path="worker" element={<WorkerLayout><Outlet /></WorkerLayout>}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<WorkerDashboard />} />
                <Route path="jobs" element={<WorkerJobs />} />
                <Route path="find-jobs" element={<WorkerJobFeed />} />
                <Route path="find-jobs/:id" element={<WorkerJobDetails />} />
                <Route path="messages" element={<WorkerMessages />} />
                <Route path="profile" element={<WorkerProfile />} />
                <Route path="reviews" element={<WorkerReviews />} />
                <Route path="verification" element={<WorkerVerification />} />
              </Route>
            </Route>
            <Route element={<RequireSession role="admin" />}>
              <Route path="admin" element={<AdminLayout><Outlet /></AdminLayout>}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
              </Route>
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </RouteErrorBoundary>
    </>
  );
}

createRoot(document.getElementById('root')).render(<BrowserRouter><Providers><App /></Providers></BrowserRouter>);
