import { createContext, useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { loginUser, registerUser } from '../api/auth'
import { getCurrentUser } from '../api/users'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const navigate = useNavigate()

  const loadUser = useCallback(async () => {
    if (!localStorage.getItem('token')) {
      setIsLoading(false)
      return
    }
    try {
      const currentUser = await getCurrentUser()
      setUser(currentUser)
      localStorage.setItem('user', JSON.stringify(currentUser))
    } catch (err) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      setToken(null)
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadUser()
  }, [loadUser])

  const login = async (credentials) => {
    const { access_token } = await loginUser(credentials)
    localStorage.setItem('token', access_token)
    setToken(access_token)
    await loadUser()
    toast.success('Welcome back!')
    navigate('/dashboard')
  }

  const register = async (payload) => {
    await registerUser(payload)
    toast.success('Account created. Please sign in.')
    navigate('/login')
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
    toast.success('Signed out')
    navigate('/login')
  }

  return (
    <AuthContext.Provider
      value={{ token, user, isLoading, login, register, logout, refreshUser: loadUser }}
    >
      {children}
    </AuthContext.Provider>
  )
}
