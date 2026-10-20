'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Sliders, Save, Plus, X, CheckCircle2, ShieldAlert, DollarSign, MapPin, Briefcase, Building2, Sparkles, FileText, Tag, Trash2, Layers, BookmarkCheck, Edit3 } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface ResumeItem {
  id: string;
  filename: string;
  file_type: string;
  uploaded_at: string;
}

interface PreferenceSummary {
  id: string;
  resume_id?: string | null;
  resume_filename?: string | null;
  preset_name: string;
  target_roles: string[];
  preferred_locations: string[];
  min_match_score: number;
  remote_type: string;
  updated_at?: string | null;
}

interface PreferencesData {
  id?: string;
  resume_id?: string | null;
  active_resume_id?: string | null;
  preset_name: string;
  target_roles: string[];
  alternative_titles: string[];
  preferred_locations: string[];
  excluded_locations: string[];
  remote_type: string;
  min_salary: number | null;
  max_salary: number | null;
  currency: string;
  experience_level: string;
  min_match_score: number;
  preferred_company_size: string;
  excluded_companies: string[];
}

export default function PreferencesPage() {
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [summaries, setSummaries] = useState<PreferenceSummary[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const [selectedPresetName, setSelectedPresetName] = useState<string>('Default Strategy');
  const [newPresetInput, setNewPresetInput] = useState<string>('');
  const [showNewPresetField, setShowNewPresetField] = useState(false);
  const [autofilling, setAutofilling] = useState(false);

  const formSectionRef = useRef<HTMLDivElement>(null);

  const [prefs, setPrefs] = useState<PreferencesData>({
    preset_name: 'Default Strategy',
    target_roles: ['Software Engineer', 'Backend Developer'],
    alternative_titles: ['Python Developer', 'Fullstack Engineer'],
    preferred_locations: ['Bengaluru', 'Remote', 'India'],
    excluded_locations: [],
    remote_type: 'ANY',
    min_salary: null,
    max_salary: null,
    currency: 'INR',
    experience_level: 'ANY',
    min_match_score: 75,
    preferred_company_size: 'ANY',
    excluded_companies: []
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Input states for tag additions
  const [newTargetRole, setNewTargetRole] = useState('');
  const [newAltTitle, setNewAltTitle] = useState('');
  const [newPrefLoc, setNewPrefLoc] = useState('');
  const [newExclLoc, setNewExclLoc] = useState('');
  const [newExclComp, setNewExclComp] = useState('');

  const fetchResumes = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/resumes`);
      if (res.ok) {
        const data = await res.json();
        setResumes(data.items || []);
        if (data.items && data.items.length > 0 && !selectedResumeId) {
          setSelectedResumeId(data.items[0].id);
          fetchPreferencesForResume(data.items[0].id, 'Default Strategy');
        } else {
          fetchPreferencesForResume('', 'Default Strategy');
        }
      }
    } catch (err) {
      console.error('Failed to load resumes', err);
    }
  };

  const fetchSummaries = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/preferences/all`);
      if (res.ok) {
        const data = await res.json();
        setSummaries(data || []);
      }
    } catch (err) {
      console.error('Failed to load preference summaries', err);
    }
  };

  const fetchPreferencesForResume = async (resId: string, presetName: string) => {
    setLoading(true);
    try {
      let url = `${API_BASE_URL}/api/v1/preferences?`;
      const params = new URLSearchParams();
      if (resId) params.append('resume_id', resId);
      if (presetName) params.append('preset_name', presetName);
      url += params.toString();

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setPrefs(data);
        if (data.preset_name) setSelectedPresetName(data.preset_name);
      }
    } catch (err) {
      console.error('Failed to load preferences', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResumes();
    fetchSummaries();
  }, []);

  const handleSelectResumeChange = (resId: string) => {
    setSelectedResumeId(resId);
    if (resId) {
      fetchPreferencesForResume(resId, selectedPresetName);
    }
  };

  const handleCreateNewPreset = () => {
    const trimmed = newPresetInput.trim();
    if (!trimmed) return;
    setSelectedPresetName(trimmed);
    setPrefs({
      ...prefs,
      preset_name: trimmed,
      resume_id: selectedResumeId
    });
    setNewPresetInput('');
    setShowNewPresetField(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setSavedSuccess(false);
    try {
      const payload = { 
        ...prefs, 
        resume_id: selectedResumeId || prefs.resume_id,
        active_resume_id: selectedResumeId || prefs.active_resume_id,
        preset_name: selectedPresetName || prefs.preset_name || 'Default Strategy'
      };
      const res = await fetch(`${API_BASE_URL}/api/v1/preferences`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        setPrefs(data);
        setSavedSuccess(true);
        fetchSummaries();
        setTimeout(() => setSavedSuccess(false), 3000);
      } else {
        alert('Failed to save preferences.');
      }
    } catch (err) {
      alert('Error connecting to backend API.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSummary = async (prefId: string, name: string) => {
    if (!confirm(`Are you sure you want to delete the strategy "${name}"?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/preferences/preset/${prefId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setSummaries(prev => prev.filter(s => s.id !== prefId));
      }
    } catch (err) {
      alert('Failed to delete preference preset.');
    }
  };

  const handleEditSummary = (s: PreferenceSummary) => {
    if (s.resume_id) setSelectedResumeId(s.resume_id);
    setSelectedPresetName(s.preset_name);
    fetchPreferencesForResume(s.resume_id || '', s.preset_name);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const addTag = (field: keyof PreferencesData, value: string, setter: (v: string) => void) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    const currentList = (prefs[field] as string[]) || [];
    if (!currentList.includes(trimmed)) {
      setPrefs({ ...prefs, [field]: [...currentList, trimmed] });
    }
    setter('');
  };

  const removeTag = (field: keyof PreferencesData, index: number) => {
    const currentList = (prefs[field] as string[]) || [];
    const updated = currentList.filter((_, i) => i !== index);
    setPrefs({ ...prefs, [field]: updated });
  };

  const activeResumeObj = resumes.find(r => r.id === selectedResumeId);

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Job Search Preferences</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Manage multiple saved preference strategies tagged per resume</p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {savedSuccess && (
            <span className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl animate-fade-in">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Saved & Synced!
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-xs disabled:opacity-50"
          >
            <Save className={`w-4 h-4 ${saving ? 'animate-spin' : ''}`} />
            <span>{saving ? 'Saving...' : 'Save Preferences'}</span>
          </button>
        </div>
      </div>

      {/* Select Active Resume & Strategy Selector Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 rounded-xl p-5 text-white shadow-md space-y-4 border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs uppercase tracking-wider">
              <Tag className="w-4 h-4" />
              Resume-Tagged Multiple Preference Strategies
            </div>
            <h2 className="text-sm font-semibold text-slate-100">Select a resume & strategy preset to edit or create multiple custom rules for the same resume</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Resume Selector */}
            <select
              value={selectedResumeId}
              onChange={(e) => handleSelectResumeChange(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-white text-xs font-medium px-3.5 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              {resumes.length === 0 ? (
                <option value="">No resumes uploaded yet</option>
              ) : (
                resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    📄 {r.filename}
                  </option>
                ))
              )}
            </select>

            {/* Strategy Preset Selector / Add Button */}
            {!showNewPresetField ? (
              <div className="flex items-center gap-2">
                <select
                  value={selectedPresetName}
                  onChange={(e) => {
                    setSelectedPresetName(e.target.value);
                    fetchPreferencesForResume(selectedResumeId, e.target.value);
                  }}
                  className="bg-slate-800 border border-slate-700 text-indigo-300 text-xs font-semibold px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Default Strategy">🎯 Default Strategy</option>
                  <option value="Remote High-Salary Strategy">⚡ Remote High-Salary Strategy</option>
                  <option value="Local Hybrid Strategy">📍 Local Hybrid Strategy</option>
                  {selectedPresetName && !['Default Strategy', 'Remote High-Salary Strategy', 'Local Hybrid Strategy'].includes(selectedPresetName) && (
                    <option value={selectedPresetName}>✨ {selectedPresetName}</option>
                  )}
                </select>
                <button
                  onClick={() => setShowNewPresetField(true)}
                  className="bg-indigo-600/60 hover:bg-indigo-600 text-white text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1 transition-colors"
                  title="Create new custom strategy for this resume"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New Strategy
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={newPresetInput}
                  onChange={(e) => setNewPresetInput(e.target.value)}
                  placeholder="Strategy Name (e.g. Remote Lead)"
                  className="bg-slate-800 border border-slate-700 text-white text-xs px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  onClick={handleCreateNewPreset}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-2 rounded-lg"
                >
                  Save Preset Name
                </button>
                <button
                  onClick={() => setShowNewPresetField(false)}
                  className="text-slate-400 hover:text-white p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {activeResumeObj && (
          <div className="pt-2 flex items-center justify-between text-xs text-slate-300 border-t border-slate-800">
            <span>Editing Strategy: <strong className="text-indigo-300 font-bold">&quot;{selectedPresetName}&quot;</strong> Tagged to: <strong className="text-white font-semibold">📄 {activeResumeObj.filename}</strong></span>
          </div>
        )}
      </div>

      {/* Saved Preference Strategies Summary Overview Grid with Explicit Edit & Delete Actions */}
      {summaries.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Layers className="w-4 h-4 text-sky-600" />
            All Saved Preference Strategies Summary Overview ({summaries.length})
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
            {summaries.map((s) => (
              <div key={s.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 space-y-3 relative group transition-all shadow-xs">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-sky-700 bg-sky-50 border border-sky-100 px-2 py-0.5 rounded-full inline-block mb-1">
                      📄 {s.resume_filename}
                    </span>
                    <h3 className="text-xs font-bold text-slate-900">{s.preset_name}</h3>
                  </div>

                  {/* Explicit Action Buttons: Edit & Delete */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleEditSummary(s)}
                      className="p-1.5 text-slate-500 hover:text-sky-600 hover:bg-sky-50 rounded-md transition-colors"
                      title="Edit Strategy"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteSummary(s.id, s.preset_name)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                      title="Delete Strategy"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex flex-wrap gap-1">
                    {s.target_roles?.slice(0, 3).map((r, i) => (
                      <span key={i} className="text-[10px] font-semibold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                        {r}
                      </span>
                    ))}
                    {(s.target_roles?.length || 0) > 3 && (
                      <span className="text-[10px] text-slate-400 font-semibold px-1">+{(s.target_roles?.length || 0) - 3} more</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200/60">
                    <span>Locations: <strong className="text-slate-700">{s.preferred_locations?.join(', ') || 'Any'}</strong></span>
                    <span className="font-extrabold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">{s.min_match_score}% Match</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => handleEditSummary(s)}
                    className="py-1.5 bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-semibold rounded-lg text-center flex items-center justify-center gap-1 transition-colors"
                  >
                    <Edit3 className="w-3 h-3" />
                    Edit Strategy
                  </button>
                  <button
                    onClick={() => handleDeleteSummary(s.id, s.preset_name)}
                    className="py-1.5 bg-slate-200 hover:bg-red-100 text-slate-700 hover:text-red-700 text-[11px] font-semibold rounded-lg text-center flex items-center justify-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Editor Section Reference */}
      <div ref={formSectionRef}></div>

      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400 text-sm">
          Loading resume-tagged preferences...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Controls - 2 Columns */}
          <div className="lg:col-span-2 space-y-6">
            {/* Target Job Titles */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                <Briefcase className="w-4 h-4 text-sky-600" />
                Target Job Titles & Roles ({selectedPresetName})
              </h2>

              <div className="space-y-3">
                <label className="block text-xs font-semibold text-slate-700">Primary Job Roles</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newTargetRole}
                    onChange={(e) => setNewTargetRole(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addTag('target_roles', newTargetRole, setNewTargetRole)}
                    placeholder="e.g. Backend Engineer, Fullstack Developer"
                    className="flex-1 px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                  />
                  <button
                    onClick={() => addTag('target_roles', newTargetRole, setNewTargetRole)}
                    className="px-3 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {prefs.target_roles?.map((tag, i) => (
                    <span key={i} className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md bg-sky-50 text-sky-700 border border-sky-100">
                      {tag}
                      <button onClick={() => removeTag('target_roles', i)} className="text-sky-400 hover:text-sky-900">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <label className="block text-xs font-semibold text-slate-700">Alternative / Related Titles</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newAltTitle}
                    onChange={(e) => setNewAltTitle(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addTag('alternative_titles', newAltTitle, setNewAltTitle)}
                    placeholder="e.g. Python Engineer, API Specialist"
                    className="flex-1 px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                  />
                  <button
                    onClick={() => addTag('alternative_titles', newAltTitle, setNewAltTitle)}
                    className="px-3 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {prefs.alternative_titles?.map((tag, i) => (
                    <span key={i} className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                      {tag}
                      <button onClick={() => removeTag('alternative_titles', i)} className="text-slate-400 hover:text-slate-900">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Location & Remote Rules */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                <MapPin className="w-4 h-4 text-emerald-600" />
                Location & Work Mode Constraints
              </h2>

              {/* Remote Type Radio Cards */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">Remote Preference Mode</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'ANY', label: 'Any Mode' },
                    { id: 'REMOTE_ONLY', label: 'Remote Only' },
                    { id: 'HYBRID', label: 'Hybrid' },
                    { id: 'ONSITE', label: 'Onsite Only' }
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setPrefs({ ...prefs, remote_type: mode.id })}
                      className={`p-2.5 rounded-lg border text-xs font-semibold transition-all ${
                        prefs.remote_type === mode.id
                          ? 'border-emerald-600 bg-emerald-50/70 text-emerald-800 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300 text-slate-600 bg-white'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preferred Locations */}
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-semibold text-slate-700">Preferred Target Locations</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newPrefLoc}
                    onChange={(e) => setNewPrefLoc(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addTag('preferred_locations', newPrefLoc, setNewPrefLoc)}
                    placeholder="e.g. Bengaluru, Remote, Hyderabad"
                    className="flex-1 px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                  <button
                    onClick={() => addTag('preferred_locations', newPrefLoc, setNewPrefLoc)}
                    className="px-3 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {prefs.preferred_locations?.map((loc, i) => (
                    <span key={i} className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100">
                      {loc}
                      <button onClick={() => removeTag('preferred_locations', i)} className="text-emerald-400 hover:text-emerald-900">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Excluded Locations */}
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-semibold text-slate-700">Excluded Locations (Ignore)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newExclLoc}
                    onChange={(e) => setNewExclLoc(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addTag('excluded_locations', newExclLoc, setNewExclLoc)}
                    placeholder="e.g. Onsite US, London"
                    className="flex-1 px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none"
                  />
                  <button
                    onClick={() => addTag('excluded_locations', newExclLoc, setNewExclLoc)}
                    className="px-3 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {prefs.excluded_locations?.map((loc, i) => (
                    <span key={i} className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md bg-red-50 text-red-700 border border-red-100">
                      {loc}
                      <button onClick={() => removeTag('excluded_locations', i)} className="text-red-400 hover:text-red-900">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar - Thresholds & Company Filters */}
          <div className="space-y-6">
            {/* Minimum Match Score Threshold Slider */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  AI Match Score Threshold
                </h2>
                <span className="text-sm font-extrabold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">
                  {prefs.min_match_score}%
                </span>
              </div>

              <div className="space-y-3">
                <p className="text-xs text-slate-500 leading-relaxed">
                  Jobs scoring below <strong className="text-slate-800">{prefs.min_match_score}%</strong> will be automatically filtered out and will not trigger Telegram alerts.
                </p>
                <input
                  type="range"
                  min="50"
                  max="95"
                  step="5"
                  value={prefs.min_match_score}
                  onChange={(e) => setPrefs({ ...prefs, min_match_score: parseInt(e.target.value) })}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <div className="flex justify-between text-[10px] font-semibold text-slate-400">
                  <span>50% (Broad)</span>
                  <span>75% (Recommended)</span>
                  <span>95% (Strict)</span>
                </div>
              </div>
            </div>

            {/* Experience & Salary Expectations */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                <DollarSign className="w-4 h-4 text-amber-600" />
                Seniority & Salary Rules
              </h2>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">Experience Level</label>
                <select
                  value={prefs.experience_level}
                  onChange={(e) => setPrefs({ ...prefs, experience_level: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none bg-white"
                >
                  <option value="ANY">Any Experience Level</option>
                  <option value="JUNIOR">Junior (0-2 Yrs)</option>
                  <option value="MID">Mid Level (3-5 Yrs)</option>
                  <option value="SENIOR">Senior (6+ Yrs)</option>
                  <option value="LEAD">Lead / Manager</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">Min Salary ({prefs.currency})</label>
                  <input
                    type="number"
                    value={prefs.min_salary || ''}
                    onChange={(e) => setPrefs({ ...prefs, min_salary: e.target.value ? parseInt(e.target.value) : null })}
                    placeholder="e.g. 1500000"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">Max Salary ({prefs.currency})</label>
                  <input
                    type="number"
                    value={prefs.max_salary || ''}
                    onChange={(e) => setPrefs({ ...prefs, max_salary: e.target.value ? parseInt(e.target.value) : null })}
                    placeholder="e.g. 3500000"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Excluded Companies */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                <Building2 className="w-4 h-4 text-purple-600" />
                Excluded Companies
              </h2>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newExclComp}
                  onChange={(e) => setNewExclComp(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addTag('excluded_companies', newExclComp, setNewExclComp)}
                  placeholder="e.g. CompanyName"
                  className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
                <button
                  onClick={() => addTag('excluded_companies', newExclComp, setNewExclComp)}
                  className="px-2.5 py-1.5 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 transition-colors"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {prefs.excluded_companies?.map((comp, i) => (
                  <span key={i} className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-100">
                    {comp}
                    <button onClick={() => removeTag('excluded_companies', i)} className="text-purple-400 hover:text-purple-900">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
