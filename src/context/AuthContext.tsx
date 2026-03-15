import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

interface AuthContextType {
  isAuthenticated: boolean
  username: string | null
  login: (username: string, password: string) => boolean
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

const VALID_USERNAME = 'testuser'
const VALID_PASSWORD = 'Test123'
const AUTH_STORAGE_KEY = 'employee_dashboard_auth'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY)
    return stored === 'true'
  })
  const [username, setUsername] = useState<string | null>(() => {
    return localStorage.getItem(AUTH_STORAGE_KEY + '_user')
  })

  useEffect(() => {
    localStorage.setItem(AUTH_STORAGE_KEY, String(isAuthenticated))
    if (username) {
      localStorage.setItem(AUTH_STORAGE_KEY + '_user', username)
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY + '_user')
    }
  }, [isAuthenticated, username])

  const login = (user: string, pass: string): boolean => {
    if (user === VALID_USERNAME && pass === VALID_PASSWORD) {
      setIsAuthenticated(true)
      setUsername(user)
      return true
    }
    return false
  }

  const logout = () => {
    setIsAuthenticated(false)
    setUsername(null)
    localStorage.removeItem(AUTH_STORAGE_KEY)
    localStorage.removeItem(AUTH_STORAGE_KEY + '_user')
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, username, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
