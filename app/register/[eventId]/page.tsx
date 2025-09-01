"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Trophy, Calendar, Clock, MapPin, User, Smartphone, Lock } from "lucide-react"
import { getEventById } from "@/lib/database"
import { storageUtils, type StoredRegistration } from "@/hooks/use-local-storage"

interface Event {
  id: number
  name: string
  description: string
  date: string
  time: string
  location: string
  entry_fee: number
  prize_pool: number
  status: "upcoming" | "ongoing" | "completed"
}

export default function RegisterPage() {
  const params = useParams()
  const router = useRouter()
  const { user, isLoading } = useAuth()
  const [event, setEvent] = useState<Event | null>(null)
  const [isRegistering, setIsRegistering] = useState(false)

  useEffect(() => {
    const loadEvent = async () => {
      const eventId = Number.parseInt(params.eventId as string)
      const eventData = await getEventById(eventId)
      setEvent(eventData)
    }

    loadEvent()
  }, [params.eventId])

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/")
    }
  }, [user, isLoading, router])

  const handleRegistration = async () => {
    if (!user || !event) return

    setIsRegistering(true)

    const registrationData: StoredRegistration = {
      eventId: event.id,
      userId: user.id,
      userName: user.name,
      userMobile: user.mobile,
      eventName: event.name,
      entryFee: event.entry_fee,
      timestamp: Date.now(),
      status: "pending",
    }

    storageUtils.saveRegistration(registrationData)

    // Simulate registration process
    await new Promise((resolve) => setTimeout(resolve, 1500))

    // Redirect to payment
    router.push(`/payment/${event.id}`)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-gray-900 border-gray-800">
          <CardHeader className="text-center">
            <Lock className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <CardTitle className="text-white">Access Denied</CardTitle>
            <CardDescription className="text-gray-400">
              You must be logged in to register for tournaments
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => router.push("/")}
              className="w-full bg-gradient-to-r from-cyan-500 to-pink-500 hover:from-cyan-600 hover:to-pink-600"
            >
              Go Back Home
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-white">Event not found</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-950 py-8 px-4">
      <div className="container mx-auto max-w-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Tournament Registration</h1>
          <p className="text-gray-400">Complete your registration for the tournament</p>
        </div>

        {/* Event Details Card */}
        <Card className="mb-6 bg-gray-900 border-gray-800">
          <CardHeader>
            <div className="flex items-start justify-between">
              <CardTitle className="text-xl text-white">{event.name}</CardTitle>
              <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/30">{event.status}</Badge>
            </div>
            <CardDescription className="text-gray-400">{event.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-cyan-400" />
                <span className="text-gray-300">{event.date}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-pink-400" />
                <span className="text-gray-300">{event.time}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-cyan-400" />
                <span className="text-gray-300">{event.location}</span>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                <div>
                  <p className="text-sm text-gray-400">Prize Pool</p>
                  <p className="font-bold text-white">{event.prize_pool} KSH</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-400">Entry Fee</p>
                <p className="font-bold text-white">{event.entry_fee} KSH</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* User Details Card */}
        <Card className="mb-6 bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">Your Details</CardTitle>
            <CardDescription className="text-gray-400">Confirm your registration details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-gray-300">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                <Input value={user.name} disabled className="pl-10 bg-gray-800 border-gray-700 text-white" />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300">Mobile Number</Label>
              <div className="relative">
                <Smartphone className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                <Input value={user.mobile} disabled className="pl-10 bg-gray-800 border-gray-700 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Registration Button */}
        <Button
          onClick={handleRegistration}
          disabled={isRegistering || event.status !== "upcoming"}
          className="w-full bg-gradient-to-r from-cyan-600 to-pink-600 hover:from-cyan-700 hover:to-pink-700 text-white py-6 text-lg font-semibold"
        >
          {isRegistering ? (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Processing Registration...
            </div>
          ) : (
            `Register & Pay ${event.entry_fee} KSH`
          )}
        </Button>
      </div>
    </div>
  )
}
