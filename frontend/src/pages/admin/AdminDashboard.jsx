import { useMemo } from 'react';
import { useData } from '../../context/DataContext';
import StatCard from '../../components/StatCard';
import DashboardQuickActions from '../../components/DashboardQuickActions';
import RecentActivity from '../../components/RecentActivity';
import {
  UserCircle, FileText, CheckCircle, Clock, Heart, Scissors, Users,
  BarChart3, UserCheck, MapPin,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const { residents, requests, marriages, divorces, migrations, stats } = useData();

  const totalResidents   = stats?.totalResidents   ?? residents.length;
  const totalUsers       = stats?.totalUsers       ?? 0;
  const pending          = stats?.pendingRequests  ?? requests.filter((r) => r.status === 'pending').length;
  const approved         = stats?.approvedRequests ?? requests.filter((r) => r.status === 'approved').length;
  const rejected         = stats?.rejectedRequests ?? requests.filter((r) => r.status === 'rejected').length;
  const totalRequests    = stats?.totalRequests    ?? requests.length;
  const pendingMarriages = stats?.pendingMarriages ?? marriages.filter((m) => m.status === 'pending').length;
  const pendingDivorces  = stats?.pendingDivorces  ?? divorces.filter((d) => d.status === 'pending').length;
  const totalMarriages   = stats?.totalMarriages   ?? marriages.length;
  const totalDivorces    = stats?.totalDivorces    ?? divorces.length;
  const totalMigrations  = stats?.totalMigrations  ?? migrations.length;
  const pendingMigrations = stats?.pendingMigrations ?? migrations.filter((m) => m.status === 'pending').length;

  const recent = useMemo(
    () => [...requests].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
    [requests]
  );

  const quickActions = [
    { to: '/admin/requests', label: 'Review Requests', icon: FileText, badge: pending },
    { to: '/admin/residents', label: 'Manage Residents', icon: UserCircle },
    { to: '/admin/marriage-divorce', label: 'Marriage & Divorce', icon: Heart, badge: pendingMarriages + pendingDivorces },
    { to: '/admin/migrations', label: 'Migrations', icon: MapPin, badge: pendingMigrations },
    { to: '/admin/reports', label: 'Reports & Statistics', icon: BarChart3 },
    { to: '/admin/verify-residents', label: 'Verify Residents', icon: UserCheck },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display font-bold text-gray-900 dark:text-white text-xl">Admin Dashboard</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Kebele administration overview</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Residents" value={totalResidents} icon={UserCircle} color="brand" sub="Registered in kebele" />
        <StatCard title="Staff Users" value={totalUsers} icon={Users} color="emerald" sub="Admin & clerks" />
        <StatCard title="Pending Requests" value={pending} icon={Clock} color="gold" sub="Awaiting review" />
        <StatCard title="Approved Certs" value={approved} icon={CheckCircle} color="emerald" sub="All time" />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="card p-4 flex items-center gap-4 hover:shadow-card-hover transition-shadow">
          <div className="p-3 rounded-xl bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-emerald">
            <MapPin size={22} />
          </div>
          <div className="flex-1">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Migrations</p>
            <p className="text-2xl font-bold font-display text-gray-900 dark:text-white">{totalMigrations}</p>
            {pendingMigrations > 0 && (
              <Link to="/admin/migrations" className="text-xs text-accent-gold hover:underline">
                {pendingMigrations} pending →
              </Link>
            )}
          </div>
        </div>
        <div className="card p-4 flex items-center gap-4 hover:shadow-card-hover transition-shadow">
          <div className="p-3 rounded-xl bg-pink-50 dark:bg-pink-900/20 text-pink-600 dark:text-pink-400">
            <Heart size={22} />
          </div>
          <div className="flex-1">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Marriages</p>
            <p className="text-2xl font-bold font-display text-gray-900 dark:text-white">{totalMarriages}</p>
            {pendingMarriages > 0 && (
              <Link to="/admin/marriage-divorce" className="text-xs text-accent-gold hover:underline">
                {pendingMarriages} pending approval →
              </Link>
            )}
          </div>
        </div>
        <div className="card p-4 flex items-center gap-4 hover:shadow-card-hover transition-shadow">
          <div className="p-3 rounded-xl bg-accent-gold-light/50 dark:bg-accent-gold/10 text-accent-gold-dark dark:text-accent-gold">
            <Scissors size={22} />
          </div>
          <div className="flex-1">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Divorces</p>
            <p className="text-2xl font-bold font-display text-gray-900 dark:text-white">{totalDivorces}</p>
            {pendingDivorces > 0 && (
              <Link to="/admin/marriage-divorce" className="text-xs text-accent-gold hover:underline">
                {pendingDivorces} pending approval →
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <RecentActivity
            items={recent}
            viewAllTo="/admin/requests"
            title="Recent Certificate Requests"
            emptyMsg="No requests yet."
          />
        </div>

        <div className="space-y-5">
          <DashboardQuickActions actions={quickActions} />

          <div className="card p-5">
            <h3 className="font-display font-semibold text-gray-900 dark:text-white mb-4 text-sm">Request Summary</h3>
            <div className="space-y-3">
              {[
                { label: 'Pending', count: pending, color: 'bg-accent-gold', pct: Math.round((pending / (totalRequests || 1)) * 100) },
                { label: 'Approved', count: approved, color: 'bg-emerald', pct: Math.round((approved / (totalRequests || 1)) * 100) },
                { label: 'Rejected', count: rejected, color: 'bg-red-500', pct: Math.round((rejected / (totalRequests || 1)) * 100) },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-600 dark:text-gray-400">{item.label}</span>
                    <span className="font-medium text-gray-900 dark:text-white">{item.count}</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className={`h-full ${item.color} rounded-full transition-all duration-500`} style={{ width: `${item.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 pt-4 border-t border-gray-100 dark:border-gray-700">
              <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-3">Resident Activity</h4>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Active</span>
                <span className="font-medium">{residents.filter((r) => r.status === 'active').length}</span>
              </div>
              <div className="flex justify-between text-sm mt-1">
                <span className="text-gray-600 dark:text-gray-400">Inactive</span>
                <span className="font-medium">{residents.filter((r) => r.status === 'inactive').length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
