"use client";

import { useState, useEffect, useCallback } from 'react';
import { Briefcase, Sparkles, Building2, MapPin, ExternalLink, RefreshCw, Check, Filter, Search, Bookmark, BookmarkCheck, CheckCircle2 } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface ResumeItem {
  id: string;
  filename: string;
}

interface JobItem {
  id: string;
  source_id: string;
  title: string;
  company: string;
  location: string;
  is_remote: boolean;
  job_type: string;
  description: string;
  skills_required: string[];
  posted_at: string;
  application_url: string;
}

interface MatchItem {
  id: string;
  job_id: string;
  resume_id: string;
  overall_score: number;
  match_score: number;
  classification: string;
  recommendation: string;
  fit_reason: string;
  matched_skills: string[];
  missing_skills: string[];
  job: JobItem;
}

const PORTALS = [
  { id: 'all', name: 'All Portals', color: 'bg-slate-800 text-white', badge: 'bg-slate-100 text-slate-800 border-slate-200' },
  { id: 'naukri', name: 'Naukri.com', color: 'bg-emerald-600 text-white', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  { id: 'linkedin', name: 'LinkedIn', color: 'bg-sky-600 text-white', badge: 'bg-sky-50 text-sky-800 border-sky-200' },
  { id: 'indeed', name: 'Indeed', color: 'bg-purple-600 text-white', badge: 'bg-purple-50 text-purple-800 border-purple-200' },
  { id: 'foundit', name: 'Foundit', color: 'bg-rose-600 text-white', badge: 'bg-rose-50 text-rose-800 border-rose-200' },
];

export default function JobsPage() {
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [activeResumeId, setActiveResumeId] = useState<string>('');
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPortal, setSelectedPortal] = useState('all');
  const [remoteFilter, setRemoteFilter] = useState('ALL');
  const [savedJobIds, setSavedJobIds] = useState<Record<string, string>>({});

  const fetchSavedJobs = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/saved-jobs`);
      const data = await res.json();
      if (data.items) {
        const map: Record<string, string> = {};
        data.items.forEach((item: { job_id: string; id: string }) => {
          map[item.job_id] = item.id;
        });
        setSavedJobIds(map);
      }
    } catch (e) {
      console.error("Failed to fetch saved jobs:", e);
    }
  }, []);

  useEffect(() => {
    fetchResumes();
    fetchSavedJobs();
  }, [fetchSavedJobs]);

  const handleToggleSave = async (jobId: string) => {
    const existingSavedId = savedJobIds[jobId];
    if (existingSavedId) {
      // Delete
      try {
        await fetch(`${API_BASE_URL}/api/v1/saved-jobs/${existingSavedId}`, { method: 'DELETE' });
        setSavedJobIds(prev => {
          const next = { ...prev };
          delete next[jobId];
          return next;
        });
      } catch (e) {
        console.error("Failed to unsave job:", e);
      }
    } else {
      // Save
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/saved-jobs`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ job_id: jobId })
        });
        const data = await res.json();
        if (data.id) {
          setSavedJobIds(prev => ({ ...prev, [jobId]: data.id }));
        }
      } catch (e) {
        console.error("Failed to save job:", e);
      }
    }
  };

  useEffect(() => {
    if (activeResumeId) {
      fetchMatches(activeResumeId);
    }
  }, [activeResumeId]);

  const fetchResumes = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/resumes`);
      const data = await res.json();
      if (data.items && data.items.length > 0) {
        setResumes(data.items);
        setActiveResumeId(data.items[0].id);
      }
    } catch (e) {
      console.error("Failed to load resumes:", e);
    }
  };

  const fetchMatches = async (resumeId: string) => {
    setLoading(true);
    try {
      // Step 1: Trigger the matching engine (calculate scores)
      await fetch(`${API_BASE_URL}/api/v1/matching/calculate/${resumeId}`, { method: 'POST' });

      // Step 2: Fetch the computed match results
      const res = await fetch(`${API_BASE_URL}/api/v1/matching/results/${resumeId}`);
      const data = await res.json();
      if (data.items) {
        setMatches(data.items);
      }
    } catch (e) {
      console.error("Failed to run matching:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleSyncJobs = async () => {
    setSyncing(true);
    try {
      const url = selectedPortal === 'all' 
        ? `${API_BASE_URL}/api/v1/jobs/sync` 
        : `${API_BASE_URL}/api/v1/jobs/sync?source_id=${selectedPortal}`;
      await fetch(url, { method: 'POST' });
      if (activeResumeId) {
        await fetchMatches(activeResumeId);
      }
    } catch (e) {
      console.error("Sync failed:", e);
    } finally {
      setSyncing(false);
    }
  };

  const getPortalBadge = (sourceId: string) => {
    const src = (sourceId || '').toLowerCase();
    if (src.includes('naukri')) {
      return <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">Naukri</span>;
    }
    if (src.includes('linkedin')) {
      return <span className="text-[10px] font-bold uppercase tracking-wider text-sky-800 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-full">LinkedIn</span>;
    }
    if (src.includes('indeed')) {
      return <span className="text-[10px] font-bold uppercase tracking-wider text-purple-800 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-full">Indeed</span>;
    }
    if (src.includes('foundit')) {
      return <span className="text-[10px] font-bold uppercase tracking-wider text-rose-800 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">Foundit</span>;
    }
    return <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">{sourceId}</span>;
  };

  const filteredMatches = matches.filter(m => {
    const job = m.job;
    const src = (job.source_id || '').toLowerCase();

    // 1. Portal Filter
    if (selectedPortal !== 'all' && !src.includes(selectedPortal)) {
      return false;
    }

    // 2. Search Query Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const titleMatch = job.title.toLowerCase().includes(q);
      const companyMatch = job.company.toLowerCase().includes(q);
      const skillMatch = job.skills_required?.some(s => s.toLowerCase().includes(q));
      if (!titleMatch && !companyMatch && !skillMatch) return false;
    }

    // 3. Remote Filter
    if (remoteFilter === 'REMOTE_ONLY' && !job.is_remote) return false;
    if (remoteFilter === 'ONSITE' && job.is_remote) return false;

    return true;
  });

  const activeResumeObj = resumes.find(r => r.id === activeResumeId);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">AI Job Match Feed</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Live matched job listings from Naukri, LinkedIn, Indeed, and Foundit</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
          {/* Target Resume Dropdown */}
          <div className="flex items-center space-x-2 flex-1 sm:flex-initial">
            <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">Resume:</span>
            <select
              value={activeResumeId}
              onChange={(e) => setActiveResumeId(e.target.value)}
              className="w-full sm:w-auto px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-700 shadow-xs"
            >
              {resumes.map(r => (
                <option key={r.id} value={r.id}>{r.filename}</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleSyncJobs}
            disabled={syncing || loading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50 shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Fetching Live Jobs...' : 'Fetch & Sync Jobs'}</span>
          </button>
        </div>
      </div>

      {/* PORTAL SELECTOR FILTER ROW */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 space-y-2.5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-sky-600" />
            Portal Filter
          </span>
          <span className="text-xs font-semibold text-slate-500">
            {filteredMatches.length} matching jobs
          </span>
        </div>

        {/* Horizontal scrollable portal pills on mobile with no-scrollbar */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap">
          {PORTALS.map(portal => (
            <button
              key={portal.id}
              onClick={() => setSelectedPortal(portal.id)}
              className={`whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-2xs shrink-0 ${
                selectedPortal === portal.id
                  ? `${portal.color} shadow-sm ring-2 ring-offset-1 ring-slate-400`
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {portal.name}
            </button>
          ))}
        </div>
      </div>

      {/* Secondary Search & Remote Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, company, or skill..."
            className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-700"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          {[
            { id: 'ALL', label: 'All Modes' },
            { id: 'REMOTE_ONLY', label: 'Remote Only' },
            { id: 'ONSITE', label: 'Onsite / Hybrid' }
          ].map(mode => (
            <button
              key={mode.id}
              onClick={() => setRemoteFilter(mode.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                remoteFilter === mode.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Job Matches Grid */}
      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400 text-sm">
          Running AI job matching engine for selected resume...
        </div>
      ) : filteredMatches.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-sm space-y-3">
          <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-semibold text-slate-800">No Job Matches Found for Selected Portal Filter</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try selecting <strong>&quot;All Portals&quot;</strong> or click <strong>&quot;Fetch &amp; Sync Jobs&quot;</strong> to fetch fresh listings from {selectedPortal.toUpperCase()}!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMatches.map((m) => {
              const job = m.job;

              return (
                <div
                  key={m.id}
                  className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-all space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    {/* Top Row: Company & Match Score Badge */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          {/* Portal Credit Badge */}
                          {getPortalBadge(job.source_id)}

                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            m.recommendation === 'APPLY_NOW'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-indigo-100 text-indigo-800'
                          }`}>
                            {m.recommendation.replace('_', ' ')}
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-slate-900 mt-1.5 hover:text-sky-600 transition-colors">
                          {job.title}
                        </h3>
                        <div className="flex items-center gap-2 text-xs font-medium text-slate-600 mt-0.5">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          <span>{job.company}</span>
                        </div>
                      </div>

                      {/* AI Match Score Badge */}
                      <div className="flex flex-col items-end">
                        <div className={`px-3 py-1 rounded-xl text-center shadow-xs ${
                          m.match_score >= 85
                            ? 'bg-emerald-600 text-white'
                            : m.match_score >= 75
                            ? 'bg-indigo-600 text-white'
                            : 'bg-amber-600 text-white'
                        }`}>
                          <span className="text-sm font-extrabold block leading-tight">{m.match_score}%</span>
                          <span className="text-[9px] font-medium opacity-90 uppercase tracking-tighter block">{m.classification}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-slate-500">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{job.location}</span>
                      </div>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${job.is_remote ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>
                        {job.is_remote ? 'Remote' : 'Onsite/Hybrid'}
                      </span>
                    </div>

                    {/* AI Reasoning Fit Box */}
                    <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-2.5 text-xs text-slate-700 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-slate-900 text-[11px]">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                        AI Fit Analysis
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        {m.fit_reason}
                      </p>
                    </div>

                    {/* Matched Skills */}
                    {m.matched_skills && m.matched_skills.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1 uppercase tracking-wider">
                          <Check className="w-3 h-3 text-emerald-600" /> Matched Skills
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {m.matched_skills.map((skill, i) => (
                            <span key={i} className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-100">
                              ✓ {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      Evaluated for {activeResumeObj?.filename || 'Resume'}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleSave(job.id)}
                        className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors ${
                          savedJobIds[job.id]
                            ? 'bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-100'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                        title={savedJobIds[job.id] ? "Saved! Click to remove" : "Save for later"}
                      >
                        {savedJobIds[job.id] ? (
                          <>
                            <BookmarkCheck className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
                            <span>Saved</span>
                          </>
                        ) : (
                          <>
                            <Bookmark className="w-3.5 h-3.5 text-slate-500" />
                            <span>Save</span>
                          </>
                        )}
                      </button>
                      <a
                        href={job.application_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white px-3.5 py-1.5 rounded-lg transition-colors shadow-xs"
                      >
                        <span>Apply Listing</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
