"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Lock, Mail, ArrowRight, Sparkles, CheckCircle2, Bot, ShieldCheck, RefreshCw, KeyRound } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [isReset, setIsReset] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    if (isReset) {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/auth/reset-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ current_password: password, new_password: newPassword })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "Failed to reset password.");

        setSuccessMsg(data.message || "Password updated successfully! You can now log in.");
        setIsReset(false);
        setIsSignUp(false);
        setPassword('');
      } catch (err: any) {
        setError(err.message || 'Reset password failed.');
      } finally {
        setLoading(false);
      }
      return;
    }

    const endpoint = isSignUp 
      ? `${API_BASE_URL}/api/v1/auth/signup` 
      : `${API_BASE_URL}/api/v1/auth/login`;

    const payload = isSignUp 
      ? { name, email, password } 
      : { email, password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Authentication failed.");
      }

      if (data.access_token) {
        localStorage.setItem('auth_token', data.access_token);
        localStorage.setItem('active_user_id', data.user_id);
        if (data.is_admin || data.email === 'admin@jobhunt.ai') {
          router.push('/admin');
        } else {
          router.push('/dashboard');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 flex flex-col lg:flex-row font-sans">
      {/* Left Branding Hero Section */}
      <div className="lg:w-1/2 bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900 p-8 lg:p-16 flex flex-col justify-between relative overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-800">
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none"></div>

        {/* Top Logo */}
        <div className="flex items-center space-x-3 z-10">
          <div className="w-10 h-10 rounded-xl bg-sky-500 text-white flex items-center justify-center shadow-lg shadow-sky-500/30">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xl font-black text-white tracking-tight">AI Job Hunt</span>
            <span className="text-xs font-bold text-sky-400 block -mt-1 uppercase tracking-widest">Autonomous Copilot</span>
          </div>
        </div>

        {/* Hero Features */}
        <div className="my-12 lg:my-0 space-y-8 z-10 max-w-lg">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-sky-500/10 border border-sky-500/20 text-sky-300">
              <Sparkles className="w-3.5 h-3.5" />
              Candidate Portal Access
            </span>
            <h2 className="text-3xl lg:text-4xl font-extrabold text-white leading-tight">
              AI-Powered Autonomous Job Discovery for Candidates
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Upload your resume once. Our AI agent continuously scans 9+ job portals, evaluates technical skill fit, and auto-saves top matches with direct apply links.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            {[
              { title: "Multi-Portal Autonomous Scanning", desc: "Naukri, LinkedIn, Indeed, Foundit, Greenhouse, Lever, Remotive & Jobicy" },
              { title: "Deterministic AI Matching (0-100%)", desc: "Precise match scoring on Technical Skills, Experience, Location & Seniority" },
              { title: "Auto-Saved Application Tracker", desc: "Direct apply links saved to your candidate account history" }
            ].map((f, i) => (
              <div key={i} className="flex items-start space-x-3 bg-slate-900/60 border border-slate-800 p-3.5 rounded-xl">
                <CheckCircle2 className="w-5 h-5 text-sky-400 mt-0.5 shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-slate-200">{f.title}</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer info */}
        <div className="z-10 text-xs text-slate-500 flex items-center justify-between pt-6 border-t border-slate-800/80">
          <span>© 2026 AI Job Hunt Agent</span>
          <span className="flex items-center gap-1 text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" /> Secure Candidate Auth
          </span>
        </div>
      </div>

      {/* Right Standalone Auth Card Form */}
      <div className="lg:w-1/2 flex items-center justify-center p-6 lg:p-12 bg-slate-950">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl space-y-6">
          <div className="space-y-2 text-center lg:text-left">
            <h3 className="text-2xl font-black text-white tracking-tight">
              {isReset 
                ? 'Change Account Password'
                : (isSignUp ? 'Create Candidate Account' : 'Sign In to Your Account')}
            </h3>
            <p className="text-xs text-slate-400">
              {isReset 
                ? 'You must be signed in and confirm your current password'
                : (isSignUp 
                    ? 'Enter your name, email, and password to set up your profile' 
                    : 'Enter your email ID and password to access your job matches')}
            </p>
          </div>

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs p-3.5 rounded-xl font-medium">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs p-3.5 rounded-xl font-medium">
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && !isReset && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1">
                  <span>Candidate Full Name</span>
                  <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Your Full Name"
                    className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-slate-200 placeholder-slate-600"
                  />
                </div>
              </div>
            )}

            {!isReset && <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1">
                <span>Candidate Email ID</span>
                <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="enter.your.email@domain.com"
                  className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-slate-200 placeholder-slate-600"
                />
              </div>
            </div>}

            {isReset ? (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1">
                    <span>Current Password</span>
                    <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Confirm your current password"
                      className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-slate-200 placeholder-slate-600"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1">
                    <span>New Password</span>
                    <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-slate-200 placeholder-slate-600"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1">
                    <span>Password</span>
                    <span className="text-rose-500">*</span>
                  </label>
                  {!isSignUp && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsReset(true);
                        setIsSignUp(false);
                        setError('');
                        setSuccessMsg('');
                      }}
                      className="text-[11px] font-semibold text-sky-400 hover:text-sky-300 transition-colors"
                    >
                      Change Password
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={isSignUp ? 8 : undefined}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-slate-200 placeholder-slate-600"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-sky-600/20 flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
            >
              <span>
                {loading 
                  ? 'Processing...' 
                  : (isReset ? 'Change Password' : (isSignUp ? 'Create Candidate Account' : 'Sign In to Dashboard'))}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-slate-800 text-center space-y-2">
            {isReset ? (
              <button
                onClick={() => {
                  setIsReset(false);
                  setIsSignUp(false);
                  setError('');
                }}
                className="text-xs font-semibold text-sky-400 hover:text-sky-300 transition-colors"
              >
                Back to Sign In
              </button>
            ) : (
              <button
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setIsReset(false);
                  setError('');
                }}
                className="text-xs font-semibold text-sky-400 hover:text-sky-300 transition-colors"
              >
                {isSignUp 
                  ? 'Already have an account? Sign In' 
                  : "Don't have a candidate account? Register Here"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
