import { useMemo }  from 'react';
import { useData }  from '../../context/DataContext';
import { useAuth }  from '../../context/AuthContext';
import StatCard     from '../../components/StatCard';
import { FileText, Clock, CheckCircle, XCircle, Heart, TrendingUp } from 'lucide-react';
import { Link }     from 'react-router-dom';

export default function ResidentDashboard() {
  const { requests, marriages, divorces } = useData();
  const { user } = useAuth();

  // The backend scopes /requests to the current resident.
  // Filtering by residentId === user._id here would always return nothing
  // because residentId is a Resident ObjectId, not the User ObjectId.
  const myRequests = requests;

  const myMarriages = useMemo(() =>
    marriages.filter(m =>
      m.husbandName === user?.name ||
      m.wifeName    === user?.name ||
      m.applicantName === user?.name
    ),
  [marriages, user]);

  const myDivorces = useMemo(() =>
    divorces.filter(d =>
      d.partner1      === user?.name ||
      d.partner2      === user?.name ||
      d.applicantName === user?.name
    ),
  [divorces, user]);

  const pending  = myRequests.filter(r => r.status === 'pending');
  const approved = myRequests.filter(r => r.status === 'approved');
  const rejected = myRequests.filter(r => r.status === 'rejected');

  // FIX #8 — sort by createdAt, use _id as key
  const recent = [...myRequests]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 4);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display font-bold text-gray-900 dark:text-white">
          {greeting()}, {user?.name?.split(' ')[0]}!
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Kebele {user?.kebele} · House No. {user?.houseNo || 'N/A'}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Requests" value={myRequests.length} icon={FileText}    color="blue" />
        <StatCard title="Pending"        value={pending.length}    icon={Clock}       color="amber" />
        <StatCard title="Approved"       value={approved.length}   icon={CheckCircle} color="green" />
        <StatCard title="Rejected"       value={rejected.length}   icon={XCircle}     color="red" />
      </div>

      {/* Progress bar */}
      {myRequests.length > 0 && (
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp size={15} className="text-primary-600" />
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Request Progress</p>
          </div>
          <div className="flex h-2 rounded-full overflow-hidden gap-0.5">
            {approved.length > 0 && (
              <div className="bg-green-500 transition-all" style={{ width: `${approved.length / myRequests.length * 100}%` }} />
            )}
            {pending.length > 0 && (
              <div className="bg-amber-400 transition-all" style={{ width: `${pending.length / myRequests.length * 100}%` }} />
            )}
            {rejected.length > 0 && (
              <div className="bg-red-400 transition-all" style={{ width: `${rejected.length / myRequests.length * 100}%` }} />
            )}
          </div>
          <div className="flex gap-4 mt-2 text-xs text-gray-500">
            <span className="flex items-center gap-1"><span className="w-2 h-2 bg-green-500 rounded-full inline-block" />Approved</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 bg-amber-400 rounded-full inline-block" />Pending</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 bg-red-400 rounded-full inline-block" />Rejected</span>
          </div>
        </div>
      )}

      {/* Recent requests */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-gray-900 dark:text-white text-sm">Recent Requests</h3>
          <Link to="/resident/my-requests" className="text-xs text-primary-600 dark:text-primary-400 hover:underline">
            View all
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="mx-auto mb-2 text-gray-300 dark:text-gray-600" size={32} />
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">No requests yet.</p>
            <Link to="/resident/request" className="btn-primary text-xs">Request a Certificate</Link>
          </div>
        ) : (
          <div className="space-y-2">
            {recent.map(r => (
              // FIX #8 — use _id as key
              <div key={r._id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white capitalize">{r.type} Certificate</p>
                  <p className="text-xs text-gray-400">
                    {r.purpose && `${r.purpose} · `}
                    {new Date(r.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span className={`badge-${r.status}`}>{r.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Civil status */}
      {(myMarriages.length > 0 || myDivorces.length > 0) && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-gray-900 dark:text-white text-sm flex items-center gap-2">
              <Heart size={14} className="text-pink-500" /> Civil Status Records
            </h3>
            <Link to="/resident/civil-status" className="text-xs text-primary-600 dark:text-primary-400 hover:underline">View all</Link>
          </div>
          <div className="space-y-2">
            {myMarriages.map(m => (
              <div key={m._id} className="flex items-center justify-between p-3 rounded-lg bg-pink-50 dark:bg-pink-900/10">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Marriage · {m.date}</p>
                  <p className="text-xs text-gray-400">{m.husbandName} & {m.wifeName}</p>
                </div>
                <span className={`badge-${m.status}`}>{m.status}</span>
              </div>
            ))}
            {myDivorces.map(d => (
              <div key={d._id} className="flex items-center justify-between p-3 rounded-lg bg-amber-50 dark:bg-amber-900/10">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Divorce · {d.date}</p>
                  <p className="text-xs text-gray-400">{d.partner1} & {d.partner2}</p>
                </div>
                <span className={`badge-${d.status}`}>{d.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="card p-5 border-2 border-dashed border-primary-200 dark:border-primary-800/60 bg-primary-50/30 dark:bg-primary-900/10">
          <h3 className="font-semibold text-primary-800 dark:text-primary-300 text-sm mb-1">Need a certificate?</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">Request birth, death, or residency certificates online.</p>
          <Link to="/resident/request" className="btn-primary text-xs">Request Certificate →</Link>
        </div>
        <div className="card p-5 border-2 border-dashed border-pink-200 dark:border-pink-800/60 bg-pink-50/30 dark:bg-pink-900/10">
          <h3 className="font-semibold text-pink-700 dark:text-pink-300 text-sm mb-1">Civil Status Services</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">Request marriage or divorce certificates for official use.</p>
          <Link to="/resident/civil-status"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-pink-600 hover:bg-pink-700 text-white transition-all active:scale-95">
            Civil Status →
          </Link>
        </div>
      </div>
    </div>
  );
}