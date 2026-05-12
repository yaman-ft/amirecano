'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { AppProvider } from '../lib/AppContext';
import LoadingScreen from './LoadingScreen';
import Sidebar from './Sidebar';

function LayoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(false);
  const [displayChildren, setDisplayChildren] = useState(children);
  const lastPathRef = useRef(pathname);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    if (pathname !== lastPathRef.current) {
      setIsLoading(true);
      lastPathRef.current = pathname;
      setAnimate(false);
      const timer = setTimeout(() => {
        setDisplayChildren(children);
        setIsLoading(false);
        setTimeout(() => setAnimate(true), 20);
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setDisplayChildren(children);
      setAnimate(true);
    }
  }, [pathname, children]);

  return (
    <div className="flex w-full h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto overflow-x-hidden">
        {isLoading && <LoadingScreen />}
        <div className={animate ? 'page-enter' : ''}>
          {displayChildren}
        </div>
      </main>
    </div>
  );
}

export default function LayoutClient({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <LayoutInner>{children}</LayoutInner>
    </AppProvider>
  );
}
