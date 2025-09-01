"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { storageUtils, type StoredUser } from "@/hooks/use-local-storage"

interface User {
  id: string
  mobile: string
  name: string
}

interface AuthContextType {
  user: User | null
  login: (mobile: string, name: string) => void
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const savedUser = storageUtils.getUser()
    if (savedUser) {
      setUser({
        id: savedUser.id,
        mobile: savedUser.mobile,
        name: savedUser.name,
      })
    }

    // Run cleanup on app start
    storageUtils.validateAndCleanup()
    setIsLoading(false)
  }, [])

  const login = (mobile: string, name: string) => {
    const newUser: StoredUser = {
      id: `user_${Date.now()}`,
      mobile,
      name,
      createdAt: Date.now(),
    }

    setUser({
      id: newUser.id,
      mobile: newUser.mobile,
      name: newUser.name,
    })

    storageUtils.saveUser(newUser)
  }

  const logout = () => {
    setUser(null)
    storageUtils.clearAllData()
  }

  return <AuthContext.Provider value={{ user, login, logout, isLoading }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
