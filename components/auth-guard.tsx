'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Loader2, LayoutDashboard } from 'lucide-react';
import Link from 'next/link';

const PUBLIC_PATHS = ['/login', '/unauthorized'];

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const [authorized, setAuthorized] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Skip auth check for public paths
    if (PUBLIC_PATHS.includes(pathname)) {
      setAuthorized(true);
      return;
    }

    const checkAuth = () => {
      const isLoggedIn = sessionStorage.getItem('isLoggedIn');
      
      if (!isLoggedIn) {
        setAuthorized(false);
        router.push('/login');
      } else {
        setAuthorized(true);
      }
    };

    checkAuth();
  }, [pathname, router]);

  // If it's a public path, just render the children without header/footer
  if (PUBLIC_PATHS.includes(pathname)) {
    return <>{children}</>;
  }

  // Show loading state while checking auth
  if (!authorized) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground animate-pulse">Verifying session...</p>
        </div>
      </div>
    );
  }

  // Render with header and footer for protected pages
  return (
    <>
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto p-4 md:p-8 flex h-14 items-center">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <LayoutDashboard className="h-6 w-6" />
            <span className="hidden font-bold sm:inline-block">
              JiraViewer
            </span>
          </Link>
          <nav className="flex items-center space-x-6 text-sm font-medium">
            <Link href="/" className="transition-colors hover:text-foreground/80 text-foreground/60">Issues</Link>
          </nav>
        </div>
      </header>
      <div className="flex-1">
        {children}
      </div>
      <footer className="border-t py-6 md:px-8 md:py-0">
        <div className="container mx-auto p-4 md:p-8 md:h-24">
          <p className="text-balance text-center text-sm leading-loose text-muted-foreground">
            Jira Viewer by Syntax
          </p>
        </div>
      </footer>
    </>
  );
}
