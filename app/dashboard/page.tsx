"use client";

import { useEffect, useState } from 'react';
import { Briefcase, FileCheck, CheckCircle, Sliders, ArrowUpRight, RefreshCw, MapPin, Sparkles, Activity } from 'lucide-react';
import Link from 'next/link';

interface DashboardStats {
  kpi: {
    total_resumes: number;
    total_jobs: number;
    high_matches: number;
    active_preferences: number;
  };
  top_matches: Array<{
    match_id: string;
    overall_score: number;
    match_grade: string;
    recommendation: string;
    matched_skills: string[];
    missing_skills: string[];
    ai_reasoning: string;
    resume_filename: string;
    job: {
      id: string;
      title: string;
      company: string;
      location: string;
      is_remote: boolean;
      application_url: string;
      source_id: string;
      job_type: string;
      experience_level: string;
    };
  }>;
  recent_activity: Array<{
    timestamp: string;
    title: string;
    type: string;
    details: string;
  }>;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8000/api/v1/dashboard/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (e) {
      console.error('Failed to fetch dashboard stats', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AI Job Hunt Dashboard</h1>
          <p className="text-sm text-slate-500">Live metrics & AI match insights for Bengaluru & Remote Engineering roles</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={fetchStats}
            disabled={loading}
            className="inline-flex items-center space-x-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <Link
            href="/jobs"
            className="inline-flex items-center space-x-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
          >
            <span>View All Matches</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-sky-50 text-sky-600 rounded-lg">
            <FileCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Uploaded Resumes</p>
            <p className="text-2xl font-bold text-slate-900">{stats?.kpi.total_resumes ?? 0}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Ingested Live Jobs</p>
            <p className="text-2xl font-bold text-slate-900">{stats?.kpi.total_jobs ?? 0}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">High Matches (&ge;75%)</p>
            <p className="text-2xl font-bold text-slate-900">{stats?.kpi.high_matches ?? 0}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Strategy Presets</p>
            <p className="text-2xl font-bold text-slate-900">{stats?.kpi.active_preferences ?? 0}</p>
          </div>
        </div>
      </div>

      {/* Main Grid: Top AI Matches & Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Matches Feed */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <h2 className="text-lg font-bold text-slate-900">Top AI Recommended Openings</h2>
            </div>
            <Link href="/jobs" className="text-xs font-semibold text-sky-600 hover:text-sky-700">
              View All &rarr;
            </Link>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-400 text-sm">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-sky-500" />
              Loading top matches...
            </div>
          ) : stats?.top_matches && stats.top_matches.length > 0 ? (
            <div className="space-y-4">
              {stats.top_matches.map((item) => (
                <div key={item.match_id} className="border border-slate-200 hover:border-sky-300 rounded-xl p-4 transition-all bg-slate-50/50 hover:bg-white hover:shadow-md">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-xs font-bold text-sky-700 bg-sky-100 uppercase px-2 py-0.5 rounded">
                          {item.job.source_id}
                        </span>
                        <span className="text-xs text-slate-400">Evaluated for {item.resume_filename}</span>
                      </div>
                      <h3 className="font-bold text-slate-900 text-base">{item.job.title}</h3>
                      <p className="text-xs font-medium text-slate-600">{item.job.company}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${
                        item.overall_score >= 80 ? 'bg-emerald-100 text-emerald-800' :
                        item.overall_score >= 65 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {item.overall_score}% Match
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between pt-3 border-t border-slate-200/60">
                    <div className="flex items-center text-xs text-slate-500 space-x-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{item.job.location}</span>
                    </div>

                    <a
                      href={item.job.application_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1 text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white px-3 py-1.5 rounded-md transition-colors"
                    >
                      <span>Apply Listing</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-slate-300 rounded-xl p-12 text-center bg-slate-50/50">
              <Briefcase className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <p className="font-semibold text-slate-700">No Job Matches Calculated Yet</p>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Upload your resume and visit the Jobs tab to trigger automatic AI matching.
              </p>
            </div>
          )}
        </div>

        {/* Recent Activity Feed */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-sky-600" />
            <h2 className="text-lg font-bold text-slate-900">Recent Activity</h2>
          </div>

          <div className="space-y-3">
            {stats?.recent_activity?.map((act, idx) => (
              <div key={idx} className="flex items-start space-x-3 text-xs border-b border-slate-100 pb-3 last:border-0">
                <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                  act.type === 'sync' ? 'bg-emerald-500' : 'bg-sky-500'
                }`} />
                <div>
                  <p className="font-semibold text-slate-800">{act.title}</p>
                  <p className="text-slate-500 mt-0.5">{act.details}</p>
                  <span className="text-slate-400 text-[10px] mt-1 inline-block">{act.timestamp}</span>
                </div>
              </div>
            )) ?? (
              <p className="text-xs text-slate-400">No recent activity logged.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
