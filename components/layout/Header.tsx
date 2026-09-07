'use client';

import { useState, useEffect } from 'react';
import { Bell, Search, User, UserPlus, Check, ChevronDown, LogOut, KeyRound } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface CandidateUser {
  id: string;
  name: string;
  email: string;
  resumes_count: number;
}

export default function Header() {
  const [users, setUsers] = useState<CandidateUser[]>([]);
  const [activeUser, setActiveUser] = useState<CandidateUser | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/users`);
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setUsers(data);
        const storedUserId = localStorage.getItem('active_user_id');
        const current = data.find((u: CandidateUser) => u.id === storedUserId) || data[0];
        setActiveUser(current);
      }
    } catch (e) {
      console.error("Failed to load candidate users:", e);
    }
  };

  const handleSwitchUser = (user: CandidateUser) => {
    setActiveUser(user);
    localStorage.setItem('active_user_id', user.id);
    setIsOpen(false);
    window.location.reload();
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('active_user_id');
    setIsOpen(false);
    window.location.href = '/login';
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-10 shadow-sm">
      {/* Search Bar */}
      <div className="relative w-80">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search jobs, skills, companies..."
          className="w-full pl-9 pr-4 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent text-slate-700"
        />
      </div>

      {/* Candidate Account Selector */}
      <div className="flex items-center space-x-4">
        <button className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg relative transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full"></span>
        </button>

        <div className="h-6 w-px bg-slate-200"></div>

        {/* Multi-Candidate Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center space-x-3 p-1.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all text-left"
          >
            <div className="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center font-medium text-sm shadow-xs">
              <User className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 leading-tight">
                {activeUser?.name || 'Job Candidate'}
              </p>
              <p className="text-[11px] text-slate-500 font-medium">
                {activeUser?.email || 'Candidate Profile'}
              </p>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>

          {/* Account Switcher Popup Menu */}
          {isOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50 space-y-1">
              <div className="px-3 py-1.5 border-b border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Switch Candidate Account
                </span>
                <span className="text-[10px] font-bold bg-sky-50 text-sky-700 px-2 py-0.5 rounded-full">
                  {users.length} Candidates
                </span>
              </div>

              <div className="max-h-52 overflow-y-auto space-y-0.5 px-1">
                {users.map(u => (
                  <button
                    key={u.id}
                    onClick={() => handleSwitchUser(u)}
                    className={`w-full text-left px-3 py-2 rounded-lg flex items-center justify-between text-xs transition-colors ${
                      activeUser?.id === u.id
                        ? 'bg-sky-50 text-sky-900 font-bold'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div>
                      <p className="font-bold">{u.name}</p>
                      <p className="text-[10px] text-slate-400">{u.email}</p>
                    </div>
                    {activeUser?.id === u.id && <Check className="w-4 h-4 text-sky-600" />}
                  </button>
                ))}
              </div>

              <div className="pt-1.5 border-t border-slate-100 px-2 space-y-0.5">
                <a
                  href="/login"
                  className="flex items-center gap-2 w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-sky-600 hover:bg-sky-50 transition-colors"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Login / Register New Password</span>
                </a>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out Account</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
