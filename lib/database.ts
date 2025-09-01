// LocalStorage-based database functions for the gaming zone website
// Data persists in browser localStorage

interface Event {
  id: number
  name: string
  description: string
  date: string
  time: string
  location: string
  entry_fee: number
  prize_pool: number
  max_participants: number
  current_participants: number
  status: "upcoming" | "ongoing" | "completed"
  created_at: string
}

interface User {
  id: number
  email: string
  username: string
  phone: string
  created_at: string
}

interface Registration {
  id: number
  user_id: number
  event_id: number
  ticket_number: string
  payment_status: "pending" | "completed" | "failed"
  payment_screenshot?: string
  created_at: string
}

const defaultEvents: Event[] = [
  {
    id: 1,
    name: "Warzone Tournament",
    description:
      "Battle Royale championship with the best players in Kenya. Show your skills and win big! Prize pool: 1500 KSH",
    date: "2025-09-06",
    time: "22:00",
    location: "Gaming Zone Nairobi",
    entry_fee: 50,
    prize_pool: 1500,
    max_participants: 32,
    current_participants: 0,
    status: "upcoming",
    created_at: new Date().toISOString(),
  },
]

function getFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch {
    return defaultValue
  }
}

function setToStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error("Failed to save to localStorage:", error)
  }
}

export async function getEvents(): Promise<Event[]> {
  await new Promise((resolve) => setTimeout(resolve, 100))
  const events = getFromStorage("gamingzone_events", defaultEvents)
  return events.filter((event) => event.status === "upcoming")
}

export async function getEventById(id: number): Promise<Event | null> {
  await new Promise((resolve) => setTimeout(resolve, 100))
  const events = getFromStorage("gamingzone_events", defaultEvents)
  return events.find((event) => event.id === id) || null
}

export async function createUser(userData: {
  email: string
  username: string
  phone: string
}): Promise<User> {
  await new Promise((resolve) => setTimeout(resolve, 100))

  const users = getFromStorage<User[]>("gamingzone_users", [])
  const newUser: User = {
    id: Date.now(),
    ...userData,
    created_at: new Date().toISOString(),
  }

  users.push(newUser)
  setToStorage("gamingzone_users", users)
  return newUser
}

export async function createRegistration(registrationData: {
  user_id: number
  event_id: number
}): Promise<Registration> {
  await new Promise((resolve) => setTimeout(resolve, 100))

  const registrations = getFromStorage<Registration[]>("gamingzone_registrations", [])
  const ticketNumber = generateTicketNumber()

  const newRegistration: Registration = {
    id: Date.now(),
    ...registrationData,
    ticket_number: ticketNumber,
    payment_status: "pending",
    created_at: new Date().toISOString(),
  }

  registrations.push(newRegistration)
  setToStorage("gamingzone_registrations", registrations)

  const events = getFromStorage("gamingzone_events", defaultEvents)
  const eventIndex = events.findIndex((e) => e.id === registrationData.event_id)
  if (eventIndex !== -1) {
    events[eventIndex].current_participants += 1
    setToStorage("gamingzone_events", events)
  }

  return newRegistration
}

export async function updatePaymentStatus(
  registrationId: number,
  status: "pending" | "completed" | "failed",
): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, 100))

  const registrations = getFromStorage<Registration[]>("gamingzone_registrations", [])
  const regIndex = registrations.findIndex((r) => r.id === registrationId)

  if (regIndex !== -1) {
    registrations[regIndex].payment_status = status
    setToStorage("gamingzone_registrations", registrations)
    return true
  }

  return false
}

export async function getRegistrationById(id: number): Promise<Registration | null> {
  await new Promise((resolve) => setTimeout(resolve, 100))
  const registrations = getFromStorage<Registration[]>("gamingzone_registrations", [])
  return registrations.find((r) => r.id === id) || null
}

export async function verifyTicket(ticketNumber: string): Promise<{
  valid: boolean
  registration?: Registration
  event?: Event
  user?: User
}> {
  await new Promise((resolve) => setTimeout(resolve, 100))

  const registrations = getFromStorage<Registration[]>("gamingzone_registrations", [])
  const registration = registrations.find((r) => r.ticket_number === ticketNumber)

  if (registration) {
    const events = getFromStorage("gamingzone_events", defaultEvents)
    const users = getFromStorage<User[]>("gamingzone_users", [])

    const event = events.find((e) => e.id === registration.event_id)
    const user = users.find((u) => u.id === registration.user_id)

    return {
      valid: true,
      registration,
      event,
      user,
    }
  }

  return { valid: false }
}

function generateTicketNumber(): string {
  const prefix = "GZ"
  const date = new Date().toISOString().slice(2, 10).replace(/-/g, "")
  const random = Math.random().toString(36).substring(2, 8).toUpperCase()
  return `${prefix}${date}${random}`
}

export async function getUserRegistrations(userId: number): Promise<
  {
    registration: Registration
    event: Event
  }[]
> {
  await new Promise((resolve) => setTimeout(resolve, 100))

  const registrations = getFromStorage<Registration[]>("gamingzone_registrations", [])
  const events = getFromStorage("gamingzone_events", defaultEvents)

  const userRegs = registrations.filter((r) => r.user_id === userId)

  return userRegs.map((registration) => {
    const event = events.find((e) => e.id === registration.event_id)!
    return { registration, event }
  })
}

export function initializeDefaultData(): void {
  if (typeof window === "undefined") return

  const existingEvents = getFromStorage("gamingzone_events", null)
  if (!existingEvents) {
    setToStorage("gamingzone_events", defaultEvents)
  }
}
