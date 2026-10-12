'use client';

import React, { useEffect, useState } from 'react';
import { FileText, Trash2, Calendar, HardDrive, RefreshCw, Sparkles, CheckCircle2, Briefcase, GraduationCap, UserCheck, AlertTriangle, X } from 'lucide-react';
import ResumeUploadDropzone from '@/components/resume/ResumeUploadDropzone';
import { API_BASE_URL } from '@/lib/api';

interface ResumeItem {
  id: string;
  filename: string;
  file_type: string;
  raw_text: string;
  file_hash?: string;
  uploaded_at: string;
}

interface CandidateProfile {
  id: string;
  full_name?: string;
  email?: string;
  phone?: string;
  location?: string;
  summary?: string;
  skills?: string[];
  experience?: Array<{
    company: string;
    title: string;
    start_date?: string;
    end_date?: string;
    description?: string;
    skills_used?: string[];
  }>;
  education?: Array<{
    institution: string;
    degree: string;
    field_of_study?: string;
    graduation_year?: string;
  }>;
  target_roles?: string[];
}

export default function ResumePage() {
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [selectedResume, setSelectedResume] = useState<ResumeItem | null>(null);
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchResumes = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/resumes`);
      if (!res.ok) throw new Error('Failed to fetch uploaded resumes.');
      const data = await res.json();
      setResumes(data.items || []);
      if (data.items && data.items.length > 0 && !selectedResume) {
        setSelectedResume(data.items[0]);
      }
    } catch (err: any) {
      setError(err.message || 'Could not connect to backend API server.');
    } finally {
      setLoading(false);
    }
  };

  const fetchProfile = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/profiles/me`);
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
      }
    } catch (err) {
      // Profile not created yet
    }
  };

  useEffect(() => {
    fetchResumes();
    fetchProfile();
  }, []);

  const handleAnalyzeAI = async () => {
    if (!selectedResume) return;
    setAnalyzing(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/profiles/analyze/${selectedResume.id}`, {
        method: 'POST',
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || 'AI analysis failed.');
      }
      const data = await res.json();
      setProfile(data);
    } catch (err: any) {
      alert(`AI Analysis Error: ${err.message}`);
    } finally {
      setAnalyzing(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTargetId) return;
    const targetId = deleteTargetId;

    // 1. Instant Optimistic UI Update (<1ms response time)
    setResumes(prev => prev.filter(r => r.id !== targetId));
    if (selectedResume?.id === targetId) {
      setSelectedResume(null);
    }
    setDeleteTargetId(null);

    // 2. Perform API delete in background
    try {
      await fetch(`${API_BASE_URL}/api/v1/resumes/${targetId}`, { method: 'DELETE' });
    } catch (err) {
      console.error('Failed to delete resume on server:', err);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Resume & Profile AI Analyst</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Upload resumes and run autonomous AI extraction for candidate profiles</p>
        </div>
        <button
          onClick={fetchResumes}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 px-3.5 py-2 rounded-xl hover:bg-slate-50 transition-colors shadow-2xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Drag & Drop Upload Zone */}
      <ResumeUploadDropzone onUploadSuccess={fetchResumes} />

      {/* Uploaded Resumes & Extracted Text Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Uploaded Resumes List */}
        <div className="lg:col-span-1 bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-sky-600" />
              Uploaded Resumes ({resumes.length})
            </h2>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-400 text-xs">Loading resumes...</div>
          ) : resumes.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">No resumes uploaded yet.</div>
          ) : (
            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
              {resumes.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedResume(item)}
                  className={`p-3 rounded-lg border transition-all cursor-pointer ${
                    selectedResume?.id === item.id
                      ? 'border-sky-500 bg-sky-50/50 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-slate-800 line-clamp-1">{item.filename}</p>
                      <div className="flex items-center gap-2 text-[10px] text-slate-500">
                        <span className="uppercase bg-slate-100 font-bold px-1.5 py-0.5 rounded text-slate-600">
                          {item.file_type}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(item.uploaded_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTargetId(item.id);
                      }}
                      className="text-slate-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition-all"
                      title="Delete resume"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Extracted Plain Text & Action */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-sky-600" />
              Extracted Plain Text Preview
            </h2>
            {selectedResume && (
              <button
                onClick={handleAnalyzeAI}
                disabled={analyzing}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xs transition-all disabled:opacity-50"
              >
                <Sparkles className={`w-3.5 h-3.5 ${analyzing ? 'animate-spin' : ''}`} />
                {analyzing ? 'Analyzing with AI...' : 'Analyze Resume with AI'}
              </button>
            )}
          </div>

          {selectedResume ? (
            <div className="p-4 bg-slate-900 text-slate-200 rounded-lg text-xs font-mono max-h-[350px] overflow-y-auto whitespace-pre-wrap leading-relaxed">
              {selectedResume.raw_text}
            </div>
          ) : (
            <div className="p-12 text-center text-slate-400 text-xs">
              Select an uploaded resume from the list to view its extracted plain text.
            </div>
          )}
        </div>
      </div>

      {/* Extracted Candidate Profile Section */}
      {profile && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-600">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">{profile.full_name || 'Candidate Profile'}</h2>
                <p className="text-xs text-slate-500">
                  {profile.location || 'Location Not Specified'} • {profile.email || 'No Email'} • {profile.phone || 'No Phone'}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" />
              AI Agent Extracted
            </span>
          </div>

          {/* Candidate Summary */}
          {profile.summary && (
            <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-xl text-xs text-slate-700 leading-relaxed">
              <h3 className="font-bold text-slate-900 mb-1">Executive Summary</h3>
              <p>{profile.summary}</p>
            </div>
          )}

          {/* Skills & Target Roles */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Extracted Skills */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                Extracted Technical & Hard Skills ({profile.skills?.length || 0})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {profile.skills?.map((skill, i) => (
                  <span key={i} className="text-xs font-semibold px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Target Job Roles */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-2">
                <Briefcase className="w-3.5 h-3.5 text-sky-600" />
                Target Job Roles ({profile.target_roles?.length || 0})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {profile.target_roles?.map((role, i) => (
                  <span key={i} className="text-xs font-semibold px-2.5 py-1 rounded-md bg-sky-50 text-sky-700 border border-sky-100">
                    {role}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Experience Timeline */}
          {profile.experience && profile.experience.length > 0 && (
            <div className="space-y-3 pt-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-slate-700" />
                Work Experience Timeline
              </h3>
              <div className="space-y-3">
                {profile.experience.map((exp, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-900">{exp.title} <span className="text-slate-500 font-normal">at</span> {exp.company}</h4>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {exp.start_date || 'N/A'} - {exp.end_date || 'Present'}
                      </span>
                    </div>
                    {exp.description && <p className="text-xs text-slate-600">{exp.description}</p>}
                    {exp.skills_used && exp.skills_used.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {exp.skills_used.map((s, i) => (
                          <span key={i} className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-200/70 text-slate-700">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education History */}
          {profile.education && profile.education.length > 0 && (
            <div className="space-y-3 pt-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-slate-700" />
                Education History
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {profile.education.map((edu, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
                    <h4 className="text-xs font-bold text-slate-900">{edu.degree} in {edu.field_of_study || 'General Studies'}</h4>
                    <p className="text-xs text-slate-600">{edu.institution}</p>
                    {edu.graduation_year && <p className="text-[11px] text-slate-400 font-semibold">{edu.graduation_year}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modern Glassmorphic Delete Confirmation Modal */}
      {deleteTargetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in-0 duration-200">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800/80 rounded-2xl shadow-2xl p-6 text-white space-y-5 animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setDeleteTargetId(null)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-red-500/10 text-red-500 border border-red-500/20 shadow-inner">
                <AlertTriangle className="w-6 h-6 animate-pulse" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">Delete Resume Document</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Are you sure you want to delete this resume? This action will permanently delete the uploaded document and reset its candidate profile.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800/80">
              <button
                onClick={() => setDeleteTargetId(null)}
                disabled={deleting}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/60 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-lg shadow-red-600/30 transition-all disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {deleting ? 'Deleting...' : 'Delete Resume'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
