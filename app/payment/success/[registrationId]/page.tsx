"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Download, Share, Trophy, Calendar, Ticket } from "lucide-react"
import { storageUtils, type StoredTicket } from "@/hooks/use-local-storage"

export default function PaymentSuccessPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const [ticket, setTicket] = useState<StoredTicket | null>(null)
  const [isGeneratingTicket, setIsGeneratingTicket] = useState(true)

  useEffect(() => {
    const generateTicket = async () => {
      if (!user) return

      const registrationId = params.registrationId as string
      const registration = storageUtils.getRegistration()

      if (!registration) {
        router.push("/")
        return
      }

      // Generate unique ticket number
      const ticketNumber = `GZ${new Date().getFullYear().toString().slice(-2)}${String(new Date().getMonth() + 1).padStart(2, "0")}${String(new Date().getDate()).padStart(2, "0")}${Math.random().toString(36).substr(2, 6).toUpperCase()}`

      const newTicket: StoredTicket = {
        id: registrationId,
        eventId: registration.eventId,
        eventName: registration.eventName,
        userName: user.name,
        userMobile: user.mobile,
        ticketNumber,
        purchaseDate: Date.now(),
        status: "active",
      }

      // Save ticket to localStorage
      storageUtils.saveTicket(newTicket)

      // Update payment progress
      const paymentProgress = storageUtils.getPaymentProgress()
      if (paymentProgress) {
        storageUtils.savePaymentProgress({
          ...paymentProgress,
          status: "completed",
          paymentReference: registrationId,
        })
      }

      // Update registration status
      storageUtils.saveRegistration({
        ...registration,
        status: "completed",
      })

      setTicket(newTicket)
      setIsGeneratingTicket(false)
    }

    generateTicket()
  }, [params.registrationId, user, router])

  const handleScreenshot = () => {
    alert("Please take a screenshot of this page to save your ticket details!")
  }

  const handleShare = () => {
    if (navigator.share && ticket) {
      navigator.share({
        title: "Gaming Zone Tournament Ticket",
        text: `I'm registered for ${ticket.eventName}! Ticket: ${ticket.ticketNumber}`,
        url: window.location.href,
      })
    } else {
      // Fallback for browsers that don't support Web Share API
      navigator.clipboard.writeText(
        `Gaming Zone Tournament Ticket - ${ticket?.eventName} - Ticket: ${ticket?.ticketNumber}`,
      )
      alert("Ticket details copied to clipboard!")
    }
  }

  if (isGeneratingTicket) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Generating your ticket...</p>
        </div>
      </div>
    )
  }

  if (!ticket) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-white">Error generating ticket</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-950 py-8 px-4">
      <div className="container mx-auto max-w-2xl">
        {/* Success Header */}
        <div className="text-center mb-8">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-white mb-2">Payment Successful!</h1>
          <p className="text-gray-400">Your tournament registration is confirmed</p>
        </div>

        {/* Ticket Card */}
        <Card className="mb-6 bg-gradient-to-br from-gray-900 to-gray-800 border-cyan-500/30 shadow-2xl">
          <CardHeader className="text-center pb-4">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Ticket className="w-6 h-6 text-cyan-400" />
              <CardTitle className="text-2xl text-white">Tournament Ticket</CardTitle>
            </div>
            <Badge className="bg-green-500/20 text-green-400 border-green-500/30 mx-auto">CONFIRMED</Badge>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Ticket Number */}
            <div className="text-center p-4 bg-cyan-500/10 border border-cyan-500/20 rounded-lg">
              <p className="text-sm text-cyan-400 mb-1">Ticket Number</p>
              <p className="text-2xl font-bold text-white font-mono tracking-wider">{ticket.ticketNumber}</p>
            </div>

            {/* Event Details */}
            <div className="grid grid-cols-1 gap-4">
              <div className="flex items-center gap-3">
                <Trophy className="w-5 h-5 text-yellow-500" />
                <div>
                  <p className="text-sm text-gray-400">Tournament</p>
                  <p className="text-white font-medium">{ticket.eventName}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-cyan-400" />
                <div>
                  <p className="text-sm text-gray-400">Purchase Date</p>
                  <p className="text-white font-medium">
                    {new Date(ticket.purchaseDate).toLocaleDateString("en-KE", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Player Details */}
            <div className="border-t border-gray-700 pt-4">
              <h3 className="text-white font-medium mb-3">Player Details</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Name:</span>
                  <span className="text-white">{ticket.userName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Mobile:</span>
                  <span className="text-white">{ticket.userMobile}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Status:</span>
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                    {ticket.status.toUpperCase()}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Important Notice */}
        <Card className="mb-6 bg-yellow-500/10 border-yellow-500/20">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Download className="w-5 h-5 text-yellow-400 mt-0.5" />
              <div>
                <p className="text-yellow-400 font-medium text-sm mb-1">Important!</p>
                <p className="text-gray-300 text-sm">
                  Please take a screenshot of this ticket and save it to your device. You'll need to show this ticket
                  number at the tournament venue.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <Button
            onClick={handleScreenshot}
            className="bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white"
          >
            <Download className="w-4 h-4 mr-2" />
            Take Screenshot
          </Button>
          <Button
            onClick={handleShare}
            variant="outline"
            className="border-gray-700 text-gray-300 hover:bg-gray-800 bg-transparent"
          >
            <Share className="w-4 h-4 mr-2" />
            Share Ticket
          </Button>
        </div>

        {/* Navigation */}
        <div className="text-center">
          <Button onClick={() => router.push("/")} variant="ghost" className="text-gray-400 hover:text-white">
            Back to Home
          </Button>
        </div>
      </div>
    </div>
  )
}
