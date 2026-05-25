import { useState, useEffect, useRef } from 'react';
import { useAuth }  from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import UserMenu     from './UserMenu';
import LanguageSwitcher from './LanguageSwitcher';
import { Sun, Moon, Menu, Bell, CheckCheck } from 'lucide-react';
import api          from '../lib/api';
import { Link }     from 'react-router-dom';

export default function Navbar({ onMenuToggle, pageTitle }) {
  const { user }     = useAuth();
  const { dark, toggle } = useTheme();

  const [notes,     setNotes]     = useState([]);
  const [unread,    setUnread]    = useState(0);
  const [open,      setOpen]      = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!user) return;
    const load = () => {
      api.get('/notifications')
        .then(res => { setNotes(res.data); setUnread(res.unread); })
        .catch(() => {});
    };
    load();
    const timer = setInterval(load, 30000); // poll every 30s
    return () => clearInterval(timer);
  }, [user]);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    setNotes(prev => prev.map(n => ({ ...n, read: true })));
    setUnread(0);
  };

  const TYPE_COLOR = {
    success: 'text-green-500',
    warning: 'text-amber-500',
    error:   'text-red-500',
    info:    'text-blue-500',
  };

  return (
    <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700/60 flex items-center px-4 gap-4 sticky top-0 z-20 shrink-0">
      <button className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors" onClick={onMenuToggle}>
        <Menu size={20} />
      </button>

      <div className="flex-1">
        <h1 className="text-sm font-semibold text-gray-900 dark:text-white hidden sm:block">{pageTitle}</h1>
      </div>

      <div className="flex items-center gap-2">
        <LanguageSwitcher />
        <button type="button" onClick={toggle}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors">
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notification bell */}
        <div className="relative" ref={ref}>
          <button onClick={() => setOpen(o => !o)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors relative">
            <Bell size={18} />
            {unread > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center font-bold">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>

          {open && (
            <div className="absolute right-0 top-full mt-2 w-80 card shadow-2xl z-50 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                <p className="font-semibold text-sm text-gray-900 dark:text-white">Notifications</p>
                {unread > 0 && (
                  <button onClick={markAllRead}
                    className="flex items-center gap-1 text-xs text-primary-600 dark:text-primary-400 hover:underline">
                    <CheckCheck size={12} /> Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-gray-50 dark:divide-gray-700/50">
                {notes.length === 0 ? (
                  <p className="text-center text-sm text-gray-400 py-8">No notifications yet.</p>
                ) : notes.map(n => (
                  <div key={n._id}
                    className={`px-4 py-3 text-sm cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${!n.read ? 'bg-primary-50/50 dark:bg-primary-900/10' : ''}`}
                    onClick={async () => {
                      if (!n.read) {
                        await api.patch(`/notifications/${n._id}/read`);
                        setNotes(prev => prev.map(x => x._id === n._id ? { ...x, read: true } : x));
                        setUnread(u => Math.max(0, u - 1));
                      }
                      setOpen(false);
                    }}>
                    <div className="flex items-start gap-2">
                      <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${!n.read ? 'bg-primary-500' : 'bg-transparent'}`} />
                      <div>
                        <p className={`font-medium ${TYPE_COLOR[n.type] ?? ''}`}>{n.title}</p>
                        <p className="text-gray-500 dark:text-gray-400 text-xs mt-0.5 leading-relaxed">{n.message}</p>
                        <p className="text-gray-400 text-xs mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-4 py-2 border-t border-gray-100 dark:border-gray-700">
                <Link to="/resident/my-requests" onClick={() => setOpen(false)}
                  className="text-xs text-primary-600 dark:text-primary-400 hover:underline">
                  View all requests →
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="pl-3 border-l border-gray-200 dark:border-gray-700">
          <UserMenu />
        </div>
      </div>
    </header>
  );
}