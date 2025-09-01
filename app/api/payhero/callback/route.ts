import { type NextRequest, NextResponse } from "next/server"
import { updatePaymentStatus } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log("[v0] PayHero callback received:", body)

    // Extract payment information from PayHero callback
    const { reference, status, amount, phone_number } = body

    // Extract registration ID from reference (format: "reg_123")
    const registrationId = Number.parseInt(reference.replace("reg_", ""))

    if (status === "success" || status === "completed") {
      // Update payment status to completed
      await updatePaymentStatus(registrationId, "completed")

      return NextResponse.json({
        success: true,
        message: "Payment confirmed",
      })
    } else if (status === "failed" || status === "cancelled") {
      // Update payment status to failed
      await updatePaymentStatus(registrationId, "failed")

      return NextResponse.json({
        success: false,
        message: "Payment failed",
      })
    }

    return NextResponse.json({
      success: true,
      message: "Callback processed",
    })
  } catch (error) {
    console.error("[v0] PayHero callback error:", error)
    return NextResponse.json({ success: false, message: "Callback processing failed" }, { status: 500 })
  }
}
