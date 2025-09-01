"use client"

import { useEffect } from "react"
import { HeroSection } from "@/components/hero-section"
import { EventCard } from "@/components/event-card"
import { getEvents, initializeDefaultData } from "@/lib/database"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { MessageCircle, Users, Trophy } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  const [events, setEvents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadEvents = async () => {
      initializeDefaultData()
      const eventsData = await getEvents()
      setEvents(eventsData)
      setLoading(false)
    }

    loadEvents()
  }, [])

  if (loading) {
    return (
      <main className="min-h-screen bg-background">
        <HeroSection />
        <section className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-foreground mb-4">Upcoming Tournaments</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Join the most competitive gaming tournaments in Kenya. Register now and compete for amazing prizes!
              </p>
            </div>
            <div className="flex justify-center">
              <div className="text-muted-foreground">Loading tournaments...</div>
            </div>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      <HeroSection />

      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-green-50/50 to-emerald-50/50 dark:from-green-950/20 dark:to-emerald-950/20">
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-6 sm:mb-8">
            <MessageCircle className="h-12 w-12 sm:h-16 sm:w-16 text-green-600 mx-auto mb-3 sm:mb-4" />
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3 sm:mb-4 px-4">
              Join Our Gaming Community
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto mb-4 sm:mb-6 px-4">
              Connect with fellow gamers, get tournament updates, submit payment screenshots, and stay updated with the
              latest gaming news in Kenya!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8 px-4">
            <div className="bg-card/80 backdrop-blur-sm border border-border rounded-lg p-4 sm:p-6">
              <Users className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 mx-auto mb-2 sm:mb-3" />
              <h3 className="font-semibold text-foreground mb-1 sm:mb-2 text-sm sm:text-base">Active Community</h3>
              <p className="text-xs sm:text-sm text-muted-foreground">Chat with gamers across Kenya</p>
            </div>
            <div className="bg-card/80 backdrop-blur-sm border border-border rounded-lg p-4 sm:p-6">
              <Trophy className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 mx-auto mb-2 sm:mb-3" />
              <h3 className="font-semibold text-foreground mb-1 sm:mb-2 text-sm sm:text-base">Tournament Updates</h3>
              <p className="text-xs sm:text-sm text-muted-foreground">Get notified about new events</p>
            </div>
            <div className="bg-card/80 backdrop-blur-sm border border-border rounded-lg p-4 sm:p-6">
              <MessageCircle className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 mx-auto mb-2 sm:mb-3" />
              <h3 className="font-semibold text-foreground mb-1 sm:mb-2 text-sm sm:text-base">Payment Support</h3>
              <p className="text-xs sm:text-sm text-muted-foreground">Submit screenshots & get help</p>
            </div>
          </div>

          <div className="px-4">
            <Link href="https://chat.whatsapp.com/Ep4JD0McEzWBM9ryJU6roP" target="_blank" rel="noopener noreferrer">
              <Button
                size="lg"
                className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white px-6 sm:px-8 py-3 text-base sm:text-lg"
              >
                Join WhatsApp Group Now
                <MessageCircle className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8" id="events">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3 sm:mb-4 px-4">Upcoming Tournaments</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto px-4 text-sm sm:text-base">
              Join the most competitive gaming tournaments in Kenya. Register now and compete for amazing prizes!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
