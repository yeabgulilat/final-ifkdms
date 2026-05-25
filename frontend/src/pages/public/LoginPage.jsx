import { useState } from 'react';
import {
  Link,
  useNavigate,
  useLocation,
  useSearchParams
} from 'react-router-dom';

import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Building2, Sun, Moon, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

const ROLE_HOME = {
  superadmin: '/superadmin',
  admin: '/admin',
  clerk: '/clerk',
  resident: '/resident'
};

const IS_DEV = import.meta.env.DEV;

export default function LoginPage() {
  const { login } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  // ✅ hooks MUST be here
  const [searchParams] = useSearchParams();

  // ✅ safe usage AFTER hook
  const sessionExpired = searchParams.get('expired') === '1';

  const [form, setForm] = useState({
    identifier: '',
    password: ''
  });

  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    await new Promise((r) => setTimeout(r, 400));

    const result = await login(
      form.identifier.trim(),
      form.password
    );

    setLoading(false);

    if (result.success) {
      const dest =
        location.state?.from?.pathname ??
        ROLE_HOME[result.user.role] ??
        '/resident';

      navigate(dest, { replace: true });
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-surface dark:bg-surface-dark flex flex-col">

      {/* HEADER */}
      <div className="flex items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-primary-800 dark:bg-primary-600 flex items-center justify-center">
            <Building2 size={18} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-primary-800 dark:text-primary-400 text-sm leading-none">
              IBKDMS
            </p>
            <p className="text-[10px] text-gray-400">
              Ifa Bula Kebele
            </p>
          </div>
        </Link>

        <button
          onClick={toggle}
          className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>

      {/* BODY */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">

          <div className="card p-8">

            <h2 className="text-2xl font-bold mb-1">
              Sign In
            </h2>

            <p className="text-sm text-gray-500 mb-6">
              Your access level is determined automatically.
            </p>

            {/* SESSION EXPIRED */}
            {sessionExpired && (
              <div className="mb-4 bg-amber-50 border border-amber-200 text-amber-800 text-sm px-4 py-3 rounded-xl">
                Your session expired. Please sign in again.
              </div>
            )}

            {/* FORM */}
            <form onSubmit={handleSubmit} className="space-y-4">

              <div>
                <label className="label">
                  Email or Username
                </label>

                <input
                  className="input-field"
                  type="text"
                  placeholder="e.g. dawit or email@ibkdms.gov.et"
                  required
                  value={form.identifier}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      identifier: e.target.value
                    })
                  }
                />
              </div>

              <div>
                <label className="label">
                  Password
                </label>

                <div className="relative">
                  <input
                    className="input-field pr-10"
                    type={showPw ? 'text' : 'password'}
                    placeholder="••••••••"
                    required
                    value={form.password}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        password: e.target.value
                      })
                    }
                  />

                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-2.5 flex items-center justify-center gap-2"
              >
                {loading && (
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                )}
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-gray-100 dark:border-gray-700 space-y-2 text-center text-sm text-gray-500 dark:text-gray-400">
              <p>
                Resident?{' '}
                <Link to="/login/resident" className="text-primary-700 dark:text-emerald font-medium hover:underline">
                  Resident portal
                </Link>
                {' · '}
                <Link to="/register" className="text-primary-700 dark:text-emerald font-medium hover:underline">
                  Register
                </Link>
              </p>
              {/* <p>
                Staff?{' '}
                <Link to="/login/staff" className="text-primary-700 dark:text-emerald font-medium hover:underline">
                  Staff sign in
                </Link>
                {' · '}
                <Link to="/verify" className="text-primary-700 dark:text-emerald font-medium hover:underline">
                  Verify certificate
                </Link>
              </p> */}
            </div>

            {IS_DEV && (
              <div className="mt-6 pt-5 border-t">
                <p className="text-xs mb-3 text-gray-500">
                  Dev shortcuts:
                </p>

                <div className="grid grid-cols-2 gap-2">

                  {[
                    { label: 'Resident', id: 'resident@ibkdms.gov.et', pw: 'Resident@2024', badge: 'resident'},
                    { label: 'Clerk', id: 'clerk@ibkdms.gov.et', pw: 'ClerkUser@2024', badge: 'clerk' },
                    { label: 'Admin', id: 'admin@ibkdms.gov.et', pw: 'AdminUser@2024', badge: 'admin' },
                    { label: 'Super Admin', id: 'superadmin@ibkdms.gov.et', pw: 'SuperAdmin@2024', badge: 'superadmin' }
                  ].map((d) => (
                    <button
                      key={d.label}
                      type="button"
                      onClick={() =>
                        setForm({
                          identifier: d.id,
                          password: d.pw
                        })
                      }
                      className="px-3 py-2 border border-primary-200 dark:border-primary-800 rounded-lg text-left text-sm bg-primary-50 dark:bg-primary-900/30 hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-colors"
                    >
                      {d.label} 
                    </button>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}