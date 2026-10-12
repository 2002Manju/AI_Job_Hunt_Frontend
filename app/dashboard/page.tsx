"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Briefcase, FileCheck, CheckCircle, Sliders, ArrowUpRight, Sparkles, Activity, RefreshCw, MapPin, BarChart3, Database, ShieldCheck, Send } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface DashboardStats {
  kpi: {
    total_resumes: number;
    total_jobs: number;
    high_matches: number;
    active_preferences: number;
  };
  portal_counts?: {
    naukri: number;
    linkedin: number;
    indeed: number;
    greenhouse?: number;
    lever?: number;
    wellfound?: number;
    foundit: number;
    direct?: number;
  };
  api_usage?: {
    rapidapi_calls_used: number;
    rapidapi_limit: number;
    rapidapi_remaining: number;
    naukri_api_calls: number;
    linkedin_api_calls: number;
    indeed_api_calls: number;
    foundit_api_calls: number;
    wellfound_calls?: number;
    jsearch_api_calls?: number;
  };
  top_matches: Array<{
    match_id: string;
    overall_score: number;
    resume_filename: string;
    job: {
      title: string;
      company: string;
      location: string;
      source_id: string;
      application_url: string;
    };
  }>;
  recent_activity: Array<{
    title: string;
    details: string;
    timestamp: string;
    type: string;
    breakdown?: {
      naukri: number;
      linkedin: number;
      indeed: number;
      foundit: number;
    };
  }>;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/dashboard/stats`);
      const data = await res.json();
      if (data.status === 'success') {
        setStats({
          kpi: {
            total_resumes: data.stats?.total_resumes ?? 0,
            total_jobs: data.stats?.total_jobs ?? 0,
            high_matches: data.stats?.high_matches ?? 0,
            active_preferences: data.stats?.preference_presets ?? 0,
          },
          portal_counts: data.portal_counts,
          api_usage: data.api_usage,
          top_matches: data.top_matches || [],
          recent_activity: data.recent_agent_runs?.map((r: any) => ({
            title: `Agent Run (${r.trigger_type})`,
            details: `Found: ${r.jobs_found} total jobs, Matched: ${r.jobs_matched}, Telegram Alerts: ${r.notifications_sent}`,
            timestamp: r.started_at ? new Date(r.started_at).toLocaleTimeString() : 'Recently',
            type: r.status === 'completed' ? 'sync' : 'agent',
            breakdown: r.portal_breakdown
          })) ?? []
        });
      }
    } catch (err) {
      console.error('Failed to load dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkRoleAndFetch();
  }, []);

  const checkRoleAndFetch = async () => {
    try {
      const uRes = await fetch(`${API_BASE_URL}/api/v1/auth/me`);
      if (uRes.ok) {
        const current = await uRes.json();
        if (current.is_admin) {
          window.location.href = '/admin';
          return;
        }
      }
    } catch (e) {
      console.error("Admin check error:", e);
    }
    fetchStats();
  };

  const usedRequests = stats?.api_usage?.rapidapi_calls_used ?? 0;
  const limitRequests = stats?.api_usage?.rapidapi_limit ?? 200;
  const remainingRequests = stats?.api_usage?.rapidapi_remaining ?? Math.max(0, limitRequests - usedRequests);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Job Hunt Control Center</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Autonomous multi-portal job search & AI matching status</p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={fetchStats}
            disabled={loading}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center space-x-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <Link
            href="/jobs"
            className="flex-1 sm:flex-initial inline-flex items-center justify-center space-x-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors shadow-xs"
          >
            <span>View All Matches</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Telegram Bot One-Click Alert Banner */}
      <div className="bg-gradient-to-r from-sky-900 via-slate-900 to-sky-950 p-4 sm:p-5 rounded-2xl border border-sky-800/60 shadow-md text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="flex items-start sm:items-center space-x-3.5 z-10">
          <div className="p-2.5 sm:p-3 bg-sky-500/20 text-sky-400 rounded-xl border border-sky-400/30 shrink-0">
            <Send className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h3 className="font-bold text-sm sm:text-base text-slate-100">Telegram Instant Job Alerts</h3>
              <span className="text-[10px] font-bold bg-sky-500/30 text-sky-300 border border-sky-400/40 px-2 py-0.5 rounded-full">
                Bot: @jobsignal_ai_bot
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              Receive high-matching job alerts directly on your Telegram phone app tailored to your resume skills
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 z-10 w-full md:w-auto">
          <a
            href="https://t.me/jobsignal_ai_bot"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full md:w-auto inline-flex items-center justify-center space-x-2 bg-sky-500 hover:bg-sky-400 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-all shadow-md shadow-sky-500/20"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Connect & Join Bot on Telegram</span>
          </a>
        </div>
      </div>

      {/* KPI Metrics Grid (2x2 on mobile, 4 columns on desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center space-x-3 sm:space-x-4">
          <div className="p-2.5 sm:p-3 bg-sky-50 text-sky-600 rounded-xl shrink-0">
            <FileCheck className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">Uploaded Resumes</p>
            <p className="text-lg sm:text-2xl font-bold text-slate-900">{stats?.kpi.total_resumes ?? 0}</p>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center space-x-3 sm:space-x-4">
          <div className="p-2.5 sm:p-3 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
            <Briefcase className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">Ingested Live Jobs</p>
            <p className="text-lg sm:text-2xl font-bold text-slate-900">{stats?.kpi.total_jobs ?? 0}</p>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center space-x-3 sm:space-x-4">
          <div className="p-2.5 sm:p-3 bg-indigo-50 text-indigo-600 rounded-xl shrink-0">
            <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">High Matches (&ge;75%)</p>
            <p className="text-lg sm:text-2xl font-bold text-slate-900">{stats?.kpi.high_matches ?? 0}</p>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center space-x-3 sm:space-x-4">
          <div className="p-2.5 sm:p-3 bg-purple-50 text-purple-600 rounded-xl shrink-0">
            <Sliders className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">Active Presets</p>
            <p className="text-lg sm:text-2xl font-bold text-slate-900">{stats?.kpi.active_preferences ?? 0}</p>
          </div>
        </div>
      </div>

      {/* PORTAL & API USAGE TRACKER WIDGET */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Portal Distribution Breakdown */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <Database className="w-5 h-5 text-sky-600" />
              <h2 className="text-base font-bold text-slate-900">Portal Job Breakdown</h2>
            </div>
            <span className="text-xs font-semibold text-slate-500">8 Connected Sources</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-sky-50/60 border border-sky-100 p-2.5 rounded-lg text-center">
              <span className="text-[11px] font-bold text-sky-800 uppercase block">Naukri</span>
              <span className="text-lg font-extrabold text-sky-900">{stats?.portal_counts?.naukri ?? 0}</span>
              <span className="text-[9px] text-sky-600 block">Listings</span>
            </div>

            <div className="bg-blue-50/60 border border-blue-100 p-2.5 rounded-lg text-center">
              <span className="text-[11px] font-bold text-blue-800 uppercase block">LinkedIn</span>
              <span className="text-lg font-extrabold text-blue-900">{stats?.portal_counts?.linkedin ?? 0}</span>
              <span className="text-[9px] text-blue-600 block">Listings</span>
            </div>

            <div className="bg-indigo-50/60 border border-indigo-100 p-2.5 rounded-lg text-center">
              <span className="text-[11px] font-bold text-indigo-800 uppercase block">Indeed</span>
              <span className="text-lg font-extrabold text-indigo-900">{stats?.portal_counts?.indeed ?? 0}</span>
              <span className="text-[9px] text-indigo-600 block">Listings</span>
            </div>

            <div className="bg-rose-50/60 border border-rose-100 p-2.5 rounded-lg text-center">
              <span className="text-[11px] font-bold text-rose-800 uppercase block">Foundit</span>
              <span className="text-lg font-extrabold text-rose-900">{stats?.portal_counts?.foundit ?? 0}</span>
              <span className="text-[9px] text-rose-600 block">Listings</span>
            </div>

            <div className="bg-emerald-50/60 border border-emerald-100 p-2.5 rounded-lg text-center">
              <span className="text-[11px] font-bold text-emerald-800 uppercase block">Greenhouse</span>
              <span className="text-lg font-extrabold text-emerald-900">{stats?.portal_counts?.greenhouse ?? 0}</span>
              <span className="text-[9px] text-emerald-600 block">Listings</span>
            </div>

            <div className="bg-teal-50/60 border border-teal-100 p-2.5 rounded-lg text-center">
              <span className="text-[11px] font-bold text-teal-800 uppercase block">Lever</span>
              <span className="text-lg font-extrabold text-teal-900">{stats?.portal_counts?.lever ?? 0}</span>
              <span className="text-[9px] text-teal-600 block">Listings</span>
            </div>

            <div className="bg-amber-50/60 border border-amber-100 p-2.5 rounded-lg text-center">
              <span className="text-[11px] font-bold text-amber-800 uppercase block">Wellfound</span>
              <span className="text-lg font-extrabold text-amber-900">{stats?.portal_counts?.wellfound ?? 0}</span>
              <span className="text-[9px] text-amber-600 block">Startup Jobs</span>
            </div>

            <div className="bg-violet-50/60 border border-violet-100 p-2.5 rounded-lg text-center">
              <span className="text-[11px] font-bold text-violet-800 uppercase block">Direct ATS</span>
              <span className="text-lg font-extrabold text-violet-900">{stats?.portal_counts?.direct ?? 6}</span>
              <span className="text-[9px] text-violet-600 block">Career Portals</span>
            </div>
          </div>
        </div>

        {/* API Usage & Counter Tracker */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900">RapidAPI Quota Tracker</h2>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-600" /> {remainingRequests} Remaining
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-600">Used: {usedRequests} calls</span>
                <span className="text-indigo-700 font-bold">Remaining: {remainingRequests} / {limitRequests}</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-sky-500 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (usedRequests / limitRequests) * 100)}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/60 flex justify-between items-center">
                <span className="text-slate-600 font-semibold text-xs">Naukri Calls:</span>
                <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-xs border border-emerald-100">{stats?.api_usage?.naukri_api_calls ?? 0}</span>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/60 flex justify-between items-center">
                <span className="text-slate-600 font-semibold text-xs">LinkedIn Calls:</span>
                <span className="font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded text-xs border border-sky-100">{stats?.api_usage?.linkedin_api_calls ?? 0}</span>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/60 flex justify-between items-center">
                <span className="text-slate-600 font-semibold text-xs">Indeed (JSearch):</span>
                <span className="font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded text-xs border border-purple-100">{stats?.api_usage?.indeed_api_calls ?? stats?.api_usage?.jsearch_api_calls ?? 0}</span>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/60 flex justify-between items-center">
                <span className="text-slate-600 font-semibold text-xs">Foundit Calls:</span>
                <span className="font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded text-xs border border-rose-100">{stats?.api_usage?.foundit_api_calls ?? 0}</span>
              </div>
            </div>

            {/* Direct & ATS Free Connectors */}
            <div className="p-2.5 bg-gradient-to-r from-emerald-50/80 via-teal-50/60 to-amber-50/80 border border-emerald-200/60 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs">
              <div className="flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
                <span className="font-bold text-slate-700 text-[11px]">Free ATS & Startup Connectors:</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="bg-white/90 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-200 shadow-2xs">Wellfound: Unlimited Free</span>
                <span className="bg-white/90 text-teal-800 text-[10px] font-bold px-2 py-0.5 rounded border border-teal-200 shadow-2xs">Greenhouse & Lever: Direct Free</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Autonomous Agent Runs with Portal Breakdown */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-sky-600" />
            <h2 className="text-base font-bold text-slate-900">Recent Agent Runs & Portal Search Breakdown</h2>
          </div>
          <span className="text-xs text-slate-400">Shows exact jobs searched per portal</span>
        </div>

        <div className="space-y-4">
          {stats?.recent_activity?.map((act, idx) => (
            <div key={idx} className="border border-slate-200/80 rounded-xl p-4 bg-slate-50/50 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${
                    act.type === 'sync' ? 'bg-emerald-500' : 'bg-sky-500'
                  }`} />
                  <span className="font-bold text-slate-900 text-sm">{act.title}</span>
                </div>
                <span className="text-slate-400 text-xs">{act.timestamp}</span>
              </div>

              <p className="text-xs text-slate-600">{act.details}</p>

              {/* Portal-by-Portal Search Breakdown Badges */}
              {act.breakdown && (
                <div className="pt-2 border-t border-slate-200/60 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Searched By Portal:</span>
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded font-semibold text-[11px]">
                    🟢 Naukri: {act.breakdown.naukri}
                  </span>
                  <span className="px-2 py-0.5 bg-sky-50 text-sky-800 border border-sky-200 rounded font-semibold text-[11px]">
                    🔵 LinkedIn: {act.breakdown.linkedin}
                  </span>
                  <span className="px-2 py-0.5 bg-purple-50 text-purple-800 border border-purple-200 rounded font-semibold text-[11px]">
                    🟣 Indeed: {act.breakdown.indeed}
                  </span>
                  <span className="px-2 py-0.5 bg-rose-50 text-rose-800 border border-rose-200 rounded font-semibold text-[11px]">
                    🔴 Foundit: {act.breakdown.foundit}
                  </span>
                </div>
              )}
            </div>
          )) ?? (
            <p className="text-xs text-slate-400">No recent activity logged.</p>
          )}
        </div>
      </div>
    </div>
  );
}
