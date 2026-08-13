import { Briefcase, FileCheck, CheckCircle, AlertTriangle, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500">Overview of your autonomous AI job search status</p>
        </div>
        <Link 
          href="/resume" 
          className="inline-flex items-center space-x-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
        >
          <span>Upload Resume</span>
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-sky-50 text-sky-600 rounded-lg">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Total Ingested Jobs</p>
            <p className="text-2xl font-bold text-slate-900">0</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">High Matches (&ge;75%)</p>
            <p className="text-2xl font-bold text-slate-900">0</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
            <FileCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Resume Extracted</p>
            <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
              Pending Upload
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
            <AlertTriangle className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Agent Runs</p>
            <p className="text-2xl font-bold text-slate-900">Idle</p>
          </div>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Matches Placeholder */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Top AI Recommended Jobs</h2>
          <div className="border border-dashed border-slate-300 rounded-xl p-12 text-center bg-slate-50/50">
            <Briefcase className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <p className="font-semibold text-slate-700">No Job Matches Yet</p>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Upload your resume and configure job search preferences to trigger the AI Job Matcher.
            </p>
          </div>
        </div>

        {/* System Activity & Next Steps */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Quick Getting Started</h2>
          <ol className="space-y-3 text-sm text-slate-600">
            <li className="flex items-start space-x-2">
              <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">1</span>
              <span>Upload your PDF/DOCX resume on the <strong>Resume</strong> page.</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">2</span>
              <span>Configure target job titles & locations on <strong>Preferences</strong>.</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">3</span>
              <span>Let the AI Agent find & score relevant job opportunities.</span>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
