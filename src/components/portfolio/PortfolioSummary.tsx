"use client"

import { useQuery } from "@tanstack/react-query"
import { DollarSign } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface Holding {
  id: string
  symbol: string
  quantity: number
  lastPrice: number
}

interface Quote {
  symbol: string
  current: number
  changePercent: number
}

async function fetchHoldings(): Promise<Holding[]> {
  const res = await fetch("/api/holdings")
  if (!res.ok) throw new Error("Failed")
  return res.json()
}

async function fetchQuote(symbol: string): Promise<Quote> {
  const res = await fetch(`/api/stocks/quote?symbol=${symbol}`)
  if (!res.ok) throw new Error("Failed")
  return res.json()
}

export function PortfolioSummary() {
  const { data: holdings } = useQuery({
    queryKey: ["holdings"],
    queryFn: fetchHoldings,
  })

  const { data: quotes } = useQuery({
    queryKey: ["all-quotes", holdings?.map((h) => h.symbol).join(",")],
    queryFn: async () => {
      if (!holdings?.length) return []
      return Promise.allSettled(holdings.map((h) => fetchQuote(h.symbol)))
    },
    enabled: !!holdings?.length,
    staleTime: 5 * 60 * 1000,
  })

  const totalValue = holdings?.reduce((sum, h) => {
    const quoteResult = quotes?.find(
      (q, i) => holdings[i].symbol === h.symbol
    )
    const price =
      quoteResult?.status === "fulfilled" ? quoteResult.value.current : h.lastPrice
    return sum + price * h.quantity
  }, 0) ?? 0

  const count = holdings?.length ?? 0

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium">Total Portfolio Value</CardTitle>
        <DollarSign className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold">
          ${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
        <p className="text-xs text-muted-foreground">
          {count} {count === 1 ? "position" : "positions"}
        </p>
      </CardContent>
    </Card>
  )
}
