'use client';

import React, { useEffect, useState } from 'react';
import { Briefcase, RefreshCw, Search, MapPin, Building2, ExternalLink, Sparkles, CheckCircle2, DollarSign, Tag, Check, AlertCircle, FileText, Award } from 'lucide-react';

interface ResumeItem {
  id: string;
  filename: string;
  file_type: string;
  uploaded_at: string;
}

interface ScoreBreakdown {
  technical_skill_score: number;
  role_score: number;
  experience_score: number;
  seniority_score: number;
  location_score: number;
  domain_score: number;
  education_score: number;
  total_score: number;
}

interface JobMatchItem {
  id: string;
  job_id: string;
  resume_id: string;
  match_score: number;
  classification: string;
  recommendation: string;
  fit_reason: string;
  matched_skills: string[];
  missing_skills: string[];
  score_breakdown: ScoreBreakdown;
  job: {
    id: string;
    source_id: string;
    title: string;
    company: string;
    location: string;
    is_remote: boolean;
    job_type: string;
    description: string;
    skills_required: string[];
    application_url: string;
    posted_at?: string;
  };
}

export default function JobsPage() {
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const [matches, setMatches] = useState<JobMatchItem[]>([]);
  const [totalMatches, setTotalMatches] = useState(0);

  const [loading, setLoading] = useState(true);
  const [matching, setMatching] = useState(false);
  const [matchSuccess, setMatchSuccess] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [remoteFilter, setRemoteFilter] = useState('ALL');

  const fetchResumes = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/v1/resumes');
      if (res.ok) {
        const data = await res.json();
        setResumes(data.items || []);
        if (data.items && data.items.length > 0) {
          setSelectedResumeId(data.items[0].id);
          fetchMatchesForResume(data.items[0].id);
        } else {
          setLoading(false);
        }
      }
    } catch (err) {
      console.error('Failed to fetch resumes', err);
      setLoading(false);
    }
  };

  const fetchMatchesForResume = async (resId: string) => {
    if (!resId) return;
    setLoading(true);
    try {
      const url = `http://localhost:8000/api/v1/matching/results/${resId}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setMatches(data.items || []);
        setTotalMatches(data.total || 0);
      }
    } catch (err) {
      console.error('Failed to fetch job matches', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const handleSelectResumeChange = (resId: string) => {
    setSelectedResumeId(resId);
    if (resId) {
      fetchMatchesForResume(resId);
    }
  };

  const handleRunMatchingEngine = async () => {
    if (!selectedResumeId) {
      alert('Please select an uploaded resume first.');
      return;
    }
    setMatching(true);
    setMatchSuccess(null);
    try {
      const res = await fetch(`http://localhost:8000/api/v1/matching/calculate/${selectedResumeId}`, {
        method: 'POST'
      });
      if (res.ok) {
        const data = await res.json();
        const selResume = resumes.find(r => r.id === selectedResumeId);
        setMatchSuccess(`Successfully evaluated ${data.total_jobs_evaluated} jobs against ${selResume?.filename || 'selected resume'}!`);
        fetchMatchesForResume(selectedResumeId);
        setTimeout(() => setMatchSuccess(null), 5000);
      } else {
        const errData = await res.json();
        alert(`Matching engine error: ${errData.detail || 'Failed'}`);
      }
    } catch (err) {
      alert('Error connecting to backend AI matching engine.');
    } finally {
      setMatching(false);
    }
  };

  const activeResumeObj = resumes.find(r => r.id === selectedResumeId);

  // Client-side search and remote filtering
  const filteredMatches = matches.filter(m => {
    if (remoteFilter === 'REMOTE_ONLY' && !m.job.is_remote) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchTitle = m.job.title.toLowerCase().includes(q);
      const matchComp = m.job.company.toLowerCase().includes(q);
      const matchSkill = m.matched_skills.some(s => s.toLowerCase().includes(q));
      if (!matchTitle && !matchComp && !matchSkill) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AI Job Matches</h1>
          <p className="text-sm text-slate-500">Real-time opportunities scored & ranked by AI for your selected resume profile</p>
        </div>

        <button
          onClick={handleRunMatchingEngine}
          disabled={matching || !selectedResumeId}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm disabled:opacity-50"
        >
          <Sparkles className={`w-4 h-4 ${matching ? 'animate-spin' : ''}`} />
          <span>{matching ? 'Running AI Engine...' : 'Re-Run AI Matcher'}</span>
        </button>
      </div>

      {/* Select AI-Analyzed Resume Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 rounded-xl p-5 text-white shadow-md space-y-3 border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs uppercase tracking-wider">
              <Award className="w-4 h-4" />
              Target AI-Analyzed Candidate Resume
            </div>
            <h2 className="text-sm font-semibold text-slate-100">Select a resume to evaluate and view personalized AI-scored job matches</h2>
          </div>

          <div className="flex items-center gap-2.5">
            <select
              value={selectedResumeId}
              onChange={(e) => handleSelectResumeChange(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-white text-xs font-semibold px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              {resumes.length === 0 ? (
                <option value="">No resumes uploaded yet</option>
              ) : (
                resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    📄 {r.filename} ({new Date(r.uploaded_at).toLocaleDateString()})
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        {activeResumeObj && (
          <div className="pt-2 flex items-center justify-between text-xs text-slate-300 border-t border-slate-800">
            <span>Showing AI Job Matches Scored For: <strong className="text-white font-bold">📄 {activeResumeObj.filename}</strong></span>
            <span className="text-indigo-300 font-semibold">{totalMatches} Matched Opportunities</span>
          </div>
        )}

        {matchSuccess && (
          <div className="flex items-center gap-2 bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs px-3 py-1.5 rounded-lg animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            {matchSuccess}
          </div>
        )}
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3 md:space-y-0 md:flex md:items-center md:justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search matched job titles, companies, or skills..."
            className="w-full pl-10 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: 'ALL', label: 'All Matched Jobs' },
            { id: 'REMOTE_ONLY', label: 'Remote Only' }
          ].map((mode) => (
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

      {/* Job Matches Grid / List */}
      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400 text-sm">
          Running AI job matching engine for selected resume...
        </div>
      ) : filteredMatches.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-sm space-y-3">
          <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-semibold text-slate-800">No Job Matches Exceeding Threshold</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Click <strong>"Re-Run AI Matcher"</strong> or lower your Match Score Threshold on the Preferences page to view more opportunities!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Showing top {filteredMatches.length} AI-matched opportunities</span>
            <span>Sorted by Match Score (Highest First)</span>
          </div>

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
                          <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-100 px-2 py-0.5 rounded-full">
                            {job.source_id}
                          </span>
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
                          <Check className="w-3 h-3 text-emerald-600" /> Matched Candidate Skills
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

                    {/* Missing Skills */}
                    {m.missing_skills && m.missing_skills.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-wider">
                          <AlertCircle className="w-3 h-3 text-amber-500" /> Missing / Preferred Skills
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {m.missing_skills.slice(0, 4).map((skill, i) => (
                            <span key={i} className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      Evaluated for 📄 {activeResumeObj?.filename || 'Resume'}
                    </span>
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
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
