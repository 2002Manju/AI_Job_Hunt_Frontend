"use client";

import { useState, useEffect } from 'react';
import { Briefcase, Building2, MapPin, ExternalLink, Trash2, CheckCircle, Clock, Search, BookmarkCheck, FileText } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface SavedJob {
  id: string;
  user_id: string;
  job_id: string;
  status: string;
  notes: string | null;
  created_at: string;
  job_title: string;
  job_company: string;
  job_location: string;
  job_url: string;
  job_source_id: string;
  job_is_remote: boolean;
}

const STATUS_OPTIONS = [
  { id: 'saved', label: 'Saved', color: 'bg-amber-100 text-amber-800 border-amber-300' },
  { id: 'applied', label: 'Applied', color: 'bg-blue-100 text-blue-800 border-blue-300' },
  { id: 'interviewing', label: 'Interviewing', color: 'bg-purple-100 text-purple-800 border-purple-300' },
  { id: 'offered', label: 'Offered', color: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  { id: 'rejected', label: 'Rejected', color: 'bg-rose-100 text-rose-800 border-rose-300' },
];

export default function ApplicationsPage() {
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  const fetchSavedJobs = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/saved-jobs`);
      const data = await res.json();
      if (data.items) {
        setSavedJobs(data.items);
      }
    } catch (e) {
      console.error("Failed to fetch saved jobs:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/saved-jobs/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setSavedJobs(prev => prev.map(job => job.id === id ? { ...job, status: newStatus } : job));
      }
    } catch (e) {
      console.error("Failed to update status:", e);
    }
  };

  const handleDeleteSavedJob = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/saved-jobs/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setSavedJobs(prev => prev.filter(job => job.id !== id));
      }
    } catch (e) {
      console.error("Failed to delete saved job:", e);
    }
  };

  const filteredJobs = savedJobs.filter(job => {
    if (statusFilter !== 'ALL' && job.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const titleMatch = (job.job_title || '').toLowerCase().includes(q);
      const companyMatch = (job.job_company || '').toLowerCase().includes(q);
      if (!titleMatch && !companyMatch) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Saved Jobs & Application Tracker</h1>
          <p className="text-sm text-slate-500">Manage saved matched jobs, track application statuses, and access quick apply links</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200">
            {savedJobs.length} Total Saved
          </span>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved jobs by title or company..."
            className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-700"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shrink-0 ${
              statusFilter === 'ALL'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Statuses
          </button>
          {STATUS_OPTIONS.map(opt => (
            <button
              key={opt.id}
              onClick={() => setStatusFilter(opt.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shrink-0 ${
                statusFilter === opt.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 text-sm">
          Loading saved jobs...
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs space-y-3">
          <BookmarkCheck className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-semibold text-slate-800">No Saved Jobs Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {savedJobs.length === 0 
              ? "You haven't saved any matched jobs yet. Go to Job Matches and click 'Save' on job listings to track them here!"
              : "No jobs match your current search/filter."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredJobs.map((item) => {
            const currentStatusObj = STATUS_OPTIONS.find(s => s.id === item.status) || STATUS_OPTIONS[0];

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-3.5 sm:gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md">
                      {item.job_source_id || 'Portal'}
                    </span>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${currentStatusObj.color}`}>
                      {currentStatusObj.label}
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                    {item.job_title || 'Untitled Job'}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 font-medium">
                    <div className="flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{item.job_company || 'Company'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{item.job_location || 'Location'}</span>
                    </div>
                    <div className="flex items-center gap-1 text-slate-400 text-[11px]">
                      <Clock className="w-3 h-3 shrink-0" />
                      <span>Saved {new Date(item.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                {/* Actions & Status Dropdown */}
                <div className="flex items-center gap-2 w-full md:w-auto md:self-center pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                  <div className="flex-1 sm:flex-initial flex items-center gap-1.5">
                    <select
                      value={item.status}
                      onChange={(e) => handleUpdateStatus(item.id, e.target.value)}
                      className="w-full sm:w-auto px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-700 shadow-2xs"
                    >
                      {STATUS_OPTIONS.map(opt => (
                        <option key={opt.id} value={opt.id}>{opt.label}</option>
                      ))}
                    </select>
                  </div>

                  <a
                    href={item.job_url || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      if (item.status === 'saved') {
                        handleUpdateStatus(item.id, 'applied');
                      }
                    }}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-xl transition-colors shadow-2xs"
                  >
                    <span>Apply</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    onClick={() => handleDeleteSavedJob(item.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                    title="Remove from saved"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
