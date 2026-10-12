'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  FileText, 
  Briefcase, 
  CheckSquare, 
  Menu,
  ShieldCheck,
  Settings
} from 'lucide-react';
import { useNav } from './NavContext';
import { API_BASE_URL } from '@/lib/api';

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { toggleMobileMenu, isMobileMenuOpen } = useNav();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const checkRole = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/auth/me`);
        if (res.ok) {
          const user = await res.json();
          if (user.is_admin) {
            setIsAdmin(true);
          }
        }
      } catch (e) {
        // Fallback to candidate navigation
      }
    };
    checkRole();
  }, []);

  const navItems = isAdmin
    ? [
        { name: 'Admin', href: '/admin', icon: ShieldCheck },
        { name: 'Settings', href: '/settings', icon: Settings },
      ]
    : [
        { name: 'Home', href: '/dashboard', icon: LayoutDashboard },
        { name: 'Resume', href: '/resume', icon: FileText },
        { name: 'Jobs', href: '/jobs', icon: Briefcase },
        { name: 'Tracker', href: '/applications', icon: CheckSquare },
      ];

  return (
    <nav 
      aria-label="Mobile Navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800/80 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-2xl transition-all"
    >
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all duration-150 min-w-[54px] min-h-[46px] relative ${
                isActive
                  ? 'text-sky-400 font-bold'
                  : 'text-slate-400 hover:text-slate-200 font-medium'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110 text-sky-400' : 'text-slate-400'}`} />
                {isActive && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-sky-400 rounded-full shadow-sm shadow-sky-400/50" />
                )}
              </div>
              <span className="text-[10px] mt-1 tracking-tight leading-none">{item.name}</span>
            </Link>
          );
        })}

        {/* More / Menu Drawer Toggle */}
        <button
          onClick={toggleMobileMenu}
          aria-label="Toggle navigation menu"
          aria-expanded={isMobileMenuOpen}
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all duration-150 min-w-[54px] min-h-[46px] ${
            isMobileMenuOpen
              ? 'text-sky-400 font-bold'
              : 'text-slate-400 hover:text-slate-200 font-medium'
          }`}
        >
          <Menu className={`w-5 h-5 transition-transform ${isMobileMenuOpen ? 'scale-110 text-sky-400' : 'text-slate-400'}`} />
          <span className="text-[10px] mt-1 tracking-tight leading-none">Menu</span>
        </button>
      </div>
    </nav>
  );
}
