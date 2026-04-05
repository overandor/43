"use client"
import { useState, useEffect } from "react"
import { ArrowUpDown, TrendingUp, Sparkles, Zap } from "lucide-react"
import { useWallet, useConnection } from "@solana/wallet-adapter-react"
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui"
import { VersionedTransaction } from "@solana/web3.js"
import { toast } from "sonner"
import { Buffer } from "buffer"

// Polyfill Buffer for browser
if (typeof window !== "undefined") {
  window.Buffer = window.Buffer || Buffer
}

interface Token {
  address: string
  symbol: string
  name: string
  decimals: number
  logoURI?: string
}

const POPULAR_TOKENS: Token[] = [
  { address: "So11111111111111111111111111111111111111112", symbol: "SOL", name: "Solana", decimals: 9 },
  { address: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", symbol: "USDC", name: "USD Coin", decimals: 6 },
  { address: "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB", symbol: "USDT", name: "Tether", decimals: 6 },
  { address: "mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So", symbol: "mSOL", name: "Marinade SOL", decimals: 9 },
  { address: "7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs", symbol: "ETH", name: "Ethereum (Portal)", decimals: 8 },
  { address: "7dHbWXmci3dT8UFYWYZweBLXgycu7Y3iL6trKn1Y7ARj", symbol: "stSOL", name: "Lido Staked SOL", decimals: 9 },
]

export function TasterDex() {
  const { publicKey, sendTransaction } = useWallet()
  const { connection } = useConnection()

  const [isProfiting, setIsProfiting] = useState(false)
  const [moneyEmojis, setMoneyEmojis] = useState<{ id: number; left: string }[]>([])
  const [fromToken, setFromToken] = useState(POPULAR_TOKENS[0])
  const [toToken, setToToken] = useState(POPULAR_TOKENS[1])
  const [fromAmount, setFromAmount] = useState("")
  const [toAmount, setToAmount] = useState("")
  const [isLoadingQuote, setIsLoadingQuote] = useState(false)
  const [isSwapping, setIsSwapping] = useState(false)
  const [quoteResponse, setQuoteResponse] = useState<any>(null)
  const [tokens, setTokens] = useState<Token[]>(POPULAR_TOKENS)

  useEffect(() => {
    const fetchQuote = async () => {
      if (!fromAmount || Number.parseFloat(fromAmount) <= 0) {
        setToAmount("")
        setQuoteResponse(null)
        return
      }

      setIsLoadingQuote(true)
      try {
        const inputAmount = Math.floor(Number.parseFloat(fromAmount) * Math.pow(10, fromToken.decimals))

        const response = await fetch(
          `https://quote-api.jup.ag/v6/quote?inputMint=${fromToken.address}&outputMint=${toToken.address}&amount=${inputAmount}&slippageBps=50`,
        )

        if (response.ok) {
          const data = await response.json()
          const outAmount = data.outAmount / Math.pow(10, toToken.decimals)
          setToAmount(outAmount.toFixed(6))
          setQuoteResponse(data)
          console.log("[v0] Jupiter quote fetched:", data)
        }
      } catch (error) {
        console.error("[v0] Failed to fetch Jupiter quote:", error)
        toast.error("Failed to fetch quote")
      } finally {
        setIsLoadingQuote(false)
      }
    }

    const debounce = setTimeout(fetchQuote, 500)
    return () => clearTimeout(debounce)
  }, [fromAmount, fromToken, toToken])

  const handleProfit = () => {
    setIsProfiting(true)

    const newEmojis = Array.from({ length: 20 }, (_, i) => ({
      id: Date.now() + i,
      left: `${Math.random() * 100}%`,
    }))
    setMoneyEmojis(newEmojis)

    setTimeout(() => {
      setIsProfiting(false)
      setMoneyEmojis([])
    }, 3000)
  }

  const executeSwap = async () => {
    if (!publicKey) {
      toast.error("Please connect your wallet first")
      return
    }

    if (!quoteResponse) {
      toast.error("Please wait for quote to load")
      return
    }

    setIsSwapping(true)
    handleProfit()

    try {
      console.log("[v0] Starting swap with quote:", quoteResponse)
      console.log("[v0] User public key:", publicKey.toString())

      // Get swap transaction from Jupiter
      const swapResponse = await fetch("https://quote-api.jup.ag/v6/swap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          quoteResponse,
          userPublicKey: publicKey.toString(),
          wrapAndUnwrapSol: true,
          prioritizationFeeLamports: 1000,
        }),
      })

      if (!swapResponse.ok) {
        const errorData = await swapResponse.json()
        console.error("[v0] Jupiter API error:", errorData)
        throw new Error(errorData.error || "Failed to get swap transaction")
      }

      const { swapTransaction } = await swapResponse.json()
      console.log("[v0] Received swap transaction from Jupiter")

      // Deserialize the transaction
      const swapTransactionBuf = Buffer.from(swapTransaction, "base64")
      const transaction = VersionedTransaction.deserialize(swapTransactionBuf)
      console.log("[v0] Transaction deserialized successfully")

      toast.loading("Please approve the transaction in your wallet...")

      const signature = await sendTransaction(transaction, connection, {
        skipPreflight: false,
        maxRetries: 3,
      })

      console.log("[v0] Transaction sent with signature:", signature)
      toast.success("Transaction submitted! Confirming...")

      // Wait for confirmation
      const latestBlockhash = await connection.getLatestBlockhash()
      await connection.confirmTransaction({
        signature,
        ...latestBlockhash,
      })

      toast.success("Swap successful!")
      console.log("[v0] Swap completed:", signature)

      // Reset amounts
      setFromAmount("")
      setToAmount("")
      setQuoteResponse(null)
    } catch (error: any) {
      console.error("[v0] Swap failed:", error)

      if (error.message?.includes("User rejected")) {
        toast.error("Transaction cancelled by user")
      } else if (error.message?.includes("insufficient")) {
        toast.error("Insufficient balance for swap")
      } else {
        toast.error(error.message || "Swap failed. Please try again.")
      }
    } finally {
      setIsSwapping(false)
    }
  }

  const swapTokens = () => {
    setFromToken(toToken)
    setToToken(fromToken)
    setFromAmount(toAmount)
    setToAmount("")
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background relative overflow-hidden">
      {moneyEmojis.map((emoji) => (
        <div
          key={emoji.id}
          className="absolute text-4xl animate-money-rain pointer-events-none z-50"
          style={{ left: emoji.left, top: "-50px" }}
        >
          💰
        </div>
      ))}

      <header className="absolute top-0 left-0 right-0 p-6 flex items-center justify-between max-w-7xl mx-auto w-full z-10">
        <div className="flex items-center gap-3">
          <div className="relative w-12 h-12 rounded-2xl neomorph flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-3xl font-black bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Taster
          </h1>
        </div>
        <WalletMultiButton className="neomorph-btn !bg-transparent !text-foreground !px-6 !py-3 !rounded-2xl !font-bold hover:!scale-105 !transition-all" />
      </header>

      <main className="flex flex-col items-center gap-8 max-w-md w-full relative z-10">
        <div className="text-center space-y-2">
          <h2 className="text-4xl font-black text-foreground leading-tight text-balance">Trade. Earn. Repeat.</h2>
          <p className="text-lg text-muted-foreground">Powered by Jupiter on Solana</p>
        </div>

        <div className="w-full p-6 rounded-3xl neomorph">
          <div className="space-y-4">
            {/* From token input */}
            <div className="p-5 rounded-2xl neomorph-inset">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">You Pay</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <input
                  type="text"
                  placeholder="0.0"
                  value={fromAmount}
                  onChange={(e) => setFromAmount(e.target.value)}
                  className="text-3xl font-black bg-transparent outline-none w-full text-foreground placeholder:text-muted-foreground/30"
                />
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl neomorph-btn shrink-0">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xs font-black text-primary-foreground">
                    {fromToken.symbol[0]}
                  </div>
                  <span className="font-black text-foreground">{fromToken.symbol}</span>
                </div>
              </div>
            </div>

            {/* Swap button */}
            <div className="flex justify-center -my-2 relative z-10">
              <button
                onClick={swapTokens}
                className="w-14 h-14 rounded-xl neomorph-btn hover:scale-110 hover:rotate-180 transition-all duration-500 flex items-center justify-center text-accent"
              >
                <ArrowUpDown className="w-6 h-6" />
              </button>
            </div>

            {/* To token input */}
            <div className="p-5 rounded-2xl neomorph-inset">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">You Get</span>
                {isLoadingQuote && <span className="text-xs text-accent animate-pulse">Fetching quote...</span>}
              </div>
              <div className="flex items-center justify-between gap-4">
                <input
                  type="text"
                  placeholder="0.0"
                  value={toAmount}
                  readOnly
                  className="text-3xl font-black bg-transparent outline-none w-full text-foreground placeholder:text-muted-foreground/30"
                />
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl neomorph-btn shrink-0">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center text-xs font-black text-primary-foreground">
                    {toToken.symbol[0]}
                  </div>
                  <span className="font-black text-foreground">{toToken.symbol}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={executeSwap}
          disabled={isSwapping || !publicKey || !fromAmount || !quoteResponse}
          className={`group relative px-20 py-6 rounded-3xl font-black text-3xl transition-all duration-500 disabled:opacity-50 neomorph-btn ${
            isSwapping
              ? "bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_100%] animate-[gradient_2s_linear_infinite]"
              : "hover:scale-105"
          }`}
        >
          {isSwapping ? (
            <span className="flex items-center gap-3 text-primary">
              <Zap className="w-8 h-8 animate-bounce" />
              SWAPPING
              <Zap className="w-8 h-8 animate-bounce" />
            </span>
          ) : (
            <span className="flex items-center gap-3 text-primary">
              <TrendingUp className="w-8 h-8 group-hover:rotate-12 transition-transform" />
              SWAP
            </span>
          )}
        </button>

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-3 w-full mt-4">
          <div className="p-4 rounded-2xl neomorph text-center">
            <div className="text-xl font-black text-primary">$24B</div>
            <div className="text-xs text-muted-foreground font-bold">Volume</div>
          </div>
          <div className="p-4 rounded-2xl neomorph text-center">
            <div className="text-xl font-black text-accent">42K</div>
            <div className="text-xs text-muted-foreground font-bold">Traders</div>
          </div>
          <div className="p-4 rounded-2xl neomorph text-center">
            <div className="text-xl font-black text-primary">0%</div>
            <div className="text-xs text-muted-foreground font-bold">Fee</div>
          </div>
        </div>
      </main>

      <footer className="absolute bottom-6 text-center text-sm text-muted-foreground font-medium z-10">
        <p>Not financial advice. DYOR.</p>
      </footer>
    </div>
  )
}
