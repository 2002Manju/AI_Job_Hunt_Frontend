'use client';

import React, { useEffect, useState } from 'react';
import { FileText, Trash2, Eye, Calendar, HardDrive, RefreshCw } from 'lucide-react';
import ResumeUploadDropzone from '@/components/resume/ResumeUploadDropzone';

interface ResumeItem {
  id: string;
  filename: string;
  file_type: string;
  raw_text: string;
  file_hash?: string;
  uploaded_at: string;
}

export default function ResumePage() {
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [selectedResume, setSelectedResume] = useState<ResumeItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchResumes = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('http://localhost:8000/api/v1/resumes');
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

  useEffect(() => {
    fetchResumes();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this resume?')) return;
    try {
      const res = await fetch(`http://localhost:8000/api/v1/resumes/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setResumes(prev => prev.filter(r => r.id !== id));
        if (selectedResume?.id === id) {
          setSelectedResume(null);
        }
      }
    } catch (err) {
      alert('Failed to delete resume.');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Resume Management</h1>
          <p className="text-sm text-slate-500">Upload PDF/DOCX resumes and inspect extracted plain text</p>
        </div>
        <button
          onClick={fetchResumes}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors shadow-sm"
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
                        handleDelete(item.id);
                      }}
                      className="text-slate-400 hover:text-red-600 p-1 rounded transition-colors"
                      title="Delete resume"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Extracted Plain Text Preview */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-sky-600" />
              Extracted Plain Text Preview
            </h2>
            {selectedResume && (
              <span className="text-[11px] font-mono text-slate-400">
                {selectedResume.raw_text.length} chars
              </span>
            )}
          </div>

          {selectedResume ? (
            <div className="p-4 bg-slate-900 text-slate-200 rounded-lg text-xs font-mono max-h-[500px] overflow-y-auto whitespace-pre-wrap leading-relaxed">
              {selectedResume.raw_text}
            </div>
          ) : (
            <div className="p-12 text-center text-slate-400 text-xs">
              Select an uploaded resume from the list to view its extracted plain text.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
