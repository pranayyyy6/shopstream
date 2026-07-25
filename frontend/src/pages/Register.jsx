import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await authAPI.register(form)
      const { token, email, name, role } = res.data
      login(token, { email, name, role })
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-screen flex">

      {/* Left image */}
      <div className="hidden md:block w-1/2 relative">
        <img
          src="https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&h=1000&fit=crop"
          alt="fashion"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/20"/>
        <div className="absolute bottom-12 left-12 text-white">
          <div className="font-serif text-5xl font-light mb-2">
            Join us.
          </div>
          <p className="text-white/60 text-sm tracking-wider">
            Create your ShopStream account today.
          </p>
        </div>
      </div>

      {/* Right form */}
      <div className="w-full md:w-1/2 flex items-center justify-center px-12">
        <div className="w-full max-w-sm">
          <p className="text-xs tracking-widest uppercase text-gray-400 mb-2">
            Get started
          </p>
          <h1 className="font-serif text-4xl font-light mb-10">
            Create account
          </h1>

          {error && (
            <div className="bg-red-50 text-red-500 text-sm px-4 py-3 mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="text-xs tracking-widest uppercase
                                text-gray-400 block mb-2">
                Full name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm({...form, name: e.target.value})}
                required
                style={{borderBottom: '1px solid #e8e8e8'}}
                className="w-full pb-3 text-sm outline-none
                           focus:border-black transition-colors bg-transparent"
              />
            </div>

            <div>
              <label className="text-xs tracking-widest uppercase
                                text-gray-400 block mb-2">
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({...form, email: e.target.value})}
                required
                style={{borderBottom: '1px solid #e8e8e8'}}
                className="w-full pb-3 text-sm outline-none
                           focus:border-black transition-colors bg-transparent"
              />
            </div>

            <div>
              <label className="text-xs tracking-widest uppercase
                                text-gray-400 block mb-2">
                Password
              </label>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm({...form, password: e.target.value})}
                required
                minLength={8}
                style={{borderBottom: '1px solid #e8e8e8'}}
                className="w-full pb-3 text-sm outline-none
                           focus:border-black transition-colors bg-transparent"
              />
              <p className="text-xs text-gray-400 mt-1">
                Minimum 8 characters
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white text-xs tracking-widest
                         uppercase py-4 hover:bg-gray-800 transition-colors
                         disabled:bg-gray-300"
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <div style={{borderTop: '1px solid #e8e8e8'}}
               className="mt-8 pt-8 text-center">
            <span className="text-sm text-gray-400">
              Already have an account?{' '}
            </span>
            <Link
              to="/login"
              className="text-sm text-black border-b border-black pb-0.5
                         hover:text-gray-500 hover:border-gray-500
                         transition-colors"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}