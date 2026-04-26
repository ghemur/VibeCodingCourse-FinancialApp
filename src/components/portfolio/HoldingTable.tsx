"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Pencil, Trash2, TrendingDown, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AddHoldingDialog } from "./AddHoldingDialog"
import { cn } from "@/lib/utils"

interface Holding {
  id: string
  symbol: string
  quantity: number
  lastPrice: number
  updatedAt: string
}

interface Quote {
  symbol: string
  current: number
  previousClose: number
  changePercent: number
}

async function fetchHoldings(): Promise<Holding[]> {
  const res = await fetch("/api/holdings")
  if (!res.ok) throw new Error("Failed to fetch holdings")
  return res.json()
}

function useQuote(symbol: string) {
  return useQuery<Quote>({
    queryKey: ["quote", symbol],
    queryFn: async () => {
      const res = await fetch(`/api/stocks/quote?symbol=${symbol}`)
      if (!res.ok) throw new Error("Quote unavailable")
      return res.json()
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}

function HoldingRow({ holding, onDelete }: { holding: Holding; onDelete: (id: string) => void }) {
  const { data: quote, isLoading, isError } = useQuote(holding.symbol)

  const price = quote?.current ?? holding.lastPrice
  const marketValue = price * holding.quantity
  const changePercent = quote?.changePercent ?? null
  const isUp = changePercent !== null && changePercent >= 0

  return (
    <tr className="border-b last:border-0">
      <td className="py-3 px-4">
        <span className="font-semibold">{holding.symbol}</span>
      </td>
      <td className="py-3 px-4 text-right tabular-nums">
        {holding.quantity.toLocaleString(undefined, { maximumFractionDigits: 4 })}
      </td>
      <td className="py-3 px-4 text-right tabular-nums">
        {isLoading ? (
          <span className="text-muted-foreground">—</span>
        ) : isError ? (
          <span className="text-muted-foreground text-xs">unavailable</span>
        ) : (
          <div className="flex items-center justify-end gap-1">
            <span>${price.toFixed(2)}</span>
            {changePercent !== null && (
              <Badge
                variant="secondary"
                className={cn(
                  "text-xs",
                  isUp ? "text-emerald-600 bg-emerald-50" : "text-rose-600 bg-rose-50"
                )}
              >
                {isUp ? <TrendingUp className="h-3 w-3 mr-0.5 inline" /> : <TrendingDown className="h-3 w-3 mr-0.5 inline" />}
                {Math.abs(changePercent).toFixed(2)}%
              </Badge>
            )}
          </div>
        )}
      </td>
      <td className="py-3 px-4 text-right tabular-nums font-medium">
        {isLoading ? (
          <span className="text-muted-foreground">—</span>
        ) : (
          `$${marketValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
        )}
      </td>
      <td className="py-3 px-4 text-right">
        <div className="flex justify-end gap-1">
          <AddHoldingDialog
            initial={{ id: holding.id, symbol: holding.symbol, quantity: holding.quantity }}
            trigger={
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Pencil className="h-4 w-4" />
                <span className="sr-only">Edit</span>
              </Button>
            }
          />
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive hover:text-destructive"
            onClick={() => onDelete(holding.id)}
          >
            <Trash2 className="h-4 w-4" />
            <span className="sr-only">Delete</span>
          </Button>
        </div>
      </td>
    </tr>
  )
}

export function HoldingTable() {
  const queryClient = useQueryClient()
  const { data: holdings, isLoading, isError } = useQuery({
    queryKey: ["holdings"],
    queryFn: fetchHoldings,
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/holdings/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error("Failed to delete")
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["holdings"] }),
  })

  if (isLoading) {
    return (
      <div className="rounded-lg border divide-y animate-pulse">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex gap-4 px-4 py-3">
            <div className="h-4 w-16 rounded bg-muted" />
            <div className="h-4 w-12 rounded bg-muted ml-auto" />
            <div className="h-4 w-20 rounded bg-muted" />
            <div className="h-4 w-20 rounded bg-muted" />
          </div>
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <div className="rounded-lg border p-8 text-center text-destructive">
        Failed to load portfolio. Please refresh the page.
      </div>
    )
  }

  if (!holdings?.length) {
    return (
      <div className="rounded-lg border p-8 text-center text-muted-foreground">
        No holdings yet. Add your first stock above.
      </div>
    )
  }

  return (
    <div className="rounded-lg border overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-muted/50">
          <tr>
            <th className="py-2 px-4 text-left font-medium text-muted-foreground">Symbol</th>
            <th className="py-2 px-4 text-right font-medium text-muted-foreground">Shares</th>
            <th className="py-2 px-4 text-right font-medium text-muted-foreground">Price</th>
            <th className="py-2 px-4 text-right font-medium text-muted-foreground">Market Value</th>
            <th className="py-2 px-4" />
          </tr>
        </thead>
        <tbody>
          {holdings.map((h) => (
            <HoldingRow
              key={h.id}
              holding={h}
              onDelete={(id) => deleteMutation.mutate(id)}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}
