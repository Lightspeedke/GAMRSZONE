import { Button } from "@/components/ui/button"
import { Trophy, Users, Calendar, ArrowRight, MessageCircle } from "lucide-react"
import Link from "next/link"

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-background via-background to-background/95">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(6,182,212,0.1),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(236,72,153,0.1),transparent_50%)]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Main Hero Content */}
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-foreground mb-4 sm:mb-6 text-balance">
            Gaming Zone
            <span className="block text-transparent bg-gradient-to-r from-cyan-400 to-pink-400 bg-clip-text">
              Tournaments
            </span>
          </h1>
          <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-6 sm:mb-8 text-pretty px-4">
            Join the most competitive gaming tournaments in Kenya. Compete with the best players and win amazing prizes!
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center mb-8 sm:mb-12 px-4">
          <Link href="#events">
            <Button
              size="lg"
              className="w-full sm:w-auto bg-cyan-600 hover:bg-cyan-700 text-white px-6 sm:px-8 py-3 text-base sm:text-lg"
            >
              View Tournaments
              <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
            </Button>
          </Link>
          <Link href="https://chat.whatsapp.com/Ep4JD0McEzWBM9ryJU6roP" target="_blank" rel="noopener noreferrer">
            <Button
              size="lg"
              className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white px-6 sm:px-8 py-3 text-base sm:text-lg"
            >
              Join WhatsApp Group
              <MessageCircle className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
            </Button>
          </Link>
          <Link href="/verify-ticket">
            <Button
              variant="outline"
              size="lg"
              className="w-full sm:w-auto border-pink-500 text-pink-400 hover:bg-pink-500/10 px-6 sm:px-8 py-3 text-base sm:text-lg bg-transparent"
            >
              Verify Ticket
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 max-w-4xl mx-auto px-4">
          <div className="bg-card/50 backdrop-blur-sm border border-border rounded-lg p-4 sm:p-6">
            <div className="flex items-center justify-center mb-3 sm:mb-4">
              <Trophy className="h-6 w-6 sm:h-8 sm:w-8 text-cyan-400" />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-foreground mb-1 sm:mb-2">1500 KSH</h3>
            <p className="text-sm sm:text-base text-muted-foreground">Prize Pool</p>
          </div>

          <div className="bg-card/50 backdrop-blur-sm border border-border rounded-lg p-4 sm:p-6">
            <div className="flex items-center justify-center mb-3 sm:mb-4">
              <Users className="h-6 w-6 sm:h-8 sm:w-8 text-pink-400" />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-foreground mb-1 sm:mb-2">50 KSH</h3>
            <p className="text-sm sm:text-base text-muted-foreground">Entry Fee</p>
          </div>

          <div className="bg-card/50 backdrop-blur-sm border border-border rounded-lg p-4 sm:p-6">
            <div className="flex items-center justify-center mb-3 sm:mb-4">
              <Calendar className="h-6 w-6 sm:h-8 sm:w-8 text-cyan-400" />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-foreground mb-1 sm:mb-2">Sep 6</h3>
            <p className="text-sm sm:text-base text-muted-foreground">Tournament Date</p>
          </div>
        </div>
      </div>
    </section>
  )
}
