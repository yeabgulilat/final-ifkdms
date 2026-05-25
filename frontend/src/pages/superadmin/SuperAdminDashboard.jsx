import { useState, useEffect } from 'react';
import { useAuth }   from '../../context/AuthContext';
import { useData }   from '../../context/DataContext';
import StatCard      from '../../components/StatCard';
import { Users, UserCircle, FileText, Activity, ShieldCheck,
         TrendingUp, Award, Heart, Scissors, RefreshCw } from 'lucide-react';
import { Link }      from 'react-router-dom';
import toast         from 'react-hot-toast';

export default function SuperAdminDashboard() {
  const { getUsers }                                          = useAuth();
  const { residents, requests, vitalEvents, marriages,
          divorces, stats, loadingData, refreshStats }        = useData();

  const [users,       setUsers]       = useState([]);
  const [loadingUsers,setLoadingUsers]= useState(true);

  useEffect(() => {
    getUsers()
      .then(res => setUsers(res.data))
      .catch(err => toast.error(err.message))
      .finally(() => setLoadingUsers(false));
  }, []);

  const totalUsers      = loadingUsers ? '…' : users.length;
  const activeUsers     = loadingUsers ? '…' : users.filter(u => u.status === 'active').length;
  const totalResidents  = stats?.totalResidents   ?? residents.length;
  const pendingRequests = stats?.pendingRequests  ?? requests.filter(r => r.status === 'pending').length;
  const totalEvents     = stats?.totalVitalEvents ?? vitalEvents.length;
  const totalMarriages  = stats?.totalMarriages   ?? marriages.length;
  const totalDivorces   = stats?.totalDivorces    ?? divorces.length;
  const totalRequests   = stats?.totalRequests    ?? requests.length;
  const approvedReqs    = stats?.approvedRequests ?? requests.filter(r => r.status === 'approved').length;

  // FIX #8 — sort by createdAt, key by _id
  const recentRequests = [...requests]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl text-white">
            <ShieldCheck size={26} />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-gray-900 dark:text-white">Super Admin Panel</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Full system authority · Ifa Bula Kebele</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-green-600 dark:text-green-400 text-sm font-medium">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse inline-block" />
            All Systems Operational
          </div>
          <button onClick={refreshStats} disabled={loadingData}
            className="btn-secondary text-xs flex items-center gap-1.5">
            <RefreshCw size={13} className={loadingData ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      {/* Primary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Users"       value={totalUsers}      icon={Users}       color="purple" sub="All roles" />
        <StatCard title="Active Users"      value={activeUsers}     icon={Award}       color="green"  sub="Currently active" />
        <StatCard title="Total Residents"   value={totalResidents}  icon={UserCircle}  color="blue"   sub="Registered" />
        <StatCard title="Vital Events"      value={totalEvents}     icon={Activity}    color="indigo" sub="All time" />
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Requests"    value={totalRequests}   icon={FileText}    color="amber"  />
        <StatCard title="Pending"           value={pendingRequests} icon={FileText}    color="red"    />
        <StatCard title="Marriages"         value={totalMarriages}  icon={Heart}       color="pink"   />
        <StatCard title="Divorces"          value={totalDivorces}   icon={Scissors}    color="rose"   />
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Recent requests */}
        <div className="lg:col-span-2 card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-gray-900 dark:text-white text-sm flex items-center gap-2">
              <TrendingUp size={15} className="text-emerald-500" /> Recent Activity
            </h3>
            <Link to="/admin/requests" className="text-xs text-primary-600 dark:text-primary-400 hover:underline">View all</Link>
          </div>
          {recentRequests.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No requests yet.</p>
          ) : (
            <div className="space-y-2">
              {recentRequests.map(r => (
                <div key={r._id} className="flex items-center justify-between py-2.5 border-b border-gray-50 dark:border-gray-700/50 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{r.residentName}</p>
                    <p className="text-xs text-gray-400 capitalize">
                      {r.type} certificate · {new Date(r.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`badge-${r.status}`}>{r.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick links */}
        <div className="card p-5">
          <h3 className="font-display font-semibold text-gray-900 dark:text-white text-sm mb-4">Quick Actions</h3>
          <div className="space-y-2">
            {[
              { to: '/superadmin/users',    label: 'Manage All Users',     badge: totalUsers },
              { to: '/superadmin/roles',    label: 'Roles & Permissions',  badge: null },
              { to: '/superadmin/system',   label: 'System Overview',      badge: null },
              { to: '/superadmin/settings', label: 'System Settings',      badge: null },
              { to: '/admin/requests',      label: 'Review Requests',      badge: pendingRequests > 0 ? pendingRequests : null },
              { to: '/admin/reports',       label: 'Reports & Statistics',  badge: null },
            ].map(({ to, label, badge }) => (
              <Link key={to} to={to}
                className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
                {badge != null && badge !== '…' && Number(badge) > 0 && (
                  <span className="badge-pending">{badge}</span>
                )}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}