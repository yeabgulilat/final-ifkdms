import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { Building2, Sun, Moon } from 'lucide-react'

export default function RegisterPage() {
  const { register } = useAuth()
  const { dark, toggle } = useTheme()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName:'', username:'', email:'', phone:'', kebele:'03', houseNo:'', password:'', confirm:'' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return }
    if (form.password.length < 8) { setError('Password must be at least 8 characters.'); return }
    setLoading(true)
    const res = await register(form.fullName, form.username, form.email, form.password)
    setLoading(false)
    if (res.success) navigate('/resident/dashboard', { replace: true })
    else setError(res.message)
  }

  return (
    <div className="min-h-screen bg-surface dark:bg-surface-dark flex flex-col">
      <div className="flex items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-primary-800 dark:bg-primary-600 flex items-center justify-center">
            <Building2 size={18} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-primary-800 dark:text-primary-400 font-display text-sm">IBKDMS</p>
            <p className="text-[10px] text-gray-400">Ifa Bula Kebele</p>
          </div>
        </Link>
        <button onClick={toggle} className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          {dark ? <Sun size={18}/> : <Moon size={18}/>}
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 py-8">
        <div className="w-full max-w-lg">
          <div className="card p-7">
            <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white mb-1">Resident Registration</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Create a resident account. Your role is set automatically — staff accounts are created by administrators.
            </p>

            {error && <div className="mb-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm px-4 py-2.5 rounded-lg">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className="label">Full Name</label><input className="input-field" required placeholder="Abebe Kebede" value={form.fullName} onChange={set('fullName')} /></div>
                <div><label className="label">Username</label><input className="input-field" required placeholder="abebe_k" value={form.username} onChange={set('username')} /></div>
                <div><label className="label">Kebele No.</label><input className="input-field" required value={form.kebele} onChange={set('kebele')} /></div>
                <div><label className="label">House No.</label><input className="input-field" required placeholder="B-142" value={form.houseNo} onChange={set('houseNo')} /></div>
              </div>
              <div><label className="label">Phone Number</label><input className="input-field" type="tel" placeholder="09XXXXXXXX" value={form.phone} onChange={set('phone')} /></div>
              <div><label className="label">Email Address</label><input className="input-field" type="email" required placeholder="your@email.com" value={form.email} onChange={set('email')} /></div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className="label">Password</label><input className="input-field" type="password" required minLength={6} placeholder="Min. 6 chars" value={form.password} onChange={set('password')} /></div>
                <div><label className="label">Confirm Password</label><input className="input-field" type="password" required placeholder="Repeat" value={form.confirm} onChange={set('confirm')} /></div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 flex items-center justify-center gap-2">
                {loading && <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"/>}
                {loading ? 'Creating…' : 'Create Account'}
              </button>
            </form>
          </div>
          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-5">
            Already have an account? <Link to="/login" className="text-primary-700 dark:text-primary-400 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
