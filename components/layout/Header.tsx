'use client';

import { useState, useEffect } from 'react';
import { Bell, Search, User, ChevronDown, LogOut, KeyRound } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface CurrentUser {
  id: string;
  name: string | null;
  email: string;
  is_admin: boolean;
}

export default function Header() {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const loadCurrentUser = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/auth/me`);
        if (!response.ok) return;
        const user = await response.json();
        setCurrentUser(user);
        // Used only for older page navigation. The backend never trusts it.
        localStorage.setItem('active_user_id', user.id);
      } catch (error) {
        console.error('Failed to load the signed-in user:', error);
      }
    };
    loadCurrentUser();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('active_user_id');
    setIsOpen(false);
    window.location.href = '/login';
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20 shadow-sm">
      <div className="relative w-80">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input type="text" placeholder="Search jobs, skills, companies..." className="w-full pl-9 pr-4 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent text-slate-700" />
      </div>

      <div className="flex items-center space-x-4">
        <button className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg relative transition-colors" aria-label="Notifications">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full" />
        </button>
        <div className="h-6 w-px bg-slate-200" />
        <div className="relative">
          <button onClick={() => setIsOpen((open) => !open)} className="flex items-center space-x-3 p-1.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all text-left" aria-expanded={isOpen} aria-haspopup="menu">
            <div className="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center font-medium text-sm shadow-xs"><User className="w-5 h-5 text-sky-400" /></div>
            <div className="max-w-44"><p className="text-xs font-bold text-slate-900 leading-tight truncate">{currentUser?.name || 'Job Candidate'}</p><p className="text-[11px] text-slate-500 font-medium truncate">{currentUser?.email || 'Candidate Profile'}</p></div>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>
          {isOpen && (
            <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-50" role="menu">
              <div className="px-3 py-2 border-b border-slate-100"><p className="text-xs font-bold text-slate-900 truncate">{currentUser?.name || 'Job Candidate'}</p><p className="text-[11px] text-slate-500 truncate">{currentUser?.email}</p></div>
              <a href="/login" className="mt-1 flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-xs font-semibold text-sky-600 hover:bg-sky-50 transition-colors" role="menuitem"><KeyRound className="w-4 h-4" /><span>Change password</span></a>
              <button onClick={handleLogout} className="flex items-center gap-2 w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors" role="menuitem"><LogOut className="w-4 h-4" /><span>Log out</span></button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
