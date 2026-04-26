import { AddTransactionDialog } from "@/components/transactions/AddTransactionDialog"
import { TransactionList } from "@/components/transactions/TransactionList"

export default function TransactionsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Transactions</h2>
          <p className="text-muted-foreground">
            Manage your income and expenses.
          </p>
        </div>
        <AddTransactionDialog />
      </div>
      <TransactionList />
    </div>
  )
}
