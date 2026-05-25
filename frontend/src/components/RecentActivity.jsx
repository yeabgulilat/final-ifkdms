import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';

/**
 * @param {{ items: Array<{ _id: string, residentName: string, type: string, status: string, createdAt: string }>, viewAllTo: string, title?: string, emptyMsg?: string }} props
 */
export default function RecentActivity({
  items = [],
  viewAllTo,
  title = 'Recent Activity',
  emptyMsg = 'No recent activity yet.',
}) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-semibold text-gray-900 dark:text-white text-sm">{title}</h3>
        {viewAllTo && (
          <Link to={viewAllTo} className="text-xs text-primary-700 dark:text-emerald hover:underline">
            View all →
          </Link>
        )}
      </div>
      {items.length === 0 ? (
        <div className="text-center py-8">
          <FileText className="mx-auto mb-2 text-gray-300 dark:text-gray-600" size={28} />
          <p className="text-sm text-gray-400">{emptyMsg}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((r) => (
            <div
              key={r._id}
              className="flex items-center justify-between py-2.5 border-b border-gray-50 dark:border-gray-700/50 last:border-0"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{r.residentName}</p>
                <p className="text-xs text-gray-400 capitalize truncate">
                  {r.type} certificate · {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '—'}
                </p>
              </div>
              <span className={`badge-${r.status} shrink-0 ml-2`}>{r.status}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
