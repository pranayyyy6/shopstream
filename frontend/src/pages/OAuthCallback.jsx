import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function OAuthCallback() {
  const [searchParams] = useSearchParams()
  const { login } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const token = searchParams.get('token')
    const name  = searchParams.get('name')
    const email = searchParams.get('email')
    const role  = searchParams.get('role')

    if (token) {
      login(token, { name, email, role })
      navigate('/')
    } else {
      navigate('/login')
    }
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-black border-t-transparent
                        rounded-full animate-spin mx-auto mb-4"/>
        <p className="text-sm text-gray-500">Signing you in...</p>
      </div>
    </div>
  )
}