'use client';

import { useState, useEffect } from 'react';
import { Bell, Search, User, ChevronDown, LogOut, KeyRound, Menu, Bot } from 'lucide-react';
import { useNav } from './NavContext';
import { API_BASE_URL } from '@/lib/api';

interface CurrentUser {
  id: string;
  name: string | null;
  email: string;
  is_admin: boolean;
}

export default function Header() {
  const { toggleMobileMenu } = useNav();
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);

  useEffect(() => {
    const loadCurrentUser = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/auth/me`);
        if (!response.ok) return;
        const user = await response.json();
        setCurrentUser(user);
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
    <header className="h-14 sm:h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-3.5 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      {/* Left: Mobile Drawer Hamburger + Brand Mark on Mobile */}
      <div className="flex items-center space-x-2.5 sm:space-x-4">
        <button
          onClick={toggleMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Brand identity on mobile screens */}
        <div className="flex items-center space-x-2 lg:hidden">
          <div className="p-1.5 bg-gradient-to-tr from-sky-600 to-cyan-400 rounded-lg text-white">
            <Bot className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm text-slate-900 tracking-tight">AI Job Hunt</span>
        </div>

        {/* Desktop Search input */}
        <div className="hidden sm:block relative w-64 md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search jobs, skills, roles..."
            className="w-full pl-9 pr-4 py-1.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white text-slate-800 transition-all"
          />
        </div>
      </div>

      {/* Right: Notification Bell, Mobile Search Trigger & User Profile */}
      <div className="flex items-center space-x-1.5 sm:space-x-3">
        {/* Mobile Search Button */}
        <button 
          onClick={() => setShowSearchModal(!showSearchModal)}
          className="sm:hidden p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
          aria-label="Search"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Notification Bell */}
        <button
          className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl relative transition-colors"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full animate-ping" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full" />
        </button>

        <div className="h-5 w-px bg-slate-200 mx-1 hidden sm:block" />

        {/* User Profile Button & Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsOpen((open) => !open)}
            className="flex items-center space-x-2 p-1 rounded-xl hover:bg-slate-100 border border-transparent hover:border-slate-200 transition-all text-left"
            aria-expanded={isOpen}
            aria-haspopup="menu"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-900 text-white flex items-center justify-center font-medium text-xs sm:text-sm shadow-xs ring-2 ring-sky-500/20">
              <User className="w-4 h-4 text-sky-400" />
            </div>
            <div className="hidden md:block max-w-36">
              <p className="text-xs font-bold text-slate-900 leading-tight truncate">
                {currentUser?.name || 'Job Candidate'}
              </p>
              <p className="text-[10px] text-slate-500 font-medium truncate">
                {currentUser?.email || 'Candidate Profile'}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
          </button>

          {isOpen && (
            <div
              className="absolute right-0 top-full mt-2 w-56 sm:w-64 bg-white rounded-2xl shadow-xl border border-slate-200/90 p-2 z-50 divide-y divide-slate-100 animate-in fade-in slide-in-from-top-2 duration-150"
              role="menu"
            >
              <div className="px-3 py-2">
                <p className="text-xs font-bold text-slate-900 truncate">
                  {currentUser?.name || 'Job Candidate'}
                </p>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">
                  {currentUser?.email}
                </p>
                {currentUser?.is_admin && (
                  <span className="mt-1.5 inline-block text-[9px] font-extrabold px-2 py-0.5 bg-sky-100 text-sky-800 rounded-full">
                    System Admin
                  </span>
                )}
              </div>

              <div className="py-1">
                <a
                  href="/login"
                  className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-sky-600 transition-colors"
                  role="menuitem"
                >
                  <KeyRound className="w-4 h-4 text-slate-400" />
                  <span>Change password</span>
                </a>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2.5 w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                  role="menuitem"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Floating Search Input Dropdown */}
      {showSearchModal && (
        <div className="sm:hidden absolute top-full left-0 right-0 bg-white border-b border-slate-200 p-3 shadow-lg z-40 animate-in slide-in-from-top-2 duration-150">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              placeholder="Search jobs, skills, companies..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800"
            />
          </div>
        </div>
      )}
    </header>
  );
}
