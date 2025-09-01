"use client"

import { useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { XCircle, RefreshCw, ArrowLeft } from "lucide-react"
import { storageUtils } from "@/hooks/use-local-storage"

export default function PaymentFailedPage() {
  const params = useParams()
  const router = useRouter()

  useEffect(() => {
    // Update payment progress status
    const paymentProgress = storageUtils.getPaymentProgress()
    if (paymentProgress) {
      storageUtils.savePaymentProgress({
        ...paymentProgress,
        status: "failed",
      })
    }
  }, [])

  const handleRetryPayment = () => {
    const registration = storageUtils.getRegistration()
    if (registration) {
      router.push(`/payment/${registration.eventId}`)
    } else {
      router.push("/")
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Failed Header */}
        <div className="text-center mb-8">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-white mb-2">Payment Failed</h1>
          <p className="text-gray-400">Your tournament registration could not be completed</p>
        </div>

        {/* Error Details Card */}
        <Card className="mb-6 bg-gray-900 border-red-500/30">
          <CardHeader>
            <CardTitle className="text-white text-center">What happened?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p className="text-red-400 text-sm text-center">
                The payment could not be processed. This might be due to:
              </p>
              <ul className="text-gray-300 text-sm mt-3 space-y-1">
                <li>• Insufficient M-Pesa balance</li>
                <li>• Network connectivity issues</li>
                <li>• Payment timeout</li>
                <li>• Cancelled transaction</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="space-y-4">
          <Button
            onClick={handleRetryPayment}
            className="w-full bg-gradient-to-r from-cyan-600 to-pink-600 hover:from-cyan-700 hover:to-pink-700 text-white py-3"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Payment Again
          </Button>

          <Button
            onClick={() => router.push("/")}
            variant="outline"
            className="w-full border-gray-700 text-gray-300 hover:bg-gray-800"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </div>

        <p className="text-center text-gray-400 text-sm mt-6">
          Need help? Contact support or try again with a different payment method.
        </p>
      </div>
    </div>
  )
}
