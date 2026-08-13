import { Briefcase, Filter } from 'lucide-react';

export default function JobsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Job Matches</h1>
          <p className="text-sm text-slate-500">Discover AI-scored opportunities matching your candidate profile</p>
        </div>
        <button className="flex items-center space-x-2 bg-white border border-slate-200 text-slate-700 px-3.5 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 shadow-sm">
          <Filter className="w-4 h-4 text-slate-500" />
          <span>Filters</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-sm">
        <Briefcase className="w-12 h-12 text-slate-400 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-800">No Job Listings Discovered Yet</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          The job ingestion service will populate matching opportunities from permitted job sources.
        </p>
      </div>
    </div>
  );
}
