import { CheckSquare } from 'lucide-react';

export default function ApplicationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Application Tracker</h1>
        <p className="text-sm text-slate-500">Track job application statuses, interviews, and offers</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-sm">
        <CheckSquare className="w-12 h-12 text-slate-400 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-800">No Applications Tracked Yet</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          When you mark jobs as applied from the Dashboard or Matches view, they will be organized here.
        </p>
      </div>
    </div>
  );
}
