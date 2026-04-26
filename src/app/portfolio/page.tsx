import { AddHoldingDialog } from "@/components/portfolio/AddHoldingDialog"
import { HoldingTable } from "@/components/portfolio/HoldingTable"
import { PortfolioSummary } from "@/components/portfolio/PortfolioSummary"

export default function PortfolioPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Portfolio</h2>
          <p className="text-muted-foreground">
            Track your stock holdings and live market values.
          </p>
        </div>
        <AddHoldingDialog />
      </div>
      <PortfolioSummary />
      <HoldingTable />
    </div>
  )
}
