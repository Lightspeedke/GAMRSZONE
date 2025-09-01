"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth-context"
import { MobileLogin } from "./mobile-login"
import { User, LogOut } from "lucide-react"
import Image from "next/image"

export function AuthHeader() {
  const { user, logout, isLoading } = useAuth()
  const [showLogin, setShowLogin] = useState(false)

  if (isLoading) {
    return (
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gray-800 animate-pulse rounded-full" />
              <div className="w-32 h-6 bg-gray-800 animate-pulse rounded" />
            </div>
            <div className="w-20 h-10 bg-gray-800 animate-pulse rounded" />
          </div>
        </div>
      </header>
    )
  }

  if (showLogin && !user) {
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="relative">
          <Button
            onClick={() => setShowLogin(false)}
            className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-gray-800 hover:bg-gray-700 text-white z-10"
            size="sm"
          >
            ×
          </Button>
          <MobileLogin onClose={() => setShowLogin(false)} />
        </div>
      </div>
    )
  }

  return (
    <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image src="/gamers-zone-logo.png" alt="Gamers Zone KE" width={48} height={48} className="rounded-full" />
            <span className="text-xl font-bold text-white">Gamers Zone KE</span>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-white">
                  <User className="w-4 h-4 text-cyan-400" />
                  <span className="font-medium">{user.name}</span>
                  <span className="text-gray-400 text-sm">({user.mobile})</span>
                </div>
                <Button
                  onClick={logout}
                  variant="outline"
                  size="sm"
                  className="border-gray-700 text-gray-300 hover:bg-gray-800 bg-transparent"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </div>
            ) : (
              <Button
                onClick={() => setShowLogin(true)}
                className="bg-gradient-to-r from-cyan-500 to-pink-500 hover:from-cyan-600 hover:to-pink-600 text-white font-semibold"
              >
                <User className="w-4 h-4 mr-2" />
                Login
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
