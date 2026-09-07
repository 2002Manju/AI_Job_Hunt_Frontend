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
  Users
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

export default function Sidebar() {
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    checkAdminRole();
  }, []);

  const checkAdminRole = async () => {
    try {
      const activeUserId = typeof window !== 'undefined' ? localStorage.getItem('active_user_id') : null;
      if (activeUserId) {
        const res = await fetch(`${API_BASE_URL}/api/v1/auth/users`);
        const users = await res.json();
        if (Array.isArray(users)) {
          const current = users.find((u: any) => u.id === activeUserId);
          if (current && (current.is_admin || current.email === 'admin@jobhunt.ai')) {
            setIsAdmin(true);
          }
        }
      }
    } catch (e) {
      console.error("Failed to check admin role:", e);
    }
  };

  const navigation = isAdmin ? [
    // Dedicated System Admin Navigation Menu
    { name: 'Admin Dashboard', href: '/admin', icon: ShieldCheck },
    { name: 'Candidate Directory', href: '/admin', icon: Users },
    { name: 'System Settings', href: '/settings', icon: Settings },
  ] : [
    // Candidate Normal Navigation Menu
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Resume', href: '/resume', icon: FileText },
    { name: 'Job Matches', href: '/jobs', icon: Briefcase },
    { name: 'Preferences', href: '/preferences', icon: Sliders },
    { name: 'Applications', href: '/applications', icon: CheckSquare },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-white flex flex-col min-h-screen border-r border-slate-800">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
        <div className="p-2 bg-sky-500 rounded-lg text-white">
          <Bot className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-bold text-lg leading-none text-slate-100">Job Hunt Agent</h1>
          <span className="text-xs text-sky-400 font-medium">
            {isAdmin ? 'System Admin Portal' : 'AI Autonomous Copilot'}
          </span>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 py-6 space-y-1.5">
        {navigation.map((item) => {
          const isActive = pathname === item.href || (pathname === '/' && item.href === (isAdmin ? '/admin' : '/dashboard'));
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer System Status */}
      <div className="p-4 m-4 bg-slate-800/80 rounded-xl border border-slate-700/60">
        <div className="flex items-center space-x-2 text-xs text-slate-400 mb-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="font-semibold text-slate-200">System Active</span>
        </div>
        <p className="text-[11px] text-slate-400">Pluggable AI Provider: <span className="text-sky-300 font-mono">Gemini</span></p>
      </div>
    </aside>
  );
}
