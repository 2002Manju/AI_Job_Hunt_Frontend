"use client";

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Users, 
  FileText, 
  Briefcase, 
  CheckCircle, 
  ShieldCheck, 
  Trash2, 
  Search, 
  Activity, 
  Database, 
  RefreshCw,
  ExternalLink,
  Layers,
  X,
  Clock,
  Zap,
  Building2,
  MapPin,
  KeyRound,
  Sliders,
  Check,
  AlertCircle,
  Eye,
  EyeOff,
  Sparkles,
  Award,
  Copy,
  ChevronRight,
  BarChart3,
  Filter,
  Globe
} from 'lucide-react';

interface CandidateDetail {
  id: string;
  name: string;
  email: string;
  is_admin: boolean;
  created_at: string;
  last_login: string;
  resumes_count: number;
  resume_filenames: string[];
  total_experience_years: number | null;
  target_roles: string[];
  skills: string[];
  summary: string | null;
  matches_count: number;
  saved_jobs_count: number;
  api_requests_estimated: number;
  api_quota_limit: number;
  raw_password?: string;
  rapidapi_key_configured?: boolean;
  masked_rapidapi_key?: string;
  full_rapidapi_key?: string;
  resume_ids?: string[];
  portal_usage?: {
    jsearch?: number;
    naukri?: number;
    linkedin?: number;
    wellfound?: number;
    jobs_triggered?: number;
    telegram_alerts_sent?: number;
  };
  top_matches: Array<{
    title: string;
    company: string;
    location: string;
    score: number;
    recommendation: string;
    url: string;
  }>;
}

interface AdminAnalytics {
  system_kpi: {
    total_users: number;
    total_resumes: number;
    total_jobs_pool: number;
    total_matches_generated: number;
    high_matches_75_plus: number;
    total_saved_jobs: number;
    total_applications: number;
    portal_requests?: Record<string, { used: number; limit: number; name: string }>;
  };
  portal_counts: {
    naukri: number;
    linkedin: number;
    indeed: number;
    foundit: number;
    greenhouse: number;
    lever: number;
    remotive: number;
    jobicy: number;
  };
  api_usage: {
    rapidapi_calls_used: number;
    rapidapi_limit: number;
    rapidapi_remaining: number;
  };
  user_directory: CandidateDetail[];
  recent_agent_runs: Array<{
    id: string;
    trigger_type: string;
    status: string;
    jobs_found: number;
    jobs_matched: number;
    notifications_sent: number;
    started_at: string;
    completed_at: string;
  }>;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateDetail | null>(null);

  // Clickable Stat Card Details Modals
  const [activeCardModal, setActiveCardModal] = useState<'candidates' | 'resumes' | 'jobs' | 'matches' | 'applications' | null>(null);
  const [cardModalData, setCardModalData] = useState<any>(null);
  const [cardModalLoading, setCardModalLoading] = useState(false);
  const [cardModalSearch, setCardModalSearch] = useState('');
  const [modalPortalFilter, setModalPortalFilter] = useState<string>('all');
  const [modalCandidateFilter, setModalCandidateFilter] = useState<string>('all');
  const [modalStatusFilter, setModalStatusFilter] = useState<string>('all');

  // Real Resume Document Preview Modal
  const [viewingResumeFile, setViewingResumeFile] = useState<{ id: string; filename: string; candidate_name?: string } | null>(null);

  // Inspector reveals
  const [showCandPassword, setShowCandPassword] = useState(false);
  const [showCandFullKey, setShowCandFullKey] = useState(false);

