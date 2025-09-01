// PayHero API integration for payment processing

interface PayHeroPaymentRequest {
  amount: number
  phone_number: string
  channel_id: number
  provider: string
  external_reference: string
  callback_url?: string
}

interface PayHeroPaymentResponse {
  success: boolean
  message: string
  data?: {
    reference: string
    status: string
    amount: number
    phone_number: string
  }
  error?: any
}

const PAYHERO_CONFIG = {
  username: "QmdsD3wvkcesMd7XIeS9",
  password: "WHwJ93Pg4kJ0UX0HRCXW5s3yhAvuVQVIk9WbSYP3",
  accountId: "693",
  basicAuthToken: "Basic UW1kc0Qzd3ZrY2VzTWQ3WEllUzk6V0h3SjkzUGc0a0owVVgwSFJDWFc1czN5aEF2dVZRVklrOVdiU1lQMw==",
  channelId: 3352,
  baseUrl: "https://backend.payhero.co.ke/api/v2",
}

export async function initiatePayment(
  amount: number,
  phoneNumber: string,
  externalReference: string,
): Promise<PayHeroPaymentResponse> {
  try {
    console.log("[v0] Starting PayHero payment initiation...")

    // Format phone number (remove + and ensure it starts with 254)
    let formattedPhone = phoneNumber.replace(/\+/g, "").replace(/\s/g, "")
    if (formattedPhone.startsWith("0")) {
      formattedPhone = "254" + formattedPhone.substring(1)
    }
    if (!formattedPhone.startsWith("254")) {
      formattedPhone = "254" + formattedPhone
    }

    console.log("[v0] Formatted phone:", formattedPhone)

    const paymentData: PayHeroPaymentRequest = {
      amount,
      phone_number: formattedPhone,
      channel_id: PAYHERO_CONFIG.channelId,
      provider: "m-pesa", // Updated provider name to match PayHero format
      external_reference: externalReference,
      callback_url: `${typeof window !== "undefined" ? window.location.origin : "https://your-domain.com"}/api/payhero/callback`,
    }

    console.log("[v0] Payment data:", paymentData)

    const response = await fetch(`${PAYHERO_CONFIG.baseUrl}/payments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: PAYHERO_CONFIG.basicAuthToken,
      },
      body: JSON.stringify(paymentData),
    })

    console.log("[v0] Response status:", response.status)

    const result = await response.json()
    console.log("[v0] PayHero response:", result)

    if (response.ok && result.success) {
      return {
        success: true,
        message: "Payment initiated successfully",
        data: {
          reference: result.reference,
          status: result.status,
          amount: amount,
          phone_number: formattedPhone,
        },
      }
    } else {
      console.error("[v0] PayHero error response:", result)
      return {
        success: false,
        message: result.error_message || result.message || "Payment initiation failed",
        error: result,
      }
    }
  } catch (error) {
    console.error("[v0] PayHero payment error:", error)
    return {
      success: false,
      message: `Network error: ${error instanceof Error ? error.message : "Unknown error"}`,
      error,
    }
  }
}

export async function checkPaymentStatus(reference: string): Promise<PayHeroPaymentResponse> {
  try {
    const response = await fetch(`${PAYHERO_CONFIG.baseUrl}/payments/${reference}`, {
      method: "GET",
      headers: {
        Authorization: PAYHERO_CONFIG.basicAuthToken,
      },
    })

    const result = await response.json()

    if (response.ok) {
      return {
        success: true,
        message: "Payment status retrieved",
        data: result,
      }
    } else {
      return {
        success: false,
        message: result.message || "Failed to check payment status",
      }
    }
  } catch (error) {
    console.error("[v0] PayHero status check error:", error)
    return {
      success: false,
      message: "Network error occurred",
    }
  }
}
