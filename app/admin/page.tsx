"use client";

import { useState, useEffect } from 'react';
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
  AlertCircle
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

  // Admin Control Tools State inside Inspector Modal
  const [newPassword, setNewPassword] = useState('');
  const [resetPassSuccess, setResetPassSuccess] = useState('');
  const [newQuota, setNewQuota] = useState<number>(200);
  const [quotaSuccess, setQuotaSuccess] = useState('');

  useEffect(() => {
    fetchAdminAnalytics();
  }, []);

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

  const handleOpenInspector = (cand: CandidateDetail) => {
    setSelectedCandidate(cand);
    setNewPassword('');
    setResetPassSuccess('');
    setNewQuota(cand.api_quota_limit || 200);
    setQuotaSuccess('');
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

      {/* Global System KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Candidates</span>
            <Users className="w-4 h-4 text-sky-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{kpi?.total_users ?? 0}</p>
          <span className="text-[10px] text-slate-400 font-medium">Registered Accounts</span>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Resumes</span>
            <FileText className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{kpi?.total_resumes ?? 0}</p>
          <span className="text-[10px] text-slate-400 font-medium">Parsed Resume Documents</span>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Global Jobs Pool</span>
            <Database className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{kpi?.total_jobs_pool ?? 0}</p>
          <span className="text-[10px] text-slate-400 font-medium">Active Multi-Portal Listings</span>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">System Matches</span>
            <Briefcase className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{kpi?.total_matches_generated ?? 0}</p>
          <span className="text-[10px] text-emerald-700 font-bold">{kpi?.high_matches_75_plus ?? 0} High Fit (≥75%)</span>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Applications</span>
            <CheckCircle className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{kpi?.total_saved_jobs ?? 0}</p>
          <span className="text-[10px] text-slate-400 font-medium">Saved Candidate Applications</span>
        </div>
      </div>

      {/* Candidate Directory Table with Full Access Controls */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">Candidate Directory & Full Access Controls</h3>
            <p className="text-xs text-slate-500">Click any candidate row to view Email ID, reset password, manage API quotas, and inspect resume details</p>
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
                    <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                      {u.last_login ? new Date(u.last_login).toLocaleString() : 'Never'}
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
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 space-y-6 shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-sky-600 uppercase tracking-wider">Candidate Account Control & Inspector</span>
                  <span className="text-[10px] bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded">
                    ID: {selectedCandidate.id.slice(0, 8)}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-900 mt-1">{selectedCandidate.name}</h2>
                <p className="text-xs font-mono text-sky-700 font-semibold">{selectedCandidate.email}</p>
              </div>
              <button
                onClick={() => setSelectedCandidate(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 text-xs">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Last Login Timestamp</span>
                <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-sky-600" />
                  {selectedCandidate.last_login ? new Date(selectedCandidate.last_login).toLocaleString() : 'Never'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">API Calls Used / Limit</span>
                <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  {selectedCandidate.api_requests_estimated} / {selectedCandidate.api_quota_limit} Calls
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Total Experience</span>
                <span className="font-bold text-slate-800 block mt-0.5">
                  {selectedCandidate.total_experience_years !== null ? `${selectedCandidate.total_experience_years} Years` : 'N/A'}
                </span>
              </div>
            </div>

            {/* ADMIN CONTROL SECTION 1: PASSWORD RESET TOOL */}
            <div className="bg-sky-50/50 border border-sky-200/80 p-4 rounded-xl space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-sky-900 flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-sky-600" />
                Admin Password Reset Tool
              </h4>
              <p className="text-xs text-slate-600">Assign a new password for candidate <span className="font-mono font-bold text-slate-900">{selectedCandidate.email}</span></p>

              {resetPassSuccess && (
                <div className="p-2.5 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-lg flex items-center gap-1.5">
                  <Check className="w-4 h-4" />
                  <span>{resetPassSuccess}</span>
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password for candidate..."
                  className="flex-1 px-3 py-1.5 text-xs bg-white border border-sky-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 font-mono text-slate-800"
                />
                <button
                  onClick={handleAdminResetPassword}
                  disabled={!newPassword.trim()}
                  className="px-4 py-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-lg transition-colors disabled:opacity-50"
                >
                  Set New Password
                </button>
              </div>
            </div>

            {/* ADMIN CONTROL SECTION 2: API REQUEST QUOTA CONTROL TOOL */}
            <div className="bg-amber-50/50 border border-amber-200/80 p-4 rounded-xl space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-amber-600" />
                API Request Limit & Quota Control
              </h4>
              <p className="text-xs text-slate-600">Set daily API request limit for candidate <span className="font-mono font-bold text-slate-900">{selectedCandidate.email}</span></p>

              {quotaSuccess && (
                <div className="p-2.5 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-lg flex items-center gap-1.5">
                  <Check className="w-4 h-4" />
                  <span>{quotaSuccess}</span>
                </div>
              )}

              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="1"
                  max="1000"
                  value={newQuota}
                  onChange={(e) => setNewQuota(parseInt(e.target.value) || 200)}
                  className="w-32 px-3 py-1.5 text-xs bg-white border border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold text-slate-800"
                />
                <span className="text-xs text-slate-500 font-medium">Daily API Calls Quota</span>
                <button
                  onClick={handleAdminUpdateQuota}
                  className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg transition-colors"
                >
                  Update Quota Limit
                </button>
              </div>
            </div>

            {/* Resume File & Extracted Skills */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-sky-600" />
                Resume & Extracted Candidate Skills
              </h4>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">
                    Document: {selectedCandidate.resume_filenames[0] || 'No Resume File'}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Created: {new Date(selectedCandidate.created_at).toLocaleDateString()}
                  </span>
                </div>

                {selectedCandidate.skills.length > 0 && (
                  <div className="space-y-1 pt-1">
                    <span className="text-[10px] font-bold text-slate-500 block">Confirmed Skills:</span>
                    <div className="flex flex-wrap gap-1">
                      {selectedCandidate.skills.map((s, i) => (
                        <span key={i} className="text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded">
                          ✓ {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedCandidate(null)}
                className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                Close Admin Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
