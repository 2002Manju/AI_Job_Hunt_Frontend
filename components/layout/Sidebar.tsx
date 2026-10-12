'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  FileText, 
  Briefcase, 
  Sliders, 
  CheckSquare, 
  Settings, 
  Bot,
  ShieldCheck,
  Users,
  X,
  ExternalLink
} from 'lucide-react';
import { useNav } from './NavContext';
import { API_BASE_URL } from '@/lib/api';

export default function Sidebar() {
  const pathname = usePathname();
  const { isMobileMenuOpen, closeMobileMenu } = useNav();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    checkAdminRole();
  }, []);

  const checkAdminRole = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/me`);
      if (res.ok) {
        const current = await res.json();
        if (current.is_admin) {
          setIsAdmin(true);
        }
      }
    } catch (e) {
      console.error("Failed to check admin role:", e);
    }
  };

  const navigation = isAdmin ? [
    { name: 'Admin Dashboard', href: '/admin', icon: ShieldCheck },
    { name: 'Candidate Directory', href: '/admin', icon: Users },
    { name: 'System Settings', href: '/settings', icon: Settings },
  ] : [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Resume Studio', href: '/resume', icon: FileText },
    { name: 'Job Matches', href: '/jobs', icon: Briefcase },
    { name: 'Preferences', href: '/preferences', icon: Sliders },
    { name: 'Applications', href: '/applications', icon: CheckSquare },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-tr from-sky-600 to-cyan-400 rounded-xl text-white shadow-md shadow-sky-500/20">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-base leading-none text-slate-100 tracking-tight">AI Job Hunt</h1>
            <span className="text-[11px] text-sky-400 font-semibold mt-0.5 block">
              {isAdmin ? 'System Admin Portal' : 'Autonomous Copilot'}
            </span>
          </div>
        </div>

        {/* Mobile Close Button */}
        <button
          onClick={closeMobileMenu}
          aria-label="Close menu"
          className="lg:hidden p-2 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
          {isAdmin ? 'Administration' : 'Job Search Suite'}
        </p>

        {navigation.map((item) => {
          const isActive = pathname === item.href || (pathname === '/' && item.href === (isAdmin ? '/admin' : '/dashboard'));
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={closeMobileMenu}
              className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-sky-600 text-white shadow-md shadow-sky-600/20'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span>{item.name}</span>
            </Link>
          );
        })}

        {/* Direct Link to Telegram Bot */}
        <div className="pt-4 mt-4 border-t border-slate-800/80">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Instant Alerts
          </p>
          <a
            href="https://t.me/jobsignal_ai_bot"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-sky-400 hover:text-sky-300 hover:bg-sky-950/40 border border-sky-900/40 transition-colors"
          >
            <span>@jobsignal_ai_bot</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </nav>

      {/* Footer System Status */}
      <div className="p-4 m-3 bg-slate-800/70 rounded-xl border border-slate-700/60 backdrop-blur-xs">
        <div className="flex items-center space-x-2 text-xs text-slate-300 mb-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="font-semibold text-slate-200">Engine Online</span>
        </div>
        <p className="text-[11px] text-slate-400">
          Pluggable AI: <span className="text-sky-300 font-mono font-medium">Gemini Pro</span>
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* 1. Desktop Permanent Sidebar */}
      <aside className="hidden lg:flex w-64 bg-slate-900 text-white flex-col min-h-screen border-r border-slate-800 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* 2. Mobile Responsive Slide-Over Drawer */}
      <div 
        className={`lg:hidden fixed inset-0 z-50 transition-visibility duration-300 ${
          isMobileMenuOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        {/* Backdrop blur overlay */}
        <div
          onClick={closeMobileMenu}
          className={`fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity duration-300 ${
            isMobileMenuOpen ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden="true"
        />

        {/* Slide-in panel */}
        <aside
          className={`fixed top-0 bottom-0 left-0 w-72 max-w-[85vw] bg-slate-900 text-white border-r border-slate-800 shadow-2xl transition-transform duration-300 ease-out ${
            isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Drawer"
        >
          {sidebarContent}
        </aside>
      </div>
    </>
  );
}
