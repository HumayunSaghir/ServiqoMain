import { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export { useParams } from 'react-router-dom';

export function usePathname() {
  return useLocation().pathname;
}

export function useSearchParams() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

export function useRouter() {
  const navigate = useNavigate();
  return useMemo(() => ({
    push: (to) => navigate(to),
    replace: (to) => navigate(to, { replace: true }),
  }), [navigate]);
}
