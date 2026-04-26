"use client"

import { Plus } from "lucide-react"
import { AddTransactionDialog } from "@/components/transactions/AddTransactionDialog"
import { Button } from "@/components/ui/button"

export function QuickAddButton() {
  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AddTransactionDialog
        trigger={
          <Button size="icon" className="h-14 w-14 rounded-full shadow-lg">
            <Plus className="h-6 w-6" />
            <span className="sr-only">Add transaction</span>
          </Button>
        }
      />
    </div>
  )
}
