"use client"

import { useState, useEffect } from "react"

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(initialValue)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    try {
      const item = window.localStorage.getItem(key)
      if (item) {
        setStoredValue(JSON.parse(item))
      }
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error)
    } finally {
      setIsLoading(false)
    }
  }, [key])

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      window.localStorage.setItem(key, JSON.stringify(valueToStore))
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error)
    }
  }

  const removeValue = () => {
    try {
      window.localStorage.removeItem(key)
      setStoredValue(initialValue)
    } catch (error) {
      console.error(`Error removing localStorage key "${key}":`, error)
    }
  }

  return [storedValue, setValue, removeValue, isLoading] as const
}

// Storage keys constants
export const STORAGE_KEYS = {
  USER: "gaming-zone-user",
  REGISTRATION: "gaming-zone-registration",
  PAYMENT_PROGRESS: "gaming-zone-payment-progress",
  USER_PREFERENCES: "gaming-zone-preferences",
  TICKETS: "gaming-zone-tickets",
} as const

// Type definitions for stored data
export interface StoredUser {
  id: string
  mobile: string
  name: string
  createdAt: number
}

export interface StoredRegistration {
  eventId: number
  userId: string
  userName: string
  userMobile: string
  eventName: string
  entryFee: number
  timestamp: number
  status: "pending" | "completed" | "failed"
}

export interface StoredPaymentProgress {
  registrationId: string
  eventId: number
  amount: number
  status: "initiated" | "processing" | "completed" | "failed"
  timestamp: number
  paymentReference?: string
}

export interface StoredTicket {
  id: string
  eventId: number
  eventName: string
  userName: string
  userMobile: string
  ticketNumber: string
  purchaseDate: number
  status: "active" | "used" | "expired"
}

export interface UserPreferences {
  theme: "dark" | "light"
  notifications: boolean
  language: "en" | "sw"
}

// Utility functions for specific storage operations
export const storageUtils = {
  // User management
  saveUser: (user: StoredUser) => {
    try {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user))
    } catch (error) {
      console.error("Error saving user:", error)
    }
  },

  getUser: (): StoredUser | null => {
    try {
      const user = localStorage.getItem(STORAGE_KEYS.USER)
      return user ? JSON.parse(user) : null
    } catch (error) {
      console.error("Error getting user:", error)
      return null
    }
  },

  removeUser: () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.USER)
    } catch (error) {
      console.error("Error removing user:", error)
    }
  },

  // Registration management
  saveRegistration: (registration: StoredRegistration) => {
    try {
      localStorage.setItem(STORAGE_KEYS.REGISTRATION, JSON.stringify(registration))
    } catch (error) {
      console.error("Error saving registration:", error)
    }
  },

  getRegistration: (): StoredRegistration | null => {
    try {
      const registration = localStorage.getItem(STORAGE_KEYS.REGISTRATION)
      return registration ? JSON.parse(registration) : null
    } catch (error) {
      console.error("Error getting registration:", error)
      return null
    }
  },

  removeRegistration: () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.REGISTRATION)
    } catch (error) {
      console.error("Error removing registration:", error)
    }
  },

  // Payment progress management
  savePaymentProgress: (progress: StoredPaymentProgress) => {
    try {
      localStorage.setItem(STORAGE_KEYS.PAYMENT_PROGRESS, JSON.stringify(progress))
    } catch (error) {
      console.error("Error saving payment progress:", error)
    }
  },

  getPaymentProgress: (): StoredPaymentProgress | null => {
    try {
      const progress = localStorage.getItem(STORAGE_KEYS.PAYMENT_PROGRESS)
      return progress ? JSON.parse(progress) : null
    } catch (error) {
      console.error("Error getting payment progress:", error)
      return null
    }
  },

  removePaymentProgress: () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.PAYMENT_PROGRESS)
    } catch (error) {
      console.error("Error removing payment progress:", error)
    }
  },

  // Tickets management
  saveTicket: (ticket: StoredTicket) => {
    try {
      const existingTickets = storageUtils.getTickets()
      const updatedTickets = [...existingTickets, ticket]
      localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(updatedTickets))
    } catch (error) {
      console.error("Error saving ticket:", error)
    }
  },

  getTickets: (): StoredTicket[] => {
    try {
      const tickets = localStorage.getItem(STORAGE_KEYS.TICKETS)
      return tickets ? JSON.parse(tickets) : []
    } catch (error) {
      console.error("Error getting tickets:", error)
      return []
    }
  },

  getTicketById: (ticketId: string): StoredTicket | null => {
    try {
      const tickets = storageUtils.getTickets()
      return tickets.find((ticket) => ticket.id === ticketId) || null
    } catch (error) {
      console.error("Error getting ticket by ID:", error)
      return null
    }
  },

  // User preferences
  savePreferences: (preferences: UserPreferences) => {
    try {
      localStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(preferences))
    } catch (error) {
      console.error("Error saving preferences:", error)
    }
  },

  getPreferences: (): UserPreferences => {
    try {
      const preferences = localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES)
      return preferences
        ? JSON.parse(preferences)
        : {
            theme: "dark",
            notifications: true,
            language: "en",
          }
    } catch (error) {
      console.error("Error getting preferences:", error)
      return {
        theme: "dark",
        notifications: true,
        language: "en",
      }
    }
  },

  // Cleanup utilities
  clearAllData: () => {
    try {
      Object.values(STORAGE_KEYS).forEach((key) => {
        localStorage.removeItem(key)
      })
    } catch (error) {
      console.error("Error clearing all data:", error)
    }
  },

  // Data validation and cleanup
  validateAndCleanup: () => {
    try {
      // Remove expired registrations (older than 24 hours)
      const registration = storageUtils.getRegistration()
      if (registration && Date.now() - registration.timestamp > 24 * 60 * 60 * 1000) {
        storageUtils.removeRegistration()
      }

      // Remove expired payment progress (older than 1 hour)
      const paymentProgress = storageUtils.getPaymentProgress()
      if (paymentProgress && Date.now() - paymentProgress.timestamp > 60 * 60 * 1000) {
        storageUtils.removePaymentProgress()
      }

      // Clean up old tickets (keep only last 50)
      const tickets = storageUtils.getTickets()
      if (tickets.length > 50) {
        const sortedTickets = tickets.sort((a, b) => b.purchaseDate - a.purchaseDate)
        const recentTickets = sortedTickets.slice(0, 50)
        localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(recentTickets))
      }
    } catch (error) {
      console.error("Error during cleanup:", error)
    }
  },
}
