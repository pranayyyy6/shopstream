import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await authAPI.login(form)
      const { token, email, name, role } = res.data
      login(token, { email, name, role })
      navigate('/')
    } catch {
      setError('Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = () => {
    // Redirect to Spring Security Google OAuth
    window.location.href =
      'http://localhost:8083/oauth2/authorization/google'
  }

  return (
    <div className="h-screen flex">

      {/* Left image */}
      <div className="hidden md:block w-1/2 relative">
        <img
          src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800&h=1000&fit=crop"
          alt="fashion"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/20"/>
        <div className="absolute bottom-12 left-12 text-white">
          <div className="font-serif text-5xl font-light mb-2">
            ShopStream
          </div>
          <p className="text-white/60 text-sm tracking-wider">
            Premium products, delivered fast.
          </p>
        </div>
      </div>

      {/* Right form */}
      <div className="w-full md:w-1/2 flex items-center justify-center px-12">
        <div className="w-full max-w-sm">
          <p className="text-xs tracking-widest uppercase text-gray-400 mb-2">
            Welcome back
          </p>
          <h1 className="font-serif text-4xl font-light mb-8">Sign in</h1>

          {/* Google Sign In */}
          <button
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 border
                       border-gray-200 py-3 text-sm text-gray-700 hover:bg-gray-50
                       transition-colors mb-6"
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          {/* Divider */}
          <div className="flex items-center gap-4 mb-6">
            <div style={{height:'1px'}} className="flex-1 bg-gray-100"/>
            <span className="text-xs text-gray-400">or</span>
            <div style={{height:'1px'}} className="flex-1 bg-gray-100"/>
          </div>

          {error && (
            <div className="bg-red-50 text-red-500 text-sm px-4 py-3 mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="text-xs tracking-widest uppercase
                                text-gray-400 block mb-2">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({...form, email: e.target.value})}
                required
                style={{borderBottom:'1px solid #e8e8e8'}}
                className="w-full pb-3 text-sm outline-none bg-transparent"
              />
            </div>
            <div>
              <label className="text-xs tracking-widest uppercase
                                text-gray-400 block mb-2">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm({...form, password: e.target.value})}
                required
                style={{borderBottom:'1px solid #e8e8e8'}}
                className="w-full pb-3 text-sm outline-none bg-transparent"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white text-xs tracking-widest
                         uppercase py-4 hover:bg-gray-800 transition-colors
                         disabled:bg-gray-300"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div style={{borderTop:'1px solid #e8e8e8'}}
               className="mt-8 pt-8 text-center">
            <span className="text-sm text-gray-400">
              Don't have an account?{' '}
            </span>
            <Link to="/register"
              className="text-sm text-black border-b border-black pb-0.5">
              Create one
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}