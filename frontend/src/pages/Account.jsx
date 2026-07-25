import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { orderAPI, profileAPI } from '../services/api'

export default function Account() {
  const { user, logout } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('orders')
  const navigate = useNavigate()

  // Profile state
  const [profile, setProfile] = useState({
    name: '', email: '', phone: '',
    defaultAddress: '', defaultCity: '', defaultState: '', defaultPin: ''
  })
  const [profileLoading, setProfileLoading] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileSaved, setProfileSaved] = useState(false)

  // Password state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '', newPassword: '', confirmPassword: ''
  })
  const [passwordError, setPasswordError] = useState('')
  const [passwordSaved, setPasswordSaved] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)

  useEffect(() => {
    if (!user) { navigate('/login'); return }
    orderAPI.getByCustomer(user.email)
      .then(res => setOrders(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))

    profileAPI.get()
      .then(res => setProfile(res.data))
      .catch(() => setProfile(prev => ({
        ...prev, name: user.name, email: user.email
      })))
      .finally(() => setProfileLoading(false))
  }, [user])

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR', maximumFractionDigits: 0
    }).format(price)

  const statusColor = (status) => ({
    PENDING:   'text-amber-600 bg-amber-50',
    CONFIRMED: 'text-blue-600 bg-blue-50',
    SHIPPED:   'text-purple-600 bg-purple-50',
    DELIVERED: 'text-green-600 bg-green-50',
    CANCELLED: 'text-red-500 bg-red-50',
  }[status] || 'text-gray-600 bg-gray-50')

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setSavingProfile(true)
    setProfileSaved(false)
    try {
      const res = await profileAPI.update(profile)
      setProfile(res.data)
      setProfileSaved(true)
      setTimeout(() => setProfileSaved(false), 3000)
    } catch {
      alert('Failed to update profile. Please try again.')
    } finally {
      setSavingProfile(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    setPasswordError('')
    setPasswordSaved(false)

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('Passwords do not match')
      return
    }
    if (passwordForm.newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters')
      return
    }

    setChangingPassword(true)
    try {
      await profileAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      })
      setPasswordSaved(true)
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setTimeout(() => setPasswordSaved(false), 3000)
    } catch (err) {
      setPasswordError(
        err.response?.data?.error || 'Failed to change password'
      )
    } finally {
      setChangingPassword(false)
    }
  }

  if (!user) return null

  return (
    <div className="bg-white min-h-screen">

      {/* Header */}
      <div style={{borderBottom:'1px solid #e8e8e8'}} className="py-12 px-8">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs tracking-widest uppercase text-gray-400 mb-2">
            My account
          </p>
          <div className="flex items-end justify-between">
            <h1 className="font-serif text-4xl font-light">{user.name}</h1>
            <button
              onClick={() => { logout(); navigate('/') }}
              className="text-xs tracking-widest uppercase text-gray-400
                         hover:text-black transition-colors border-b
                         border-transparent hover:border-black pb-0.5"
            >
              Sign out
            </button>
          </div>
          <p className="text-sm text-gray-400 mt-1">{user.email}</p>
          <span className={`inline-block mt-2 text-xs px-3 py-1 rounded-full
            ${user.role === 'ADMIN'
              ? 'bg-black text-white'
              : 'bg-gray-100 text-gray-600'}`}>
            {user.role}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div style={{borderBottom:'1px solid #e8e8e8'}}>
        <div className="max-w-4xl mx-auto px-8 flex gap-8">
          {[
            { id: 'orders', label: 'Orders' },
            { id: 'profile', label: 'Profile' },
            { id: 'addresses', label: 'Addresses' },
            { id: 'security', label: 'Security' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-4 text-xs tracking-widest uppercase
                          border-b-2 transition-colors
                          ${activeTab === tab.id
                            ? 'border-black text-black'
                            : 'border-transparent text-gray-400 hover:text-black'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-8 py-10">

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <div>
            {loading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse bg-gray-50 h-24 rounded"/>
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-24">
                <p className="font-serif text-3xl font-light text-gray-300 mb-4">
                  No orders yet
                </p>
                <button
                  onClick={() => navigate('/products')}
                  className="text-xs tracking-widest uppercase border-b
                             border-black pb-0.5 hover:text-gray-500"
                >
                  Start shopping
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map(order => (
                  <div
                    key={order.id}
                    style={{border:'1px solid #e8e8e8'}}
                    className="p-6 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <p className="text-xs text-gray-400 mb-1">Order ID</p>
                        <p className="font-mono text-xs text-gray-600">
                          {order.id}
                        </p>
                      </div>
                      <span className={`text-xs px-3 py-1 rounded-full font-medium
                        ${statusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-gray-400 mb-1">Items</p>
                        <p className="text-sm text-gray-700">
                          {order.items?.length || 0} item(s)
                        </p>
                        {order.items?.slice(0, 2).map(item => (
                          <p key={item.productId}
                             className="text-xs text-gray-400 mt-0.5">
                            {item.productName} ×{item.quantity}
                          </p>
                        ))}
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-400 mb-1">Total</p>
                        <p className="font-serif text-xl font-light">
                          {formatPrice(order.totalAmount)}
                        </p>
                      </div>
                    </div>

                    {order.shippingAddress && (
                      <div style={{borderTop:'1px solid #e8e8e8'}}
                           className="mt-4 pt-4">
                        <p className="text-xs text-gray-400">
                          Shipping to: {order.shippingAddress}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PROFILE TAB */}
        {activeTab === 'profile' && (
          <div className="max-w-md">
            <p className="text-xs tracking-widest uppercase text-gray-400 mb-2">
              Personal information
            </p>
            <h2 className="font-serif text-2xl font-light mb-8">
              Edit your profile
            </h2>

            {profileLoading ? (
              <div className="space-y-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="animate-pulse bg-gray-100 h-10 rounded"/>
                ))}
              </div>
            ) : (
              <form onSubmit={handleProfileSave} className="space-y-6">
                <div>
                  <label className="text-xs tracking-widest uppercase
                                    text-gray-400 block mb-2">
                    Full name
                  </label>
                  <input
                    value={profile.name || ''}
                    onChange={e => setProfile({...profile, name: e.target.value})}
                    style={{borderBottom:'1px solid #e8e8e8'}}
                    className="w-full pb-2 text-sm outline-none bg-transparent
                               focus:border-black transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs tracking-widest uppercase
                                    text-gray-400 block mb-2">
                    Email address
                  </label>
                  <input
                    value={profile.email || ''}
                    disabled
                    style={{borderBottom:'1px solid #e8e8e8'}}
                    className="w-full pb-2 text-sm outline-none bg-transparent
                               text-gray-400 cursor-not-allowed"
                  />
                  <p className="text-xs text-gray-300 mt-1">
                    Email cannot be changed
                  </p>
                </div>

                <div>
                  <label className="text-xs tracking-widest uppercase
                                    text-gray-400 block mb-2">
                    Phone number
                  </label>
                  <input
                    value={profile.phone || ''}
                    onChange={e => setProfile({...profile, phone: e.target.value})}
                    placeholder="+91 98765 43210"
                    style={{borderBottom:'1px solid #e8e8e8'}}
                    className="w-full pb-2 text-sm outline-none bg-transparent
                               focus:border-black transition-colors"
                  />
                </div>

                {profileSaved && (
                  <div className="bg-green-50 text-green-700 text-sm px-4 py-3">
                    Profile updated successfully
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="w-full bg-black text-white text-xs tracking-widest
                             uppercase py-4 hover:bg-gray-800 transition-colors
                             disabled:bg-gray-300"
                >
                  {savingProfile ? 'Saving...' : 'Save changes'}
                </button>
              </form>
            )}

            <div style={{borderTop:'1px solid #e8e8e8'}}
                 className="mt-10 pt-8">
              <p className="text-xs tracking-widest uppercase
                            text-gray-400 mb-2">
                Account type
              </p>
              <p className="text-sm text-gray-800">{user.role}</p>
            </div>
          </div>
        )}

        {/* ADDRESSES TAB */}
        {activeTab === 'addresses' && (
          <div className="max-w-md">
            <p className="text-xs tracking-widest uppercase text-gray-400 mb-2">
              Default delivery address
            </p>
            <h2 className="font-serif text-2xl font-light mb-8">
              Saved address
            </h2>

            <form onSubmit={handleProfileSave} className="space-y-6">
              <div>
                <label className="text-xs tracking-widest uppercase
                                  text-gray-400 block mb-2">
                  Street address
                </label>
                <input
                  value={profile.defaultAddress || ''}
                  onChange={e => setProfile({
                    ...profile, defaultAddress: e.target.value
                  })}
                  placeholder="House no, Street, Area"
                  style={{borderBottom:'1px solid #e8e8e8'}}
                  className="w-full pb-2 text-sm outline-none bg-transparent
                             focus:border-black transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-xs tracking-widest uppercase
                                    text-gray-400 block mb-2">City</label>
                  <input
                    value={profile.defaultCity || ''}
                    onChange={e => setProfile({
                      ...profile, defaultCity: e.target.value
                    })}
                    style={{borderBottom:'1px solid #e8e8e8'}}
                    className="w-full pb-2 text-sm outline-none bg-transparent
                               focus:border-black transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs tracking-widest uppercase
                                    text-gray-400 block mb-2">State</label>
                  <input
                    value={profile.defaultState || ''}
                    onChange={e => setProfile({
                      ...profile, defaultState: e.target.value
                    })}
                    style={{borderBottom:'1px solid #e8e8e8'}}
                    className="w-full pb-2 text-sm outline-none bg-transparent
                               focus:border-black transition-colors"
                  />
                </div>
              </div>

              <div className="w-1/2">
                <label className="text-xs tracking-widest uppercase
                                  text-gray-400 block mb-2">
                  PIN code
                </label>
                <input
                  value={profile.defaultPin || ''}
                  onChange={e => setProfile({
                    ...profile, defaultPin: e.target.value
                  })}
                  style={{borderBottom:'1px solid #e8e8e8'}}
                  className="w-full pb-2 text-sm outline-none bg-transparent
                             focus:border-black transition-colors"
                />
              </div>

              {profileSaved && (
                <div className="bg-green-50 text-green-700 text-sm px-4 py-3">
                  Address saved successfully
                </div>
              )}

              <button
                type="submit"
                disabled={savingProfile}
                className="w-full bg-black text-white text-xs tracking-widest
                           uppercase py-4 hover:bg-gray-800 transition-colors
                           disabled:bg-gray-300"
              >
                {savingProfile ? 'Saving...' : 'Save address'}
              </button>
            </form>

            <p className="text-xs text-gray-400 mt-4">
              This address will be pre-filled at checkout. You can always
              enter a different address while placing an order.
            </p>
          </div>
        )}

        {/* SECURITY TAB */}
        {activeTab === 'security' && (
          <div className="max-w-md">
            <p className="text-xs tracking-widest uppercase text-gray-400 mb-2">
              Account security
            </p>
            <h2 className="font-serif text-2xl font-light mb-8">
              Change password
            </h2>

            <form onSubmit={handlePasswordChange} className="space-y-6">
              <div>
                <label className="text-xs tracking-widest uppercase
                                  text-gray-400 block mb-2">
                  Current password
                </label>
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={e => setPasswordForm({
                    ...passwordForm, currentPassword: e.target.value
                  })}
                  required
                  style={{borderBottom:'1px solid #e8e8e8'}}
                  className="w-full pb-2 text-sm outline-none bg-transparent
                             focus:border-black transition-colors"
                />
              </div>

              <div>
                <label className="text-xs tracking-widest uppercase
                                  text-gray-400 block mb-2">
                  New password
                </label>
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={e => setPasswordForm({
                    ...passwordForm, newPassword: e.target.value
                  })}
                  required
                  minLength={8}
                  style={{borderBottom:'1px solid #e8e8e8'}}
                  className="w-full pb-2 text-sm outline-none bg-transparent
                             focus:border-black transition-colors"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Minimum 8 characters
                </p>
              </div>

              <div>
                <label className="text-xs tracking-widest uppercase
                                  text-gray-400 block mb-2">
                  Confirm new password
                </label>
                <input
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={e => setPasswordForm({
                    ...passwordForm, confirmPassword: e.target.value
                  })}
                  required
                  style={{borderBottom:'1px solid #e8e8e8'}}
                  className="w-full pb-2 text-sm outline-none bg-transparent
                             focus:border-black transition-colors"
                />
              </div>

              {passwordError && (
                <div className="bg-red-50 text-red-600 text-sm px-4 py-3">
                  {passwordError}
                </div>
              )}

              {passwordSaved && (
                <div className="bg-green-50 text-green-700 text-sm px-4 py-3">
                  Password changed successfully
                </div>
              )}

              <button
                type="submit"
                disabled={changingPassword}
                className="w-full bg-black text-white text-xs tracking-widest
                           uppercase py-4 hover:bg-gray-800 transition-colors
                           disabled:bg-gray-300"
              >
                {changingPassword ? 'Updating...' : 'Update password'}
              </button>
            </form>

            <div style={{borderTop:'1px solid #e8e8e8'}}
                 className="mt-10 pt-8">
              <p className="text-xs tracking-widest uppercase
                            text-red-400 mb-4">
                Danger zone
              </p>
              <button
                onClick={() => { logout(); navigate('/') }}
                className="w-full border border-red-200 text-red-500 text-xs
                           tracking-widest uppercase py-4 hover:bg-red-50
                           transition-colors"
              >
                Sign out of all devices
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}