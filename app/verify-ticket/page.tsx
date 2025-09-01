"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Search, CheckCircle, XCircle, Ticket, Trophy, Calendar, Clock, MapPin, User, Smartphone } from "lucide-react"
import { verifyTicket } from "@/lib/database"

interface VerificationResult {
  valid: boolean
  registration?: any
  event?: any
  user?: any
}

export default function VerifyTicketPage() {
  const [ticketNumber, setTicketNumber] = useState("")
  const [isVerifying, setIsVerifying] = useState(false)
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null)
  const [hasSearched, setHasSearched] = useState(false)

  const handleVerification = async () => {
    if (!ticketNumber.trim()) return

    setIsVerifying(true)
    setHasSearched(true)

    try {
      const result = await verifyTicket(ticketNumber.trim().toUpperCase())
      setVerificationResult(result)
    } catch (error) {
      console.error("[v0] Verification error:", error)
      setVerificationResult({ valid: false })
    } finally {
      setIsVerifying(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleVerification()
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 py-8 px-4">
      <div className="container mx-auto max-w-2xl">
        <div className="text-center mb-8">
          <Ticket className="w-16 h-16 text-cyan-400 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-white mb-2">Verify Tournament Ticket</h1>
          <p className="text-gray-400">Enter your ticket number to verify its authenticity and details</p>
        </div>

        {/* Verification Form */}
        <Card className="mb-6 bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Search className="w-5 h-5 text-cyan-400" />
              Ticket Verification
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-gray-300">Ticket Number</Label>
              <div className="relative">
                <Ticket className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                <Input
                  value={ticketNumber}
                  onChange={(e) => setTicketNumber(e.target.value.toUpperCase())}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter ticket number (e.g., GZ250906ABC123)"
                  className="pl-10 bg-gray-800 border-gray-700 text-white placeholder-gray-500"
                  maxLength={20}
                />
              </div>
              <p className="text-xs text-gray-500">Ticket numbers start with "GZ" followed by date and unique code</p>
            </div>

            <Button
              onClick={handleVerification}
              disabled={isVerifying || !ticketNumber.trim()}
              className="w-full bg-gradient-to-r from-cyan-600 to-pink-600 hover:from-cyan-700 hover:to-pink-700 text-white"
            >
              {isVerifying ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Verifying...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4" />
                  Verify Ticket
                </div>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Verification Results */}
        {hasSearched && verificationResult && (
          <Card
            className={`mb-6 ${verificationResult.valid ? "bg-green-900/20 border-green-500/30" : "bg-red-900/20 border-red-500/30"}`}
          >
            <CardHeader>
              <div className="flex items-center gap-3">
                {verificationResult.valid ? (
                  <CheckCircle className="w-6 h-6 text-green-400" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-400" />
                )}
                <CardTitle className={verificationResult.valid ? "text-green-400" : "text-red-400"}>
                  {verificationResult.valid ? "Valid Ticket" : "Invalid Ticket"}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {verificationResult.valid ? (
                <div className="space-y-6">
                  {/* Ticket Status */}
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Status:</span>
                    <Badge className="bg-green-500/20 text-green-400 border-green-500/30">VERIFIED</Badge>
                  </div>

                  {/* Event Details */}
                  {verificationResult.event && (
                    <div className="space-y-4">
                      <h3 className="text-white font-medium border-b border-gray-700 pb-2">Event Details</h3>
                      <div className="grid grid-cols-1 gap-4">
                        <div className="flex items-center gap-3">
                          <Trophy className="w-5 h-5 text-yellow-500" />
                          <div>
                            <p className="text-sm text-gray-400">Tournament</p>
                            <p className="text-white font-medium">{verificationResult.event.name}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-cyan-400" />
                            <div>
                              <p className="text-gray-400">Date</p>
                              <p className="text-white">{verificationResult.event.date}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-pink-400" />
                            <div>
                              <p className="text-gray-400">Time</p>
                              <p className="text-white">{verificationResult.event.time}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-cyan-400" />
                            <div>
                              <p className="text-gray-400">Location</p>
                              <p className="text-white">{verificationResult.event.location}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Player Details */}
                  {verificationResult.user && (
                    <div className="space-y-4">
                      <h3 className="text-white font-medium border-b border-gray-700 pb-2">Player Details</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex items-center gap-3">
                          <User className="w-5 h-5 text-cyan-400" />
                          <div>
                            <p className="text-sm text-gray-400">Name</p>
                            <p className="text-white font-medium">{verificationResult.user.username}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Smartphone className="w-5 h-5 text-pink-400" />
                          <div>
                            <p className="text-sm text-gray-400">Mobile</p>
                            <p className="text-white font-medium">{verificationResult.user.phone}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Registration Details */}
                  {verificationResult.registration && (
                    <div className="space-y-4">
                      <h3 className="text-white font-medium border-b border-gray-700 pb-2">Registration Details</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Ticket Number:</span>
                          <span className="text-white font-mono">{verificationResult.registration.ticket_number}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Payment Status:</span>
                          <Badge
                            className={
                              verificationResult.registration.payment_status === "completed"
                                ? "bg-green-500/20 text-green-400 border-green-500/30"
                                : "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
                            }
                          >
                            {verificationResult.registration.payment_status.toUpperCase()}
                          </Badge>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Registration Date:</span>
                          <span className="text-white">
                            {new Date(verificationResult.registration.created_at).toLocaleDateString("en-KE", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-red-400 mb-2">This ticket number is not valid or does not exist.</p>
                  <p className="text-gray-400 text-sm">
                    Please check the ticket number and try again. Make sure you've entered the complete ticket number.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Instructions */}
        <Card className="bg-gray-900/50 border-gray-800">
          <CardContent className="p-4">
            <h3 className="text-white font-medium mb-3">How to use ticket verification:</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li className="flex items-start gap-2">
                <span className="text-cyan-400 mt-1">•</span>
                Enter your complete ticket number (starts with "GZ")
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-400 mt-1">•</span>
                Ticket numbers are case-insensitive
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-400 mt-1">•</span>
                Valid tickets will show event and player details
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-400 mt-1">•</span>
                Contact support if you believe there's an error
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
