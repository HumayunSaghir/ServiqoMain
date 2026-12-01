import { Component, Suspense, lazy, useEffect } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from '@/components/Providers';
import PageLoader from '@/components/PageLoader';
import BrandPage from '@/components/BrandPage';
import WorkerLayout from '@/layouts/WorkerLayout';
import AdminLayout from '@/layouts/AdminLayout';

// Public pages
import Home from '@/pages/Home';
import NotFound from '@/pages/NotFound';
import Login from '@/pages/auth/Login';
import Join from '@/pages/auth/Join';
import WorkerSearch from '@/pages/workers/WorkerSearch';
import WorkerDetails from '@/pages/workers/WorkerDetails';

// Signed-in pages (any role)
import Profile from '@/pages/Profile';
import Messages from '@/pages/Messages';
import Bookings from '@/pages/bookings/Bookings';
import BookingDetails from '@/pages/bookings/BookingDetails';

// Customer pages
import Jobs from '@/pages/jobs/Jobs';
import JobDetails from '@/pages/jobs/JobDetails';

// Worker pages
import MyJobs from '@/pages/worker/MyJobs';
import FindJobs from '@/pages/worker/FindJobs';
import WorkerMessages from '@/pages/worker/Messages';
import WorkerProfile from '@/pages/worker/Profile';
import WorkerReviews from '@/pages/worker/Reviews';

// Larger pages load on demand
const NewJob = lazy(() => import('@/pages/jobs/NewJob'));
const WorkerDashboard = lazy(() => import('@/pages/worker/Dashboard'));
const JobBid = lazy(() => import('@/pages/worker/JobBid'));
const Verification = lazy(() => import('@/pages/worker/Verification'));
const AdminDashboard = lazy(() => import('@/pages/admin/Dashboard'));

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

// Guards a group of routes: requires a session, and optionally a role
function RequireSession({ role }) {
  const { pathname, search } = useLocation();
  const { ready, user } = useAuth();
  if (!ready) return <PageLoader />;
  if (!user) return <Navigate to={`/login?${new URLSearchParams({ next: pathname + search })}`} replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return <Outlet />;
}

export default function App() {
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
            <Route path="workers" element={<WorkerSearch />} />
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
                <Route path="jobs" element={<MyJobs />} />
                <Route path="find-jobs" element={<FindJobs />} />
                <Route path="find-jobs/:id" element={<JobBid />} />
                <Route path="messages" element={<WorkerMessages />} />
                <Route path="profile" element={<WorkerProfile />} />
                <Route path="reviews" element={<WorkerReviews />} />
                <Route path="verification" element={<Verification />} />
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
