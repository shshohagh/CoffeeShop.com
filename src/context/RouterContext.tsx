import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { PageRoute } from '../types';

const VALID_ROUTES: PageRoute[] = ['home', 'menu', 'about', 'gallery', 'blog', 'contact', 'checkout'];

function parseRouteFromHash(): PageRoute {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase().trim();
  if (raw === '' || raw === 'home') return 'home';
  if (VALID_ROUTES.includes(raw as PageRoute)) {
    return raw as PageRoute;
  }
  return 'home';
}

interface RouterContextType {
  currentPage: PageRoute;
  navigate: (page: PageRoute) => void;
}

const RouterContext = createContext<RouterContextType | undefined>(undefined);

export const RouterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPage] = useState<PageRoute>(() => parseRouteFromHash());

  useEffect(() => {
    const handleHashChange = () => {
      const next = parseRouteFromHash();
      setCurrentPage(next);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((page: PageRoute) => {
    setCurrentPage(page);
    if (typeof window !== 'undefined') {
      const targetHash = page === 'home' ? '#/' : `#/${page}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return (
    <RouterContext.Provider value={{ currentPage, navigate }}>
      {children}
    </RouterContext.Provider>
  );
};

export const useRouter = (): RouterContextType => {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useRouter must be used within a RouterProvider');
  }
  return context;
};
