import type { PromptListing } from "./chatgpt-parser"

const STORAGE_KEY = "prompt_marketplace_listings"

export function saveListings(listings: PromptListing[]): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(listings))
  }
}

export function loadListings(): PromptListing[] {
  if (typeof window === "undefined") return []

  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) return []

  try {
    return JSON.parse(stored)
  } catch {
    return []
  }
}

export function addListing(listing: PromptListing): void {
  console.log("[v0] Loading existing listings...")
  const listings = loadListings()
  console.log("[v0] Current listings count:", listings.length)

  listings.unshift(listing)
  console.log("[v0] Saving listings with new item, total:", listings.length)

  saveListings(listings)
  console.log("[v0] Listings saved to localStorage")
}

export function updateListing(id: string, updates: Partial<PromptListing>): void {
  const listings = loadListings()
  const index = listings.findIndex((l) => l.id === id)
  if (index !== -1) {
    listings[index] = { ...listings[index], ...updates }
    saveListings(listings)
  }
}

export function deleteListing(id: string): void {
  const listings = loadListings()
  saveListings(listings.filter((l) => l.id !== id))
}
