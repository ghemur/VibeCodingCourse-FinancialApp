"use client"

import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { ArrowDownCircle, ArrowUpCircle, RefreshCw } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface Transaction {
  id: string
  date: string
  amount: number
  type: "INCOME" | "EXPENSE"
  category: string
  isRecurring: boolean
  description: string | null
}

async function fetchTransactions(): Promise<Transaction[]> {
  const res = await fetch("/api/transactions")
  if (!res.ok) throw new Error("Failed to fetch transactions")
  return res.json()
}

export function TransactionList() {
  const { data: transactions, isLoading, isError } = useQuery({
    queryKey: ["transactions"],
    queryFn: fetchTransactions,
  })

  if (isLoading) {
    return (
      <div className="rounded-lg border divide-y">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between px-4 py-3 animate-pulse">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-muted" />
              <div className="space-y-1">
                <div className="h-4 w-32 rounded bg-muted" />
                <div className="h-3 w-20 rounded bg-muted" />
              </div>
            </div>
            <div className="h-4 w-16 rounded bg-muted" />
          </div>
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <div className="rounded-lg border p-8 text-center text-destructive">
        Failed to load transactions. Please refresh the page.
      </div>
    )
  }

  if (!transactions?.length) {
    return (
      <div className="rounded-lg border p-8 text-center text-muted-foreground">
        No transactions yet. Add your first one above or use the + button.
      </div>
    )
  }

  return (
    <div className="rounded-lg border divide-y">
      {transactions.map((tx) => (
        <div key={tx.id} className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            {tx.type === "INCOME" ? (
              <ArrowUpCircle className="h-8 w-8 text-emerald-500 shrink-0" />
            ) : (
              <ArrowDownCircle className="h-8 w-8 text-rose-500 shrink-0" />
            )}
            <div>
              <p className="text-sm font-medium leading-none">
                {tx.description || tx.category}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {format(new Date(tx.date), "MMM d, yyyy")} · {tx.category}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {tx.isRecurring && (
              <RefreshCw className="h-3 w-3 text-muted-foreground" aria-label="Recurring" />
            )}
            <span
              className={cn(
                "text-sm font-semibold",
                tx.type === "INCOME" ? "text-emerald-600" : "text-rose-600"
              )}
            >
              {tx.type === "INCOME" ? "+" : "-"}${tx.amount.toFixed(2)}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
