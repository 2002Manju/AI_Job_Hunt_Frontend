'use client';

import { Sliders, Save } from 'lucide-react';

export default function PreferencesPage() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Job Search Preferences</h1>
          <p className="text-sm text-slate-500">Tune target roles, location constraints, and match thresholds</p>
        </div>
        <button className="flex items-center space-x-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm">
          <Save className="w-4 h-4" />
          <span>Save Preferences</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-sm">
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-800">Target Job Titles</label>
          <input
            type="text"
            placeholder="e.g. Full Stack Developer, React Engineer, Python Backend Developer"
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-800">Preferred Locations</label>
            <input
              type="text"
              placeholder="e.g. Bangalore, Remote, Hyderabad"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-800">Minimum Match Score Threshold (%)</label>
            <input
              type="number"
              defaultValue={75}
              min={50}
              max={100}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
