"use client"

import { Button } from "@/components/ui/button"
import { useWallet } from "@solana/wallet-adapter-react"
import { useWalletModal } from "@solana/wallet-adapter-react-ui"
import { ConnectKitButton } from "connectkit"
import { ArrowRight, Sparkles, Database, Zap } from "lucide-react"
import Link from "next/link"

export function LandingHero() {
  const { connected: solanaConnected } = useWallet()
  const { setVisible } = useWalletModal()

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border/40 backdrop-blur-sm bg-background/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-xl">Asterdex</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/marketplace">
                <Button variant="ghost">Marketplace</Button>
              </Link>
              <Link href="/docs">
                <Button variant="ghost">Docs</Button>
              </Link>
              <div className="flex items-center gap-2">
                <Button onClick={() => setVisible(true)} variant="outline" className="neomorph-btn">
                  {solanaConnected ? "Solana Connected" : "Connect Solana"}
                </Button>
                <ConnectKitButton />
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 sm:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-sm font-medium text-primary">Multi-chain prompt marketplace</span>
            </div>

            <h1 className="text-5xl sm:text-7xl font-bold mb-6 text-balance leading-tight">
              The decentralized
              <br />
              <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                prompt marketplace
              </span>
            </h1>

            <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto text-pretty">
              Trade AI conversations across Solana and EVM chains. Deploy to Hugging Face with one click. Your prompts,
              your ownership, your terms.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <Link href="/marketplace">
                <Button size="lg" className="neomorph-btn text-lg px-8 group">
                  Explore Marketplace
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/upload">
                <Button size="lg" variant="outline" className="neomorph text-lg px-8 bg-transparent">
                  Upload Prompts
                </Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="neomorph-inset rounded-2xl p-6">
                <div className="text-4xl font-bold mb-2">10K+</div>
                <div className="text-sm text-muted-foreground">Prompts Listed</div>
              </div>
              <div className="neomorph-inset rounded-2xl p-6">
                <div className="text-4xl font-bold mb-2">5 Chains</div>
                <div className="text-sm text-muted-foreground">Supported Networks</div>
              </div>
              <div className="neomorph-inset rounded-2xl p-6">
                <div className="text-4xl font-bold mb-2">Zero Fees</div>
                <div className="text-sm text-muted-foreground">On All Trades</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 border-t border-border/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Built for the multi-chain future</h2>
            <p className="text-lg text-muted-foreground">Connect any wallet. Trade on any chain. Deploy anywhere.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="neomorph rounded-2xl p-8">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <Database className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Multi-Chain Support</h3>
              <p className="text-muted-foreground">
                Connect Phantom, MetaMask, or any wallet. Trade on Solana, Ethereum, Arbitrum, Optimism, Base, and
                Polygon.
              </p>
            </div>

            <div className="neomorph rounded-2xl p-8">
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-2">AI-Powered Discovery</h3>
              <p className="text-muted-foreground">
                Browse curated ChatGPT conversations. Filter by category, quality, and use case. Find the perfect
                prompt.
              </p>
            </div>

            <div className="neomorph rounded-2xl p-8">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">One-Click Deploy</h3>
              <p className="text-muted-foreground">
                Deploy conversations to Hugging Face Spaces instantly. Export as datasets for fine-tuning. Share with
                the world.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
