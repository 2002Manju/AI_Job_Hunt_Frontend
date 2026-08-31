'use client';

import './globals.css';
import { usePathname } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';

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
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 font-sans">
        {isStandalonePage ? (
          // Dedicated Full-Screen Standalone Layout for Root Redirect, Login & Admin Login Pages
          <main className="min-h-screen w-full">
            {children}
          </main>
        ) : (
          // Dashboard Main Layout with Sidebar and Top Header
          <div className="flex min-h-screen">
            <Sidebar />
            <div className="flex-1 flex flex-col min-w-0">
              <Header />
              <main className="flex-1 p-6 overflow-y-auto">
                {children}
              </main>
            </div>
          </div>
        )}
      </body>
    </html>
  );
}
