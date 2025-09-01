import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Log the callback for debugging
    console.log("[v0] PayHero callback received:", body)

    // Extract payment details from PayHero callback
    const { external_reference, status, amount, phone_number, transaction_reference } = body

    // Here you would typically:
    // 1. Validate the callback authenticity
    // 2. Update your database with payment status
    // 3. Send confirmation emails/SMS

    if (status === "success" || status === "completed") {
      console.log("[v0] Payment successful for reference:", external_reference)

      // Payment successful - the success page will handle ticket generation
      return NextResponse.json({
        status: "success",
        message: "Payment processed successfully",
      })
    } else {
      console.log("[v0] Payment failed for reference:", external_reference)

      return NextResponse.json({
        status: "failed",
        message: "Payment processing failed",
      })
    }
  } catch (error) {
    console.error("[v0] Error processing payment callback:", error)

    return NextResponse.json({ status: "error", message: "Internal server error" }, { status: 500 })
  }
}
