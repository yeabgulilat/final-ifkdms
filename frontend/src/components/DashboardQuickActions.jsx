import { Link } from 'react-router-dom';

/**
 * @param {{ actions: Array<{ to: string, icon: import('lucide-react').LucideIcon, label: string, color?: string, bg?: string, badge?: number }> }} props
 */
export default function DashboardQuickActions({ actions, title = 'Quick Actions' }) {
  return (
    <div className="space-y-3">
      <h3 className="font-display font-semibold text-gray-900 dark:text-white text-sm">{title}</h3>
      {actions.map(({ to, icon: Icon, label, color = 'text-primary-700 dark:text-emerald', bg = 'bg-primary-50 dark:bg-primary-900/30', badge }) => (
        <Link
          key={to}
          to={to}
          className="card p-4 flex items-center gap-3 hover:shadow-card-hover transition-all group"
        >
          <div className={`p-2 rounded-lg shrink-0 ${bg}`}>
            <Icon size={18} className={color} />
          </div>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300 flex-1 group-hover:text-primary-800 dark:group-hover:text-emerald transition-colors">
            {label}
          </span>
          {badge > 0 && <span className="badge-pending">{badge}</span>}
        </Link>
      ))}
    </div>
  );
}
