"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, Calendar, MapPin, Clock, Lock } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/contexts/auth-context"
import { useState } from "react"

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

interface EventCardProps {
  event: Event
}

export function EventCard({ event }: EventCardProps) {
  const { user } = useAuth()
  const [showLoginPrompt, setShowLoginPrompt] = useState(false)

  const getStatusColor = (status: string) => {
    switch (status) {
      case "upcoming":
        return "bg-cyan-500/20 text-cyan-400 border-cyan-500/30"
      case "ongoing":
        return "bg-pink-500/20 text-pink-400 border-pink-500/30"
      case "completed":
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
      default:
        return "bg-cyan-500/20 text-cyan-400 border-cyan-500/30"
    }
  }

  const handleRegisterClick = () => {
    if (!user) {
      setShowLoginPrompt(true)
      setTimeout(() => setShowLoginPrompt(false), 3000)
      return
    }
  }

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border hover:border-cyan-500/50 transition-all duration-300 group">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <CardTitle className="text-xl font-bold text-foreground group-hover:text-cyan-400 transition-colors">
            {event.name}
          </CardTitle>
          <Badge className={`${getStatusColor(event.status)} capitalize`}>{event.status}</Badge>
        </div>
        <p className="text-muted-foreground text-sm text-pretty">{event.description}</p>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Event Details */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-cyan-400 flex-shrink-0" />
            <span className="text-muted-foreground truncate">{event.date}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-pink-400 flex-shrink-0" />
            <span className="text-muted-foreground truncate">{event.time}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-cyan-400 flex-shrink-0" />
            <span className="text-muted-foreground truncate">{event.location}</span>
          </div>
        </div>

        {/* Prize and Entry Fee */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0 p-4 bg-background/50 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500 flex-shrink-0" />
            <div>
              <p className="text-sm text-muted-foreground">Prize Pool</p>
              <p className="font-bold text-foreground">{event.prize_pool} KSH</p>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-sm text-muted-foreground">Entry Fee</p>
            <p className="font-bold text-foreground">{event.entry_fee} KSH</p>
          </div>
        </div>

        {showLoginPrompt && (
          <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            <div className="flex items-center gap-2 text-yellow-400">
              <Lock className="h-4 w-4" />
              <span className="text-sm font-medium">Please login to register for tournaments</span>
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter>
        {event.status === "upcoming" ? (
          user ? (
            <Link href={`/register/${event.id}`} className="w-full">
              <Button className="w-full bg-gradient-to-r from-cyan-600 to-pink-600 hover:from-cyan-700 hover:to-pink-700 text-white">
                Register Now
              </Button>
            </Link>
          ) : (
            <Button
              onClick={handleRegisterClick}
              className="w-full bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white"
            >
              <Lock className="w-4 h-4 mr-2" />
              Login to Register
            </Button>
          )
        ) : event.status === "ongoing" ? (
          <Button disabled className="w-full">
            Tournament In Progress
          </Button>
        ) : (
          <Button disabled className="w-full">
            Tournament Completed
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
