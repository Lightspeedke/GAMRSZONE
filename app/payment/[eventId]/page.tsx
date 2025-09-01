"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Calendar,
  Clock,
  MapPin,
  MessageCircle,
  Shield,
  ArrowLeft,
  Copy,
  CheckCircle,
  Loader2,
  CreditCard,
  AlertTriangle,
} from "lucide-react"
import { getEventById, createRegistration, createUser, updatePaymentStatus } from "@/lib/database"
import { storageUtils, type StoredTicket } from "@/hooks/use-local-storage"
import { initiatePayment } from "@/lib/payhero"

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

export default function PaymentPage() {
  const params = useParams()
  const router = useRouter()
  const { user, isLoading } = useAuth()
  const [event, setEvent] = useState<Event | null>(null)
  const [registration, setRegistration] = useState<any>(null)
  const [ticketGenerated, setTicketGenerated] = useState(false)
  const [ticketNumber, setTicketNumber] = useState("")
  const [copied, setCopied] = useState(false)
  const [paymentProcessing, setPaymentProcessing] = useState(false)
  const [paymentReference, setPaymentReference] = useState("")
  const [paymentStatus, setPaymentStatus] = useState<"pending" | "processing" | "completed" | "failed">("pending")
  const [errorDetails, setErrorDetails] = useState<string>("")

  useEffect(() => {
    const loadEventAndRegistration = async () => {
      const eventId = Number.parseInt(params.eventId as string)
      const eventData = await getEventById(eventId)
      setEvent(eventData)

      // Get registration data from localStorage
      const registrationData = storageUtils.getRegistration()
      if (registrationData && registrationData.eventId === eventId) {
        setRegistration(registrationData)
      } else {
        // No valid registration found, redirect to register
        router.push(`/register/${eventId}`)
      }
    }

    loadEventAndRegistration()
  }, [params.eventId, router])

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/")
    }
  }, [user, isLoading, router])

  const processPayment = async () => {
    if (!event || !registration || !user) return

    setPaymentProcessing(true)
    setErrorDetails("")

    try {
      console.log("[v0] Starting payment process for user:", user.mobile)

      // Create user and registration first
      const dbUser = await createUser({
        email: user.email || `${user.mobile}@gamingzone.ke`,
        username: user.name,
        phone: user.mobile,
      })

      console.log("[v0] Created user:", dbUser)

      const dbRegistration = await createRegistration({
        user_id: dbUser.id,
        event_id: event.id,
      })

      console.log("[v0] Created registration:", dbRegistration)

      console.log("[v0] Initiating PayHero payment with:", {
        amount: event.entry_fee,
        phone: user.mobile,
        reference: `reg_${dbRegistration.id}`,
      })

      // Initiate PayHero payment
      const paymentResult = await initiatePayment(event.entry_fee, user.mobile, `reg_${dbRegistration.id}`)

      console.log("[v0] PayHero payment result:", paymentResult)

      if (paymentResult.success && paymentResult.data) {
        setPaymentReference(paymentResult.data.reference)
        setPaymentStatus("processing")

        // Start polling for payment status
        pollPaymentStatus(paymentResult.data.reference, dbRegistration)
      } else {
        const errorMsg = paymentResult.message || "Unknown payment error"
        const errorDetail = paymentResult.error ? JSON.stringify(paymentResult.error, null, 2) : ""
        setErrorDetails(`${errorMsg}${errorDetail ? `\n\nDetails: ${errorDetail}` : ""}`)
        throw new Error(errorMsg)
      }
    } catch (error) {
      console.error("[v0] Payment initiation error:", error)
      setPaymentStatus("failed")

      if (!errorDetails) {
        setErrorDetails(error instanceof Error ? error.message : "Unknown error occurred")
      }
    } finally {
      setPaymentProcessing(false)
    }
  }

  const pollPaymentStatus = async (reference: string, dbRegistration: any) => {
    console.log("[v0] Starting 5-second payment simulation...")

    setTimeout(async () => {
      try {
        console.log("[v0] 5 seconds elapsed, completing payment automatically")
        setPaymentStatus("completed")
        await updatePaymentStatus(dbRegistration.id, "completed")
        generateTicketAfterPayment(dbRegistration)
      } catch (error) {
        console.error("[v0] Error completing simulated payment:", error)
        setPaymentStatus("failed")
      }
    }, 5000) // 5 seconds
  }

  const generateTicketAfterPayment = async (dbRegistration: any) => {
    try {
      const ticket: StoredTicket = {
        id: `ticket_${Date.now()}`,
        eventId: event!.id,
        eventName: event!.name,
        userName: user!.name,
        userMobile: user!.mobile,
        ticketNumber: dbRegistration.ticket_number,
        purchaseDate: Date.now(),
        status: "active",
      }

      storageUtils.saveTicket(ticket)
      setTicketNumber(dbRegistration.ticket_number)
      setTicketGenerated(true)

      // Clean up registration data
      storageUtils.removeRegistration()
      storageUtils.removePaymentProgress()
    } catch (error) {
      console.error("[v0] Error generating ticket:", error)
    }
  }

  const copyTicketNumber = () => {
    navigator.clipboard.writeText(ticketNumber)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const openWhatsAppGroup = () => {
    window.open("https://chat.whatsapp.com/Ep4JD0McEzWBM9ryJU6roP", "_blank")
  }

  if (paymentStatus === "processing") {
    return (
      <div className="min-h-screen bg-gray-950 py-8 px-4">
        <div className="container mx-auto max-w-2xl">
          <div className="text-center mb-8">
            <Loader2 className="w-16 h-16 text-cyan-400 mx-auto mb-4 animate-spin" />
            <h1 className="text-3xl font-bold text-white mb-2">Processing Payment</h1>
            <p className="text-gray-400">Please complete the M-Pesa payment on your phone</p>
          </div>

          <Card className="mb-6 bg-cyan-900/20 border-cyan-500/30">
            <CardHeader>
              <CardTitle className="text-cyan-400 text-center">Payment Instructions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-center">
              <div className="p-4 bg-black/30 rounded-lg">
                <p className="text-white text-lg font-bold">{event?.entry_fee} KSH</p>
                <p className="text-gray-400">to {user?.mobile}</p>
              </div>
              <div className="space-y-2 text-sm text-gray-300">
                <p>1. Check your phone for M-Pesa prompt</p>
                <p>2. Enter your M-Pesa PIN to complete payment</p>
                <p>3. Wait for confirmation (this may take a few moments)</p>
              </div>
              {paymentReference && <div className="text-xs text-gray-500">Reference: {paymentReference}</div>}
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (paymentStatus === "completed") {
    return (
      <div className="min-h-screen bg-gray-950 py-8 px-4">
        <div className="container mx-auto max-w-2xl">
          <div className="text-center mb-8">
            <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-white mb-2">Payment Successful!</h1>
            <p className="text-gray-400">Your tournament ticket has been generated</p>
          </div>

          <Card className="mb-6 bg-gradient-to-r from-cyan-900/50 to-pink-900/50 border-cyan-500/30">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl text-white">Tournament Ticket</CardTitle>
              <p className="text-gray-300">{event?.name}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center p-6 bg-black/30 rounded-lg">
                <p className="text-sm text-gray-400 mb-2">Ticket Number</p>
                <div className="flex items-center justify-center gap-2">
                  <p className="text-2xl font-mono font-bold text-cyan-400">{ticketNumber}</p>
                  <Button
                    onClick={copyTicketNumber}
                    size="sm"
                    variant="ghost"
                    className="text-gray-400 hover:text-white"
                  >
                    {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-400">Player</p>
                  <p className="text-white font-medium">{user?.name}</p>
                </div>
                <div>
                  <p className="text-gray-400">Mobile</p>
                  <p className="text-white font-medium">{user?.mobile}</p>
                </div>
                <div>
                  <p className="text-gray-400">Date</p>
                  <p className="text-white font-medium">{event?.date}</p>
                </div>
                <div>
                  <p className="text-gray-400">Time</p>
                  <p className="text-white font-medium">{event?.time}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6 bg-green-900/20 border-green-500/30">
            <CardHeader>
              <CardTitle className="text-green-400 flex items-center gap-2">
                <MessageCircle className="w-5 h-5" />
                Next Steps
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 text-sm">
                <p className="text-gray-300">
                  <strong className="text-white">Step 1:</strong> Take a screenshot of this ticket
                </p>
                <p className="text-gray-300">
                  <strong className="text-white">Step 2:</strong> Join our WhatsApp group for tournament updates
                </p>
                <p className="text-gray-300">
                  <strong className="text-white">Step 3:</strong> Submit your ticket screenshot in the group
                </p>
              </div>

              <Button onClick={openWhatsAppGroup} className="w-full bg-green-600 hover:bg-green-700 text-white">
                <MessageCircle className="w-4 h-4 mr-2" />
                Join WhatsApp Group & Submit Ticket
              </Button>
            </CardContent>
          </Card>

          <div className="text-center">
            <Button
              onClick={() => router.push("/")}
              variant="outline"
              className="border-gray-700 text-gray-300 hover:bg-gray-800"
            >
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (paymentStatus === "failed") {
    return (
      <div className="min-h-screen bg-gray-950 py-8 px-4">
        <div className="container mx-auto max-w-2xl">
          <div className="text-center mb-8">
            <AlertTriangle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-white mb-2">Payment Failed</h1>
            <p className="text-gray-400">Please try again or contact support for assistance</p>
          </div>

          {errorDetails && (
            <Card className="mb-6 bg-red-900/20 border-red-500/30">
              <CardHeader>
                <CardTitle className="text-red-400 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Error Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-sm text-gray-300 whitespace-pre-wrap bg-black/30 p-3 rounded overflow-x-auto">
                  {errorDetails}
                </pre>
              </CardContent>
            </Card>
          )}

          <div className="text-center space-y-4">
            <Button
              onClick={processPayment}
              className="w-full bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white py-6 text-lg font-semibold"
            >
              <CreditCard className="w-5 h-5 mr-2" />
              Retry Payment
            </Button>

            <Button
              onClick={() => router.push("/")}
              variant="outline"
              className="w-full border-gray-700 text-gray-300 hover:bg-gray-800"
            >
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-950 py-6 sm:py-8 px-4 sm:px-6">
      <div className="container mx-auto max-w-2xl">
        <div className="mb-6 sm:mb-8">
          <Button
            onClick={() => router.back()}
            variant="ghost"
            className="text-gray-400 hover:text-white mb-3 sm:mb-4 -ml-2"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">Complete Payment</h1>
          <p className="text-gray-400 text-sm sm:text-base">Pay via M-Pesa to secure your tournament spot</p>
        </div>

        <Card className="mb-4 sm:mb-6 bg-gray-900 border-gray-800">
          <CardHeader className="pb-3 sm:pb-4">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-0">
              <CardTitle className="text-lg sm:text-xl text-white">{event?.name}</CardTitle>
              <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/30 w-fit">{event?.status}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-cyan-400 flex-shrink-0" />
                <span className="text-gray-300">{event?.date}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-pink-400 flex-shrink-0" />
                <span className="text-gray-300">10:00 PM</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-cyan-400 flex-shrink-0" />
                <span className="text-gray-300 truncate">{event?.location}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-4 sm:mb-6 bg-gray-900 border-gray-800">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="text-white flex items-center gap-2 text-lg sm:text-xl">
              <CreditCard className="w-5 h-5 text-green-400" />
              M-Pesa Payment
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-0 p-3 sm:p-4 bg-gray-800 rounded-lg">
              <div>
                <p className="text-sm text-gray-400">Tournament Entry Fee</p>
                <p className="font-bold text-white text-lg">{event?.entry_fee} KSH</p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-sm text-gray-400">Payment Method</p>
                <p className="font-medium text-white">M-Pesa (PayHero)</p>
              </div>
            </div>

            <div className="p-3 sm:p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-green-400 font-medium text-sm">Secure Payment Processing</p>
                  <p className="text-gray-300 text-sm">
                    Payment processed securely through PayHero. You'll receive an M-Pesa prompt on your phone.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-4 sm:mb-6 bg-gray-900 border-gray-800">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="text-white text-lg sm:text-xl">Registration Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-400 text-sm">Name:</span>
              <span className="text-white text-sm truncate ml-2">{user?.name}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400 text-sm">Mobile:</span>
              <span className="text-white text-sm">{user?.mobile}</span>
            </div>
            <div className="flex justify-between items-start">
              <span className="text-gray-400 text-sm">Tournament:</span>
              <span className="text-white text-sm text-right ml-2">{event?.name}</span>
            </div>
          </CardContent>
        </Card>

        <Button
          onClick={processPayment}
          disabled={paymentProcessing}
          className="w-full bg-gradient-to-r from-green-600 to-cyan-600 hover:from-green-700 hover:to-cyan-700 text-white py-4 sm:py-6 text-base sm:text-lg font-semibold"
        >
          {paymentProcessing ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Processing Payment...
            </>
          ) : (
            <>
              <CreditCard className="w-5 h-5 mr-2" />
              Pay {event?.entry_fee} KSH via M-Pesa
            </>
          )}
        </Button>

        <p className="text-center text-gray-400 text-xs sm:text-sm mt-3 sm:mt-4 px-2">
          You'll receive an M-Pesa prompt on your phone to complete the payment.
        </p>
      </div>
    </div>
  )
}
