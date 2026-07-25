import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Navbar() {
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const { user, logout } = useAuth()
  const { totalItems } = useCart()
  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    setSearchOpen(false)
    navigate(`/products?search=${searchQuery}`)
  }

  return (
    <>
      <nav style={{borderBottom:'1px solid #e8e8e8'}}
           className="sticky top-0 z-50 bg-white">
        <div className="max-w-7xl mx-auto px-8">
          <div className="flex items-center justify-between h-16">

            {/* Left nav */}
            <div className="flex items-center gap-8">
              <Link to="/men"
                className="text-xs tracking-widest uppercase text-gray-500
                           hover:text-black transition-colors font-medium">
                Men
              </Link>
              <Link to="/women"
                className="text-xs tracking-widest uppercase text-gray-500
                           hover:text-black transition-colors font-medium">
                Women
              </Link>
              <Link to="/products?category=Electronics"
                className="text-xs tracking-widest uppercase text-gray-500
                           hover:text-black transition-colors font-medium">
                Electronics
              </Link>
              <Link to="/products?category=Sports"
                className="text-xs tracking-widest uppercase text-gray-500
                           hover:text-black transition-colors font-medium">
                Sports
              </Link>
            </div>

            {/* Center logo */}
            <Link to="/" className="absolute left-1/2 -translate-x-1/2">
              <div className="text-center">
                <div className="text-xs tracking-widest text-gray-400 uppercase">
                  The House of
                </div>
                <div className="font-serif text-3xl font-light tracking-wider
                               text-black leading-none">
                  ShopStream
                </div>
              </div>
            </Link>

            {/* Right icons */}
            <div className="flex items-center gap-6">
              <button onClick={() => setSearchOpen(true)}
                className="text-gray-500 hover:text-black transition-colors">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" strokeWidth="1.5">
                  <circle cx="11" cy="11" r="8"/>
                  <path d="m21 21-4.35-4.35"/>
                </svg>
              </button>

              {user ? (
                <Link to="/account"
                  className="text-xs tracking-widest uppercase text-gray-500
                             hover:text-black transition-colors">
                  {user.name?.split(' ')[0]}
                </Link>
              ) : (
                <Link to="/login"
                  className="text-xs tracking-widest uppercase text-gray-500
                             hover:text-black transition-colors">
                  Sign in
                </Link>
              )}

              <Link to="/cart" className="relative">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" strokeWidth="1.5"
                     className="text-gray-500 hover:text-black transition-colors">
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <path d="M16 10a4 4 0 0 1-8 0"/>
                </svg>
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-black text-white
                                   text-xs rounded-full w-4 h-4 flex items-center
                                   justify-center">
                    {totalItems}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Search overlay */}
      {searchOpen && (
        <div className="fixed inset-0 bg-white z-50 flex items-center
                        justify-center">
          <button onClick={() => setSearchOpen(false)}
            className="absolute top-6 right-8 text-gray-400 hover:text-black">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" strokeWidth="1">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
          <form onSubmit={handleSearch} className="w-full max-w-2xl px-8">
            <div className="text-xs tracking-widest uppercase text-gray-400
                            mb-6 text-center">
              What are you looking for?
            </div>
            <input
              autoFocus
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full text-3xl font-serif font-light text-center
                         border-0 border-b border-gray-200 pb-4 outline-none
                         placeholder-gray-300"
            />
            <button type="submit"
              className="w-full mt-8 py-3 bg-black text-white text-xs
                         tracking-widest uppercase hover:bg-gray-800
                         transition-colors">
              Search
            </button>
          </form>
        </div>
      )}
    </>
  )
}