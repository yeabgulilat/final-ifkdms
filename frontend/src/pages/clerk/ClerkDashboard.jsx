import { useMemo } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/StatCard';
import DashboardQuickActions from '../../components/DashboardQuickActions';
import RecentActivity from '../../components/RecentActivity';
import { Link } from 'react-router-dom';
import {
  FileText, Clock, CheckCircle, UserPlus,
  Activity, Heart, Users, TrendingUp, Upload, MapPin,
} from 'lucide-react';

export default function ClerkDashboard() {
  const { residents, requests, vitalEvents, marriages, divorces, migrations } = useData();
  const { user } = useAuth();

  const pending  = requests.filter(r => r.status === 'pending');
  const approved = requests.filter(r => r.status === 'approved');
  const today    = new Date().toDateString();

  const todayRequests  = requests.filter(r => new Date(r.createdAt).toDateString() === today);
  const todayResidents = residents.filter(r => new Date(r.createdAt).toDateString() === today);

  // FIX #18 — sort by createdAt not by id
  const recentRequests = useMemo(
    () => [...requests].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
    [requests]
  );

  const pendingMarriages = marriages.filter(m => m.status === 'pending').length;
  const pendingDivorces  = divorces.filter(d => d.status === 'pending').length;
  const pendingMigrations = migrations.filter(m => m.status === 'pending').length;

  const quickActions = [
    { to: '/clerk/register-resident', icon: UserPlus, label: 'Register New Resident' },
    { to: '/clerk/requests', icon: FileText, label: 'Process Requests', badge: pending.length },
    { to: '/clerk/vital-events', icon: Activity, label: 'Record Vital Event' },
    { to: '/clerk/marriage-divorce', icon: Heart, label: 'Marriage & Divorce', badge: pendingMarriages + pendingDivorces },
    { to: '/clerk/migrations', icon: MapPin, label: 'Migrations', badge: pendingMigrations },
    { to: '/clerk/upload-certificate', icon: Upload, label: 'Upload Certificate' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display font-bold text-gray-900 dark:text-white">
          Good {getGreeting()}, {user?.name?.split(' ')[0]}!
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Kebele {user?.kebele} · {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Today's activity banner */}
      {(todayRequests.length > 0 || todayResidents.length > 0) && (
        <div className="bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-xl p-4 flex items-center gap-3">
          <TrendingUp size={18} className="text-primary-600 dark:text-primary-400 shrink-0" />
          <p className="text-sm text-primary-800 dark:text-primary-300">
            Today: <strong>{todayRequests.length}</strong> new request{todayRequests.length !== 1 ? 's' : ''}
            {todayResidents.length > 0 && <>, <strong>{todayResidents.length}</strong> new resident{todayResidents.length !== 1 ? 's' : ''} registered</>}
          </p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Residents"    value={residents.length}   icon={Users}       color="brand"   sub="Registered" />
        <StatCard title="Pending Requests"   value={pending.length}     icon={Clock}       color="gold"    sub="Awaiting action" />
        <StatCard title="Approved Today"     value={todayRequests.filter(r=>r.status==='approved').length} icon={CheckCircle} color="emerald" sub="Today" />
        <StatCard title="Vital Events"       value={vitalEvents.length} icon={Activity}    color="brand"   sub="All time" />
      </div>

      {/* Civil status alert */}
      {(pendingMarriages > 0 || pendingDivorces > 0) && (
        <div className="grid sm:grid-cols-2 gap-4">
          {pendingMarriages > 0 && (
            <Link to="/clerk/marriage-divorce"
              className="card p-4 flex items-center gap-3 hover:shadow-md transition-shadow border-pink-200 dark:border-pink-800/50 bg-pink-50/50 dark:bg-pink-900/10">
              <Heart size={18} className="text-pink-600 shrink-0" />
              <p className="text-sm text-pink-800 dark:text-pink-300">
                <strong>{pendingMarriages}</strong> marriage{pendingMarriages !== 1 ? 's' : ''} pending approval
              </p>
            </Link>
          )}
          {pendingDivorces > 0 && (
            <Link to="/clerk/marriage-divorce"
              className="card p-4 flex items-center gap-3 hover:shadow-md transition-shadow border-amber-200 dark:border-amber-800/50 bg-amber-50/50 dark:bg-amber-900/10">
              <FileText size={18} className="text-amber-600 shrink-0" />
              <p className="text-sm text-amber-800 dark:text-amber-300">
                <strong>{pendingDivorces}</strong> divorce{pendingDivorces !== 1 ? 's' : ''} pending approval
              </p>
            </Link>
          )}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <RecentActivity
            items={recentRequests}
            viewAllTo="/clerk/requests"
            title="Recent Requests"
            emptyMsg="No requests yet."
          />
        </div>
        <DashboardQuickActions actions={quickActions} />
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}