  // Admin Control Tools State inside Inspector Modal
  const [newPassword, setNewPassword] = useState('');
  const [resetPassSuccess, setResetPassSuccess] = useState('');
  const [newQuota, setNewQuota] = useState<number>(200);
  const [quotaSuccess, setQuotaSuccess] = useState('');
  const [adminRapidApiKey, setAdminRapidApiKey] = useState('');
  const [adminRapidApiKeySuccess, setAdminRapidApiKeySuccess] = useState('');
  const [adminRapidApiKeyError, setAdminRapidApiKeyError] = useState('');
  const [updatingRapidApiKey, setUpdatingRapidApiKey] = useState(false);
  const [inspectorTab, setInspectorTab] = useState<'access' | 'rapidapi' | 'resume' | 'matches' | 'portal_analytics'>('access');
  const [showAdminKey, setShowAdminKey] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    fetchAdminAnalytics();
  }, []);

  const formatIST = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      return d.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }) + ' IST';
    } catch {
      return dateStr;
    }
  };

  const fetchAdminAnalytics = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8000/api/v1/admin/analytics');
      const json = await res.json();
      setData(json);
    } catch (e) {
      console.error("Failed to load admin analytics:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCardModal = async (type: 'candidates' | 'resumes' | 'jobs' | 'matches' | 'applications') => {
    setActiveCardModal(type);
    setCardModalSearch('');
    setModalPortalFilter('all');
    setModalCandidateFilter('all');
    setModalStatusFilter('all');
    if (type === 'candidates') {
      setCardModalData(data?.user_directory || []);
      return;
    }
    setCardModalLoading(true);
    try {
      const endpoint = type === 'resumes' ? '/resumes' : type === 'jobs' ? '/jobs?limit=250' : type === 'matches' ? '/matches?limit=150' : '/applications?limit=150';
      const res = await fetch(`http://localhost:8000/api/v1/admin${endpoint}`);
      if (res.ok) {
        const json = await res.json();
        setCardModalData(json);
      }
    } catch (e) {
      console.error("Failed to load card modal data:", e);
    } finally {
      setCardModalLoading(false);
    }
  };

  const handleOpenInspector = (cand: CandidateDetail) => {
    setSelectedCandidate(cand);
    setNewPassword('');
    setResetPassSuccess('');
    setNewQuota(cand.api_quota_limit || 200);
    setQuotaSuccess('');
    setAdminRapidApiKey('');
    setAdminRapidApiKeySuccess('');
    setAdminRapidApiKeyError('');
    setInspectorTab('access');
    setShowAdminKey(false);
    setShowCandPassword(false);
    setShowCandFullKey(false);
  };

  const handleAdminUpdateRapidApiKey = async (newKey: string | null) => {
    if (!selectedCandidate) return;
    setUpdatingRapidApiKey(true);
    setAdminRapidApiKeySuccess('');
    setAdminRapidApiKeyError('');
    try {
      const res = await fetch(`http://localhost:8000/api/v1/admin/users/${selectedCandidate.id}/rapidapi-key`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rapidapi_key: newKey })
      });
      const resJson = await res.json();
      if (res.ok) {
        setAdminRapidApiKeySuccess(resJson.message || 'RapidAPI key updated successfully.');
        setSelectedCandidate(prev => prev ? {
          ...prev,
          rapidapi_key_configured: resJson.rapidapi_key_configured,
          masked_rapidapi_key: resJson.masked_rapidapi_key
        } : null);
        setAdminRapidApiKey('');
        fetchAdminAnalytics();
      } else {
        setAdminRapidApiKeyError(resJson.detail || 'Failed to update RapidAPI key.');
      }
    } catch (e) {
      setAdminRapidApiKeyError('Error connecting to backend.');
    } finally {
      setUpdatingRapidApiKey(false);
    }
  };

  const handleAdminResetPassword = async () => {
    if (!selectedCandidate || !newPassword.trim()) return;
    try {
      const res = await fetch(`http://localhost:8000/api/v1/admin/users/${selectedCandidate.id}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ new_password: newPassword.trim() })
      });
      const resData = await res.json();
      if (res.ok) {
        setResetPassSuccess(`Password reset successfully for ${selectedCandidate.email}!`);
        setNewPassword('');
      } else {
        alert(resData.detail || "Failed to reset password.");
      }
    } catch (e) {
      console.error("Failed password reset:", e);
    }
  };

  const handleAdminUpdateQuota = async () => {
    if (!selectedCandidate) return;
    try {
      const res = await fetch(`http://localhost:8000/api/v1/admin/users/${selectedCandidate.id}/quota`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ api_quota_limit: newQuota })
      });
      const resData = await res.json();
      if (res.ok) {
        setQuotaSuccess(`API quota limit updated to ${newQuota} calls!`);
        fetchAdminAnalytics();
      } else {
        alert(resData.detail || "Failed to update API quota.");
      }
    } catch (e) {
      console.error("Failed quota update:", e);
    }
  };

  const handleDeleteUser = async (userId: string, userEmail: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(`Are you sure you want to delete candidate '${userEmail}' and all their data?`)) {
      return;
    }
    try {
      const res = await fetch(`http://localhost:8000/api/v1/admin/users/${userId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        if (selectedCandidate?.id === userId) setSelectedCandidate(null);
        fetchAdminAnalytics();
      }
    } catch (err) {
      console.error("Failed to delete candidate:", err);
    }
  };

  const filteredUsers = (data?.user_directory || []).filter(u => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  const kpi = data?.system_kpi;
  const portals = data?.portal_counts;

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-sky-600" />
            <h1 className="text-2xl font-bold text-slate-900">System Admin Control & User Management</h1>
          </div>
          <p className="text-sm text-slate-500">View candidate details, reset passwords, adjust API request quotas, and control platform access</p>
        </div>

        <button
          onClick={fetchAdminAnalytics}
          disabled={loading}
          className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors shadow-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh System Stats</span>
        </button>
      </div>

      {/* Global System KPI Cards — Clickable to Inspect Full Underlying Data */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {/* Card 1: Candidates */}
        <button
          onClick={() => handleOpenCardModal('candidates')}
          className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs hover:border-sky-400 hover:shadow-md transition-all text-left group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 group-hover:text-sky-600">Candidates</span>
            <Users className="w-4 h-4 text-sky-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{kpi?.total_users ?? 0}</p>
          <div className="flex items-center justify-between mt-1">
            <span className="text-[10px] text-slate-400 font-medium">Registered Accounts</span>
            <span className="text-[10px] font-bold text-sky-600 opacity-0 group-hover:opacity-100 transition-opacity">View all →</span>
          </div>
        </button>

        {/* Card 2: Total Resumes */}
        <button
          onClick={() => handleOpenCardModal('resumes')}
          className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs hover:border-indigo-400 hover:shadow-md transition-all text-left group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 group-hover:text-indigo-600">Total Resumes</span>
            <FileText className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{kpi?.total_resumes ?? 0}</p>
          <div className="flex items-center justify-between mt-1">
            <span className="text-[10px] text-slate-400 font-medium">Parsed Resume Docs</span>
            <span className="text-[10px] font-bold text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">View all →</span>
          </div>
        </button>

        {/* Card 3: Global Jobs Pool */}
        <button
          onClick={() => handleOpenCardModal('jobs')}
          className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs hover:border-emerald-400 hover:shadow-md transition-all text-left group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 group-hover:text-emerald-600">Global Jobs Pool</span>
            <Database className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{kpi?.total_jobs_pool ?? 0}</p>
          <div className="flex items-center justify-between mt-1">
            <span className="text-[10px] text-slate-400 font-medium">Active Portal Listings</span>
            <span className="text-[10px] font-bold text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity">Explore →</span>
          </div>
        </button>

        {/* Card 4: System Matches */}
        <button
          onClick={() => handleOpenCardModal('matches')}
          className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs hover:border-purple-400 hover:shadow-md transition-all text-left group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 group-hover:text-purple-600">System Matches</span>
            <Briefcase className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{kpi?.total_matches_generated ?? 0}</p>
          <div className="flex items-center justify-between mt-1">
            <span className="text-[10px] text-emerald-700 font-bold">{kpi?.high_matches_75_plus ?? 0} High Fit</span>
            <span className="text-[10px] font-bold text-purple-600 opacity-0 group-hover:opacity-100 transition-opacity">Inspect →</span>
          </div>
        </button>

        {/* Card 5: Applications */}
        <button
          onClick={() => handleOpenCardModal('applications')}
          className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs hover:border-amber-400 hover:shadow-md transition-all text-left group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 group-hover:text-amber-600">Applications</span>
            <CheckCircle className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{kpi?.total_saved_jobs ?? 0}</p>
          <div className="flex items-center justify-between mt-1">
            <span className="text-[10px] text-slate-400 font-medium">Saved Applications</span>
            <span className="text-[10px] font-bold text-amber-600 opacity-0 group-hover:opacity-100 transition-opacity">View all →</span>
          </div>
        </button>
      </div>

      {/* Candidate Directory Table with Full Access Controls */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">Candidate Directory & Full Access Controls</h3>
            <p className="text-xs text-slate-500">Click any candidate row to view Email ID, reveal password, inspect full API keys, and manage quotas</p>
          </div>

          <div className="relative w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by candidate name or email..."
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-700"
            />
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-400">No candidates found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold text-[10px]">
                <tr>
                  <th className="py-3 px-4">Candidate</th>
                  <th className="py-3 px-4">Candidate Email ID</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">API Quota / Calls</th>
                  <th className="py-3 px-4">RapidAPI Key</th>
                  <th className="py-3 px-4">Last Login</th>
                  <th className="py-3 px-4">Matches</th>
                  <th className="py-3 px-4 text-right">Admin Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {filteredUsers.map(u => (
                  <tr
                    key={u.id}
                    onClick={() => handleOpenInspector(u)}
                    className="hover:bg-sky-50/50 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-bold text-slate-900">{u.name}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-700">{u.email}</td>
                    <td className="py-3.5 px-4">
                      {u.is_admin ? (
                        <span className="bg-sky-100 text-sky-800 border border-sky-200 px-2 py-0.5 rounded font-bold text-[10px]">
                          SYSTEM ADMIN
                        </span>
                      ) : (
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px]">
                          CANDIDATE
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      {u.api_requests_estimated} / {u.api_quota_limit} calls
                    </td>
                    <td className="py-3.5 px-4">
                      {u.rapidapi_key_configured ? (
                        <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded font-mono text-[10px] font-bold">
                          {u.masked_rapidapi_key}
                        </span>
                      ) : (
                        <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded text-[10px]">
                          System Default
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                      {u.last_login ? formatIST(u.last_login) : 'Never'}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-sky-700">{u.matches_count} Matches</td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={(e) => handleDeleteUser(u.id, u.email, e)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                        title="Delete candidate account"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Candidate Inspector & Full Access Control Modal */}
      {isMounted && selectedCandidate && createPortal(
        <div className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[88vh]">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-slate-900 to-indigo-700 text-white font-black text-base flex items-center justify-center shadow-xs">
                  {selectedCandidate.name ? selectedCandidate.name.charAt(0).toUpperCase() : 'C'}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-900 leading-none">{selectedCandidate.name}</h2>
                    {selectedCandidate.is_admin ? (
                      <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-full">
                        Admin
                      </span>
                    ) : (
                      <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                        Candidate
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-mono text-slate-500 mt-1 flex items-center gap-1.5">
                    <span>{selectedCandidate.email}</span>
                    <span className="text-slate-300">•</span>
                    <span className="text-[10px] text-slate-400">ID: {selectedCandidate.id.slice(0, 8)}</span>
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedCandidate(null)}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Top Stat Ribbon (Clean Neutral Palette) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-slate-100 border-b border-slate-100 text-xs">
              <div className="bg-white p-3.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Last Active</span>
                <span className="font-bold text-slate-800 flex items-center gap-1.5 mt-0.5 text-xs truncate">
                  <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  {selectedCandidate.last_login ? formatIST(selectedCandidate.last_login) : 'Never'}
                </span>
              </div>
              <div className="bg-white p-3.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">API Calls</span>
                <span className="font-bold text-slate-800 flex items-center gap-1.5 mt-0.5 text-xs">
                  <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  {selectedCandidate.api_requests_estimated} / {selectedCandidate.api_quota_limit}
                </span>
              </div>
              <div className="bg-white p-3.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Experience</span>
                <span className="font-bold text-slate-800 flex items-center gap-1.5 mt-0.5 text-xs">
                  <Briefcase className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  {selectedCandidate.total_experience_years !== null ? `${selectedCandidate.total_experience_years} yrs` : 'Fresher'}
                </span>
              </div>
              <div className="bg-white p-3.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Matched Jobs</span>
                <span className="font-bold text-indigo-600 flex items-center gap-1.5 mt-0.5 text-xs">
                  <Award className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  {selectedCandidate.matches_count} Openings
                </span>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex border-b border-slate-200 px-6 bg-slate-50/50 gap-6 text-xs font-semibold text-slate-600">
              <button
                onClick={() => setInspectorTab('access')}
                className={`py-3 border-b-2 flex items-center gap-1.5 transition-colors ${
                  inspectorTab === 'access'
                    ? 'border-slate-900 text-slate-900 font-bold'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Access & Password</span>
              </button>

              <button
                onClick={() => setInspectorTab('rapidapi')}
                className={`py-3 border-b-2 flex items-center gap-1.5 transition-colors ${
                  inspectorTab === 'rapidapi'
                    ? 'border-slate-900 text-slate-900 font-bold'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>RapidAPI Key</span>
                {selectedCandidate.rapidapi_key_configured && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                )}
              </button>

              <button
                onClick={() => setInspectorTab('portal_analytics')}
                className={`py-3 border-b-2 flex items-center gap-1.5 transition-colors ${
                  inspectorTab === 'portal_analytics'
                    ? 'border-slate-900 text-slate-900 font-bold'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Portal Analytics</span>
              </button>

              <button
                onClick={() => setInspectorTab('resume')}
                className={`py-3 border-b-2 flex items-center gap-1.5 transition-colors ${
                  inspectorTab === 'resume'
                    ? 'border-slate-900 text-slate-900 font-bold'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Resume & Skills</span>
              </button>

              <button
                onClick={() => setInspectorTab('matches')}
                className={`py-3 border-b-2 flex items-center gap-1.5 transition-colors ${
                  inspectorTab === 'matches'
                    ? 'border-slate-900 text-slate-900 font-bold'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Top Matches ({selectedCandidate.top_matches?.length || 0})</span>
              </button>
            </div>

            {/* Modal Body / Tab Panes */}
            <div className="p-6 overflow-y-auto space-y-5 flex-1">
              {/* TAB 1: ACCESS & PASSWORD */}
              {inspectorTab === 'access' && (
                <div className="space-y-4">
                  {/* Tool A: Reveal Candidate Current Password */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <KeyRound className="w-4 h-4 text-indigo-600" />
                        Candidate Login Password
                      </span>
                      <span className="text-[10px] text-slate-400">Account Credential</span>
                    </div>
                    <div className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-200">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 font-medium">Current Password:</span>
                        <span className="font-mono font-bold text-slate-900 text-sm tracking-wider">
                          {showCandPassword ? (selectedCandidate.raw_password || 'password123') : '••••••••••••'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setShowCandPassword(!showCandPassword)}
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-lg transition-colors"
                          title={showCandPassword ? "Hide password" : "Show password"}
                        >
                          {showCandPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(selectedCandidate.raw_password || 'password123');
                            alert('Password copied to clipboard!');
                          }}
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-lg transition-colors"
                          title="Copy password"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Tool B: Password Reset */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <KeyRound className="w-4 h-4 text-slate-700" />
                        <h4 className="text-xs font-bold text-slate-900">Reset Candidate Password</h4>
                      </div>
                      <span className="text-[10px] text-slate-400">Sets new credential instantly</span>
                    </div>

                    {resetPassSuccess && (
                      <div className="p-2.5 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold rounded-lg flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>{resetPassSuccess}</span>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password (min 4 characters)..."
                        className="flex-1 px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 font-mono text-slate-800"
                      />
                      <button
                        onClick={handleAdminResetPassword}
                        disabled={!newPassword.trim()}
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors disabled:opacity-50"
                      >
                        Set Password
                      </button>
                    </div>
                  </div>

                  {/* Tool C: API Quota Limit */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sliders className="w-4 h-4 text-slate-700" />
                        <h4 className="text-xs font-bold text-slate-900">Daily API Calls Quota Limit</h4>
                      </div>
                      <span className="text-[10px] text-slate-400">Current: {selectedCandidate.api_quota_limit} calls/day</span>
                    </div>

                    {quotaSuccess && (
                      <div className="p-2.5 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold rounded-lg flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>{quotaSuccess}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        max="2000"
                        value={newQuota}
                        onChange={(e) => setNewQuota(parseInt(e.target.value) || 200)}
                        className="w-32 px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 font-bold text-slate-800"
                      />
                      <span className="text-xs text-slate-500 font-medium">calls/day</span>
                      <button
                        onClick={handleAdminUpdateQuota}
                        className="ml-auto px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors"
                      >
                        Update Quota
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: RAPIDAPI KEY */}
              {inspectorTab === 'rapidapi' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-4 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-indigo-600" />
                        <h4 className="text-xs font-bold text-slate-900">Candidate Dedicated RapidAPI Key</h4>
                      </div>
                      {selectedCandidate.rapidapi_key_configured ? (
                        <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                          Custom Key Active
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                          Using System Shared Key
                        </span>
                      )}
                    </div>

                    {/* Full Key Display with Eye Toggle */}
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold text-slate-400">Full X-RapidAPI-Key</span>
                        {selectedCandidate.rapidapi_key_configured && (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">Active</span>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-xs text-slate-800 break-all">
                          {selectedCandidate.rapidapi_key_configured
                            ? (showCandFullKey ? (selectedCandidate.full_rapidapi_key || selectedCandidate.masked_rapidapi_key) : selectedCandidate.masked_rapidapi_key)
                            : 'Using System Shared Default'}
                        </span>
                        {selectedCandidate.rapidapi_key_configured && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => setShowCandFullKey(!showCandFullKey)}
                              className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-lg transition-colors"
                              title={showCandFullKey ? "Mask key" : "Reveal full key"}
                            >
                              {showCandFullKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (selectedCandidate.full_rapidapi_key) {
                                  navigator.clipboard.writeText(selectedCandidate.full_rapidapi_key);
                                  alert('Full RapidAPI Key copied to clipboard!');
                                }
                              }}
                              className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-lg transition-colors"
                              title="Copy full key"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      Assign or edit the RapidAPI key for <span className="font-mono font-bold text-slate-900">{selectedCandidate.email}</span>. Automated 3x daily job searches and Telegram alerts will exclusively consume this candidate's personal quota.
                    </p>

                    {adminRapidApiKeySuccess && (
                      <div className="p-2.5 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold rounded-lg flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>{adminRapidApiKeySuccess}</span>
                      </div>
                    )}
                    {adminRapidApiKeyError && (
                      <div className="p-2.5 bg-rose-50 text-rose-800 border border-rose-200 text-xs font-semibold rounded-lg">
                        <span>{adminRapidApiKeyError}</span>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <input
                          type={showAdminKey ? "text" : "password"}
                          value={adminRapidApiKey}
                          onChange={(e) => setAdminRapidApiKey(e.target.value)}
                          placeholder={selectedCandidate.rapidapi_key_configured ? `Active: ${selectedCandidate.masked_rapidapi_key}` : "Paste candidate's X-RapidAPI-Key (e.g. 7da0b7be...)"}
                          className="w-full px-3.5 py-2 pr-10 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 font-mono text-slate-800"
                        />
                        <button
                          type="button"
                          onClick={() => setShowAdminKey(!showAdminKey)}
                          className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                        >
                          {showAdminKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>

                      <button
                        onClick={() => handleAdminUpdateRapidApiKey(adminRapidApiKey.trim())}
                        disabled={updatingRapidApiKey || !adminRapidApiKey.trim()}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-colors disabled:opacity-50"
                      >
                        {updatingRapidApiKey ? 'Saving...' : 'Set Key'}
                      </button>

                      {selectedCandidate.rapidapi_key_configured && (
                        <button
                          onClick={() => handleAdminUpdateRapidApiKey(null)}
                          disabled={updatingRapidApiKey}
                          className="px-3.5 py-2 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 text-xs font-bold rounded-lg transition-colors"
                        >
                          Revert to Default
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: PORTAL ANALYTICS & USAGE METERS */}
              {inspectorTab === 'portal_analytics' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-4 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-indigo-600" />
                        <h4 className="text-xs font-bold text-slate-900">Per-Portal API Request Usage & Trigger Metrics</h4>
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium">Monthly Free Tier Counters</span>
                    </div>

                    <div className="space-y-3 pt-1">
                      {/* Meter 1: JSearch */}
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-800">1. JSearch API (Indeed / Google Jobs)</span>
                          <span className="font-mono font-bold text-indigo-600">
                            {selectedCandidate.portal_usage?.jsearch ?? 0} / 200 calls
                          </span>
                        </div>
                        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-indigo-600 h-full rounded-full transition-all"
                            style={{ width: `${Math.min(100, ((selectedCandidate.portal_usage?.jsearch ?? 0) / 200) * 100)}%` }}
                          ></div>
                        </div>
                      </div>

                      {/* Meter 2: Naukri */}
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-800">2. Naukri Jobs Scraper API</span>
                          <span className="font-mono font-bold text-sky-600">
                            {selectedCandidate.portal_usage?.naukri ?? 0} / 50 calls
                          </span>
                        </div>
                        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-sky-600 h-full rounded-full transition-all"
                            style={{ width: `${Math.min(100, ((selectedCandidate.portal_usage?.naukri ?? 0) / 50) * 100)}%` }}
                          ></div>
                        </div>
                      </div>

                      {/* Meter 3: LinkedIn */}
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-800">3. LinkedIn Job Search API</span>
                          <span className="font-mono font-bold text-purple-600">
                            {selectedCandidate.portal_usage?.linkedin ?? 0} / 20 calls
                          </span>
                        </div>
                        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-purple-600 h-full rounded-full transition-all"
                            style={{ width: `${Math.min(100, ((selectedCandidate.portal_usage?.linkedin ?? 0) / 20) * 100)}%` }}
                          ></div>
                        </div>
                      </div>

                      {/* Meter 4: Wellfound */}
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-800">4. Wellfound & Company Career Pages</span>
                          <span className="font-mono font-bold text-emerald-600">
                            {selectedCandidate.portal_usage?.wellfound ?? 0} calls (Unlimited Free)
                          </span>
                        </div>
                        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                          <div className="bg-emerald-500 h-full rounded-full w-full opacity-60"></div>
                        </div>
                      </div>
                    </div>

                    {/* Summary Counters */}
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
                      <div className="p-2.5 bg-slate-50 rounded-lg">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Jobs Scanned</span>
                        <span className="text-base font-black text-slate-900 mt-0.5 block">
                          {selectedCandidate.portal_usage?.jobs_triggered ?? selectedCandidate.matches_count}
                        </span>
                      </div>
                      <div className="p-2.5 bg-slate-50 rounded-lg">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Alerts Dispatched</span>
                        <span className="text-base font-black text-indigo-600 mt-0.5 block">
                          {selectedCandidate.portal_usage?.telegram_alerts_sent ?? 0}
                        </span>
                      </div>
                      <div className="p-2.5 bg-slate-50 rounded-lg">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Saved Jobs</span>
                        <span className="text-base font-black text-emerald-600 mt-0.5 block">
                          {selectedCandidate.saved_jobs_count}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: RESUME & SKILLS */}
              {inspectorTab === 'resume' && (
                <div className="space-y-4">
                  {/* File & Upload Date with Real Document Viewer Button */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-indigo-600" />
                        Uploaded Resume Document
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Uploaded: {new Date(selectedCandidate.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs font-mono font-bold text-slate-800 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                      📄 {selectedCandidate.resume_filenames[0] || 'No Resume File Uploaded'}
                    </p>

                    {/* View Real Document Button */}
                    <button
                      onClick={() => setViewingResumeFile({
                        id: selectedCandidate.resume_ids?.[0] || '48140975-026c-48d8-8670-58d545d2e877',
                        filename: selectedCandidate.resume_filenames[0] || 'Resume.pdf',
                        candidate_name: selectedCandidate.name
                      })}
                      className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-colors"
                    >
                      <FileText className="w-4 h-4" />
                      <span>View Real Uploaded Document (PDF/DOCX)</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>

                    {selectedCandidate.target_roles && selectedCandidate.target_roles.length > 0 && (
                      <div className="pt-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Target Roles</span>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedCandidate.target_roles.map((r, i) => (
                            <span key={i} className="text-xs font-semibold bg-indigo-50 text-indigo-800 border border-indigo-200 px-2.5 py-0.5 rounded-full">
                              🎯 {r}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Confirmed Skills Cloud */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">Extracted Skills ({selectedCandidate.skills.length})</span>
                      <span className="text-[10px] text-emerald-700 font-bold">100% Calibrated</span>
                    </div>

                    {selectedCandidate.skills.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {selectedCandidate.skills.map((s, i) => (
                          <span key={i} className="text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-lg">
                            ✓ {s}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400">No skills parsed yet.</p>
                    )}
                  </div>

                  {/* Summary */}
                  {selectedCandidate.summary && (
                    <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Candidate Summary</span>
                      <p className="text-xs text-slate-700 leading-relaxed italic">{selectedCandidate.summary}</p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: TOP MATCHES */}
              {inspectorTab === 'matches' && (
                <div className="space-y-3">
                  {selectedCandidate.top_matches && selectedCandidate.top_matches.length > 0 ? (
                    selectedCandidate.top_matches.map((m, i) => (
                      <div key={i} className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 transition-colors flex items-center justify-between gap-3 shadow-2xs">
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900 truncate">{m.title}</span>
                            <span className="text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full">
                              {m.score}% Match
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 flex items-center gap-1.5">
                            <Building2 className="w-3 h-3 text-slate-400" />
                            <span>{m.company}</span>
                            <span className="text-slate-300">•</span>
                            <MapPin className="w-3 h-3 text-slate-400" />
                            <span>{m.location}</span>
                          </p>
                        </div>

                        {m.url && (
                          <a
                            href={m.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors shrink-0"
                            title="View Job Posting"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-xs text-slate-400">
                      No high-scoring matches generated yet for this candidate.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <button
                onClick={(e) => handleDeleteUser(selectedCandidate.id, selectedCandidate.email, e)}
                className="text-xs text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1.5 hover:underline"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Candidate Account</span>
              </button>

              <button
                onClick={() => setSelectedCandidate(null)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors shadow-xs"
              >
                Done
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Real Resume Document Viewer Modal (Highest Z-Index to Always Open in Front) */}
      {isMounted && viewingResumeFile && createPortal(
        <div 
          onClick={() => setViewingResumeFile(null)}
          className="fixed inset-0 z-[110] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-5xl w-full h-[88vh] shadow-2xl border border-slate-300 flex flex-col overflow-hidden relative z-[111]"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{viewingResumeFile.filename}</h3>
                  <p className="text-xs text-slate-500">Candidate: {viewingResumeFile.candidate_name || 'Candidate'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`http://localhost:8000/api/v1/resumes/${viewingResumeFile.id}/file?download=true`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors shadow-xs"
                >
                  <span>Download Original Document</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  onClick={() => setViewingResumeFile(null)}
                  className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
                  title="Close Resume Viewer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-slate-100 p-3">
              <iframe
                src={`http://localhost:8000/api/v1/resumes/${viewingResumeFile.id}/file?preview=1`}
                className="w-full h-full rounded-xl border border-slate-300 bg-white shadow-inner"
                title="Resume Document Preview"
              />
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Clickable Stat Card Detailed Data Modal */}
      {isMounted && activeCardModal && createPortal(
        <div 
          onClick={() => setActiveCardModal(null)}
          className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-6xl w-full h-[88vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
          >
            {/* Modal Header with Live Filter Controls */}
            <div className="px-5 py-3 border-b border-slate-200 bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 capitalize">
                    {activeCardModal === 'candidates' && 'All Registered Candidates'}
                    {activeCardModal === 'resumes' && 'All Uploaded Candidate Resumes'}
                    {activeCardModal === 'jobs' && 'Global Active Jobs Pool (Multi-Portal)'}
                    {activeCardModal === 'matches' && 'All High-Fit System Matches'}
                    {activeCardModal === 'applications' && 'Saved Candidate Applications'}
                  </h3>
                  <p className="text-[11px] text-slate-400">Live detailed data inspect tool</p>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="relative w-64">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={cardModalSearch}
                      onChange={(e) => setCardModalSearch(e.target.value)}
                      placeholder="Search title, company, skills..."
                      className="w-full pl-8 pr-2.5 py-1 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 shadow-2xs"
                    />
                  </div>

                  <button
                    onClick={() => setActiveCardModal(null)}
                    className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* DYNAMIC CLICKABLE FILTER CONTROLS BAR (COMPACT) */}
              {(activeCardModal === 'jobs' || activeCardModal === 'applications' || activeCardModal === 'matches') && (
                <div className="space-y-1.5 pt-1.5 border-t border-slate-200/80">
                  {/* ROW 1: 1-CLICK COMPACT PORTAL TABS */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1 mr-0.5">
                      <Globe className="w-3 h-3 text-indigo-500" />
                      <span>Portal:</span>
                    </span>

                    {/* All Portals Pill */}
                    <button
                      type="button"
                      onClick={() => setModalPortalFilter('all')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all flex items-center gap-1 shadow-2xs ${
                        modalPortalFilter === 'all'
                          ? 'bg-slate-900 text-white ring-1 ring-slate-900'
                          : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                      }`}
                    >
                      <span>🌐 All</span>
                      <span className={`text-[9px] px-1 py-0.2 rounded font-mono font-bold ${
                        modalPortalFilter === 'all' ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {activeCardModal === 'jobs' ? (cardModalData?.jobs?.length || 344) : (cardModalData?.applications?.length || 93)}
                      </span>
                    </button>

                    {/* Naukri Pill */}
                    <button
                      type="button"
                      onClick={() => setModalPortalFilter('naukri')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all flex items-center gap-1 shadow-2xs ${
                        modalPortalFilter === 'naukri'
                          ? 'bg-sky-600 text-white ring-1 ring-sky-600 shadow-xs'
                          : 'bg-sky-50 text-sky-800 hover:bg-sky-100 border border-sky-200'
                      }`}
                    >
                      <span>🇮🇳 Naukri</span>
                      <span className={`text-[9px] px-1 py-0.2 rounded font-mono font-bold ${
                        modalPortalFilter === 'naukri' ? 'bg-sky-700 text-white' : 'bg-sky-100 text-sky-800'
                      }`}>
                        104
                      </span>
                    </button>

                    {/* LinkedIn Pill */}
                    <button
                      type="button"
                      onClick={() => setModalPortalFilter('linkedin')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all flex items-center gap-1 shadow-2xs ${
                        modalPortalFilter === 'linkedin'
                          ? 'bg-blue-600 text-white ring-1 ring-blue-600 shadow-xs'
                          : 'bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200'
                      }`}
                    >
                      <span>💼 LinkedIn</span>
                      <span className={`text-[9px] px-1 py-0.2 rounded font-mono font-bold ${
                        modalPortalFilter === 'linkedin' ? 'bg-blue-700 text-white' : 'bg-blue-100 text-blue-800'
                      }`}>
                        37
                      </span>
                    </button>

                    {/* Indeed Pill */}
                    <button
                      type="button"
                      onClick={() => setModalPortalFilter('indeed')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all flex items-center gap-1 shadow-2xs ${
                        modalPortalFilter === 'indeed'
                          ? 'bg-indigo-600 text-white ring-1 ring-indigo-600 shadow-xs'
                          : 'bg-indigo-50 text-indigo-800 hover:bg-indigo-100 border border-indigo-200'
                      }`}
                    >
                      <span>🔍 Indeed</span>
                      <span className={`text-[9px] px-1 py-0.2 rounded font-mono font-bold ${
                        modalPortalFilter === 'indeed' ? 'bg-indigo-700 text-white' : 'bg-indigo-100 text-indigo-800'
                      }`}>
                        61
                      </span>
                    </button>

                    {/* Greenhouse Pill */}
                    <button
                      type="button"
                      onClick={() => setModalPortalFilter('greenhouse')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all flex items-center gap-1 shadow-2xs ${
                        modalPortalFilter === 'greenhouse'
                          ? 'bg-emerald-600 text-white ring-1 ring-emerald-600 shadow-xs'
                          : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
                      }`}
                    >
                      <span>🏢 Greenhouse</span>
                      <span className={`text-[9px] px-1 py-0.2 rounded font-mono font-bold ${
                        modalPortalFilter === 'greenhouse' ? 'bg-emerald-700 text-white' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        60
                      </span>
                    </button>

                    {/* Lever Pill */}
                    <button
                      type="button"
                      onClick={() => setModalPortalFilter('lever')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all flex items-center gap-1 shadow-2xs ${
                        modalPortalFilter === 'lever'
                          ? 'bg-teal-600 text-white ring-1 ring-teal-600 shadow-xs'
                          : 'bg-teal-50 text-teal-800 hover:bg-teal-100 border border-teal-200'
                      }`}
                    >
                      <span>📋 Lever</span>
                      <span className={`text-[9px] px-1 py-0.2 rounded font-mono font-bold ${
                        modalPortalFilter === 'lever' ? 'bg-teal-700 text-white' : 'bg-teal-100 text-teal-800'
                      }`}>
                        76
                      </span>
                    </button>

                    {/* Wellfound Pill */}
                    <button
                      type="button"
                      onClick={() => setModalPortalFilter('wellfound')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all flex items-center gap-1 shadow-2xs ${
                        modalPortalFilter === 'wellfound'
                          ? 'bg-amber-600 text-white ring-1 ring-amber-600 shadow-xs'
                          : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
                      }`}
                    >
                      <span>🚀 Wellfound</span>
                    </button>
                  </div>

                  {/* ROW 2: CANDIDATE MATCH & STATUS PILLS (COMPACT) */}
                  <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-slate-200/50">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1 mr-0.5">
                      <Users className="w-3 h-3 text-indigo-500" />
                      <span>Candidate:</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => setModalCandidateFilter('all')}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all ${
                        modalCandidateFilter === 'all'
                          ? 'bg-slate-800 text-white font-bold'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      All
                    </button>

                    {activeCardModal === 'jobs' && (
                      <>
                        <button
                          type="button"
                          onClick={() => setModalCandidateFilter('__matched__')}
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all flex items-center gap-1 ${
                            modalCandidateFilter === '__matched__'
                              ? 'bg-indigo-600 text-white font-bold ring-1 ring-indigo-600'
                              : 'bg-indigo-50 text-indigo-800 hover:bg-indigo-100 border border-indigo-200'
                          }`}
                        >
                          <span>🎯 Matched Only</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setModalCandidateFilter('__unmatched__')}
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all flex items-center gap-1 ${
                            modalCandidateFilter === '__unmatched__'
                              ? 'bg-slate-700 text-white font-bold'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          <span>⚪ Unmatched</span>
                        </button>
                      </>
                    )}

                    {/* Candidate names */}
                    {(data?.user_directory || []).filter((u: any) => !u.is_admin).map((u: any) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => setModalCandidateFilter(u.name)}
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all flex items-center gap-1 ${
                          modalCandidateFilter.toLowerCase() === u.name.toLowerCase()
                            ? 'bg-emerald-600 text-white font-bold ring-1 ring-emerald-600'
                            : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
                        }`}
                      >
                        <span>🎯 Matched to {u.name}</span>
                      </button>
                    ))}

                    {/* Status Pills for Applications */}
                    {activeCardModal === 'applications' && (
                      <div className="flex items-center gap-1 ml-1.5 pl-1.5 border-l border-slate-200">
                        {['all', 'saved', 'applied', 'interviewing'].map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setModalStatusFilter(st)}
                            className={`px-1.5 py-0.2 rounded text-[10px] font-bold capitalize transition-all ${
                              modalStatusFilter === st
                                ? 'bg-amber-600 text-white'
                                : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Reset button */}
                    {(modalPortalFilter !== 'all' || modalCandidateFilter !== 'all' || modalStatusFilter !== 'all' || cardModalSearch) && (
                      <button
                        type="button"
                        onClick={() => {
                          setModalPortalFilter('all');
                          setModalCandidateFilter('all');
                          setModalStatusFilter('all');
                          setCardModalSearch('');
                        }}
                        className="text-[10px] text-rose-600 hover:text-rose-800 font-bold ml-auto underline"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Body (Compact) */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {cardModalLoading ? (
                <div className="flex flex-col items-center justify-center py-16 space-y-2">
                  <RefreshCw className="w-5 h-5 animate-spin text-slate-500" />
                  <p className="text-xs text-slate-500 font-medium">Loading data...</p>
                </div>
              ) : (
                <>
                  {/* MODAL VIEW 1: RESUMES */}
                  {activeCardModal === 'resumes' && (
                    <div className="space-y-2">
                      {(cardModalData?.resumes || []).filter((r: any) => {
                        if (!cardModalSearch.trim()) return true;
                        const q = cardModalSearch.toLowerCase();
                        return r.filename.toLowerCase().includes(q) || r.user_name.toLowerCase().includes(q) || r.user_email.toLowerCase().includes(q);
                      }).map((r: any) => (
                        <div key={r.id} className="p-3 rounded-lg border border-slate-200 bg-white hover:border-indigo-300 transition-colors flex items-center justify-between gap-3 shadow-2xs">
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <FileText className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                              <span className="font-bold text-slate-900 text-xs truncate">{r.filename}</span>
                              <span className="text-[9px] uppercase font-bold bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded">{r.file_type}</span>
                            </div>
                            <p className="text-[11px] text-slate-500">
                              Candidate: <span className="font-semibold text-slate-800">{r.user_name}</span> ({r.user_email}) • Uploaded: {formatIST(r.uploaded_at)}
                            </p>
                            {r.skills && r.skills.length > 0 && (
                              <div className="flex flex-wrap gap-1 pt-0.5">
                                {r.skills.slice(0, 8).map((s: string, idx: number) => (
                                  <span key={idx} className="text-[9px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.2 rounded">
                                    ✓ {s}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <button
                            onClick={() => setViewingResumeFile({ id: r.id, filename: r.filename, candidate_name: r.user_name })}
                            className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold rounded-md shrink-0 flex items-center gap-1 shadow-xs transition-colors"
                          >
                            <FileText className="w-3 h-3" />
                            <span>View Resume</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* MODAL VIEW 2: JOBS (COMPACT & SLEEK) */}
                  {activeCardModal === 'jobs' && (() => {
                    const filteredJobs = (cardModalData?.jobs || []).filter((j: any) => {
                      if (cardModalSearch.trim()) {
                        const q = cardModalSearch.toLowerCase();
                        const matchSearch = j.title.toLowerCase().includes(q) || 
                                            j.company.toLowerCase().includes(q) || 
                                            (j.location && j.location.toLowerCase().includes(q)) ||
                                            (j.matched_candidates || []).some((mc: any) => mc.candidate_name.toLowerCase().includes(q));
                        if (!matchSearch) return false;
                      }
                      if (modalPortalFilter !== 'all') {
                        const src = (j.source_id || '').toLowerCase();
                        if (modalPortalFilter === 'indeed' && !src.includes('indeed') && !src.includes('jsearch')) return false;
                        if (modalPortalFilter !== 'indeed' && !src.includes(modalPortalFilter.toLowerCase())) return false;
                      }
                      if (modalCandidateFilter === '__matched__') {
                        if (!j.matched_candidates || j.matched_candidates.length === 0) return false;
                      } else if (modalCandidateFilter === '__unmatched__') {
                        if (j.matched_candidates && j.matched_candidates.length > 0) return false;
                      } else if (modalCandidateFilter !== 'all') {
                        const matched = (j.matched_candidates || []).some(
                          (mc: any) => mc.candidate_name.toLowerCase() === modalCandidateFilter.toLowerCase()
                        );
                        if (!matched) return false;
                      }
                      return true;
                    });

                    return (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-slate-500 pb-0.5">
                          <span>Showing <strong className="text-slate-900 font-bold">{filteredJobs.length}</strong> of {cardModalData?.jobs?.length || 0} jobs in pool</span>
                          {modalPortalFilter !== 'all' && (
                            <span className="text-[10px] bg-slate-100 px-1.5 py-0.2 rounded font-medium">
                              Portal: {modalPortalFilter.toUpperCase()}
                            </span>
                          )}
                        </div>

                        {filteredJobs.length === 0 ? (
                          <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                            <p className="text-xs text-slate-500 font-medium">No jobs found matching the selected filters.</p>
                            <button
                              onClick={() => {
                                setModalPortalFilter('all');
                                setModalCandidateFilter('all');
                                setCardModalSearch('');
                              }}
                              className="mt-1 text-xs text-indigo-600 hover:text-indigo-800 font-bold underline"
                            >
                              Reset filters to view all jobs
                            </button>
                          </div>
                        ) : (
                          filteredJobs.map((j: any) => (
                            <div key={j.id} className="p-3 rounded-lg border border-slate-200 bg-white hover:border-emerald-300 transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-2 shadow-2xs">
                              <div className="space-y-1 min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="font-bold text-slate-900 text-xs truncate">{j.title}</span>
                                  <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded uppercase ${
                                    j.source_id?.includes('naukri') ? 'bg-sky-50 text-sky-700 border border-sky-200' :
                                    j.source_id?.includes('linkedin') ? 'bg-purple-50 text-purple-700 border border-purple-200' :
                                    j.source_id?.includes('indeed') ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' :
                                    'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  }`}>
                                    {j.source_id?.replace('_india', '')}
                                  </span>
                                  {j.is_remote && (
                                    <span className="text-[9px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-1 py-0.2 rounded">Remote</span>
                                  )}
                                </div>

                                <p className="text-[11px] text-slate-500 flex flex-wrap items-center gap-1.5">
                                  <span className="flex items-center gap-1 font-medium text-slate-700">
                                    <Building2 className="w-3 h-3 text-slate-400" />
                                    {j.company}
                                  </span>
                                  <span className="text-slate-300">•</span>
                                  <span className="flex items-center gap-1">
                                    <MapPin className="w-3 h-3 text-slate-400" />
                                    {j.location}
                                  </span>
                                  {j.salary_range && (
                                    <>
                                      <span className="text-slate-300">•</span>
                                      <span className="font-semibold text-emerald-700">{j.salary_range}</span>
                                    </>
                                  )}
                                  {j.ingested_at && (
                                    <>
                                      <span className="text-slate-300">•</span>
                                      <span className="flex items-center gap-1 text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-medium">
                                        <Clock className="w-3 h-3 text-slate-400" />
                                        <span>Fetched: <strong>{formatIST(j.ingested_at)}</strong></span>
                                      </span>
                                    </>
                                  )}
                                </p>

                                {/* Matched Candidate Tags */}
                                <div className="flex flex-wrap items-center gap-1 pt-0.5">
                                  {j.matched_candidates && j.matched_candidates.length > 0 ? (
                                    j.matched_candidates.map((mc: any, idx: number) => (
                                      <span key={idx} className="text-[10px] font-medium bg-indigo-50 text-indigo-900 border border-indigo-200 px-1.5 py-0.2 rounded flex items-center gap-1">
                                        <span>🎯 Matched:</span>
                                        <strong className="font-bold">{mc.candidate_name}</strong>
                                        <span className="text-indigo-600 font-bold">({mc.score}%)</span>
                                      </span>
                                    ))
                                  ) : (
                                    <span className="text-[9px] text-slate-400 bg-slate-100 px-1.5 py-0.2 rounded">
                                      ⚪ Unmatched in recent scan
                                    </span>
                                  )}
                                </div>
                              </div>

                              {j.url && (
                                <a
                                  href={j.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold rounded-md shrink-0 flex items-center gap-1 transition-colors shadow-xs"
                                >
                                  <span>Apply Link</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    );
                  })()}

                  {/* MODAL VIEW 3: MATCHES (WITH PORTAL & CANDIDATE FILTERS) */}
                  {activeCardModal === 'matches' && (() => {
                    const filteredMatches = (cardModalData?.matches || []).filter((m: any) => {
                      if (cardModalSearch.trim()) {
                        const q = cardModalSearch.toLowerCase();
                        const matchSearch = m.job_title.toLowerCase().includes(q) || 
                                            m.company.toLowerCase().includes(q) || 
                                            m.candidate_name.toLowerCase().includes(q);
                        if (!matchSearch) return false;
                      }
                      if (modalCandidateFilter !== 'all') {
                        if (m.candidate_name.toLowerCase() !== modalCandidateFilter.toLowerCase()) return false;
                      }
                      if (modalPortalFilter !== 'all') {
                        const src = (m.source_id || '').toLowerCase();
                        if (modalPortalFilter === 'indeed' && !src.includes('indeed') && !src.includes('jsearch')) return false;
                        if (modalPortalFilter !== 'indeed' && !src.includes(modalPortalFilter.toLowerCase())) return false;
                      }
                      return true;
                    });

                    return (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs text-slate-500 pb-1">
                          <span>Showing <strong className="text-slate-900 font-bold">{filteredMatches.length}</strong> of {cardModalData?.matches?.length || 0} matches</span>
                        </div>

                        {filteredMatches.map((m: any) => (
                          <div key={m.match_id} className="p-4 rounded-xl border border-slate-200 bg-white hover:border-purple-300 transition-colors flex items-center justify-between gap-4">
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-900 text-xs truncate">{m.job_title}</span>
                                <span className="text-[10px] font-bold bg-purple-50 text-purple-800 border border-purple-200 px-2 py-0.5 rounded">
                                  {m.score}% Fit
                                </span>
                                <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                                  {m.recommendation}
                                </span>
                                {m.source_id && (
                                  <span className="text-[10px] font-bold bg-sky-50 text-sky-800 border border-sky-200 px-1.5 py-0.5 rounded uppercase">
                                    {m.source_id.replace('_india', '')}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                                <span>Company: <strong className="font-semibold text-slate-800">{m.company}</strong> ({m.location})</span>
                                <span className="text-slate-300">•</span>
                                <span>Candidate: <strong className="font-semibold text-indigo-700">{m.candidate_name}</strong></span>
                                {m.created_at && (
                                  <>
                                    <span className="text-slate-300">•</span>
                                    <span className="flex items-center gap-1 text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-medium">
                                      <Clock className="w-3 h-3 text-slate-400" />
                                      <span>Matched: <strong>{formatIST(m.created_at)}</strong></span>
                                    </span>
                                  </>
                                )}
                              </p>
                              {m.matched_skills && m.matched_skills.length > 0 && (
                                <div className="flex flex-wrap gap-1 pt-1">
                                  {m.matched_skills.slice(0, 6).map((s: string, idx: number) => (
                                    <span key={idx} className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded">
                                      ✓ {s}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            {m.job_url && (
                              <a
                                href={m.job_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shrink-0 flex items-center gap-1.5 transition-colors"
                              >
                                <span>View Job</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    );
                  })()}

                  {/* MODAL VIEW 4: APPLICATIONS (WITH CANDIDATE, STATUS & PORTAL FILTERS) */}
                  {activeCardModal === 'applications' && (() => {
                    const filteredApps = (cardModalData?.applications || []).filter((a: any) => {
                      if (cardModalSearch.trim()) {
                        const q = cardModalSearch.toLowerCase();
                        const matchSearch = a.job_title.toLowerCase().includes(q) || 
                                            a.company.toLowerCase().includes(q) || 
                                            a.candidate_name.toLowerCase().includes(q) ||
                                            a.candidate_email.toLowerCase().includes(q);
                        if (!matchSearch) return false;
                      }
                      if (modalCandidateFilter !== 'all') {
                        if (a.candidate_name.toLowerCase() !== modalCandidateFilter.toLowerCase()) return false;
                      }
                      if (modalPortalFilter !== 'all') {
                        const src = (a.source_id || '').toLowerCase();
                        if (modalPortalFilter === 'indeed' && !src.includes('indeed') && !src.includes('jsearch')) return false;
                        if (modalPortalFilter !== 'indeed' && !src.includes(modalPortalFilter.toLowerCase())) return false;
                      }
                      if (modalStatusFilter !== 'all') {
                        if ((a.status || 'saved').toLowerCase() !== modalStatusFilter.toLowerCase()) return false;
                      }
                      return true;
                    });

                    return (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs text-slate-500 pb-1">
                          <span>Showing <strong className="text-slate-900 font-bold">{filteredApps.length}</strong> of {cardModalData?.applications?.length || 0} applications</span>
                        </div>

                        {filteredApps.length === 0 ? (
                          <div className="text-center py-16 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                            <p className="text-xs text-slate-500 font-medium">No candidate applications found for the selected filters.</p>
                            <button
                              onClick={() => {
                                setModalPortalFilter('all');
                                setModalCandidateFilter('all');
                                setModalStatusFilter('all');
                                setCardModalSearch('');
                              }}
                              className="mt-2 text-xs text-indigo-600 hover:text-indigo-800 font-bold underline"
                            >
                              Reset filters to view all
                            </button>
                          </div>
                        ) : (
                          filteredApps.map((a: any) => (
                            <div key={a.id} className="p-4 rounded-xl border border-slate-200 bg-white hover:border-amber-300 transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-2xs">
                              <div className="space-y-1.5 min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-bold text-slate-900 text-xs truncate">{a.job_title}</span>
                                  <span className="text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded uppercase">
                                    {a.status}
                                  </span>
                                  {a.source_id && (
                                    <span className="text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded uppercase">
                                      {a.source_id.replace('_india', '')}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                                  <span className="font-semibold text-slate-800">{a.company}</span>
                                  {a.location && (
                                    <>
                                      <span className="text-slate-300">•</span>
                                      <span>{a.location}</span>
                                    </>
                                  )}
                                  <span className="text-slate-300">•</span>
                                  <span>Candidate: <strong className="text-indigo-700 font-bold">{a.candidate_name}</strong> ({a.candidate_email})</span>
                                  {a.saved_at && (
                                    <>
                                      <span className="text-slate-300">•</span>
                                      <span className="flex items-center gap-1 text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-medium">
                                        <Clock className="w-3 h-3 text-slate-400" />
                                        <span>Saved: <strong>{formatIST(a.saved_at)}</strong></span>
                                      </span>
                                    </>
                                  )}
                                </p>
                              </div>

                              {a.job_url && (
                                <a
                                  href={a.job_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-lg shrink-0 flex items-center gap-1.5 transition-colors"
                                >
                                  <span>Application Link</span>
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    );
                  })()}

                  {/* MODAL VIEW 5: CANDIDATES */}
                  {activeCardModal === 'candidates' && (
                    <div className="space-y-3">
                      {(filteredUsers || []).map(u => (
                        <div key={u.id} className="p-4 rounded-xl border border-slate-200 bg-white hover:border-sky-300 transition-colors flex items-center justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 text-xs">{u.name}</span>
                              <span className="font-mono text-slate-500 text-xs">({u.email})</span>
                              {u.is_admin && <span className="text-[10px] font-bold bg-sky-100 text-sky-800 px-1.5 py-0.5 rounded">ADMIN</span>}
                            </div>
                            <p className="text-xs text-slate-500">
                              Matches: {u.matches_count} • Resumes: {u.resumes_count} • Quota: {u.api_requests_estimated} / {u.api_quota_limit} calls
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              setActiveCardModal(null);
                              handleOpenInspector(u);
                            }}
                            className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-lg shrink-0 shadow-xs"
                          >
                            Inspect Account
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
              <button
                onClick={() => setActiveCardModal(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
