'use client';

import './globals.css';
import { usePathname } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import MobileBottomNav from '@/components/layout/MobileBottomNav';
import { NavProvider } from '@/components/layout/NavContext';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isStandalonePage = pathname === '/' || pathname === '/login' || pathname === '/admin/login';

  return (
    <html lang="en">
      <head>
        <title>AI Job Hunt Agent - Autonomous Job Search & Matching</title>
        <meta name="description" content="Autonomous AI Job Search, Matching & Notification Engine" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover" />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased selection:bg-sky-500 selection:text-white">
        <NavProvider>
          {isStandalonePage ? (
            // Dedicated Full-Screen Standalone Layout for Root Redirect, Login & Admin Login
            <main className="min-h-screen w-full">
              {children}
            </main>
          ) : (
            // Dashboard Main Layout with Desktop Sidebar, Mobile Drawer, Top Header & Mobile Bottom Nav
            <div className="flex min-h-screen relative">
              <Sidebar />
              <div className="flex-1 flex flex-col min-w-0">
                <Header />
                <main className="flex-1 p-3.5 sm:p-5 lg:p-8 pb-24 sm:pb-24 lg:pb-8 overflow-y-auto">
                  {children}
                </main>
                <MobileBottomNav />
              </div>
            </div>
          )}
        </NavProvider>
      </body>
    </html>
  );
}
