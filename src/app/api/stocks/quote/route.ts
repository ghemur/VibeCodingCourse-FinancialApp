import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const symbol = searchParams.get("symbol")?.toUpperCase()

  if (!symbol) {
    return NextResponse.json({ error: "symbol is required" }, { status: 400 })
  }

  const apiKey = process.env.FINNHUB_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: "FINNHUB_API_KEY not configured" }, { status: 500 })
  }

  try {
    const res = await fetch(
      `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${apiKey}`,
      { next: { revalidate: 300 } }
    )
    if (!res.ok) throw new Error("Finnhub request failed")

    const data = await res.json()

    // c = current price, pc = previous close, dp = % change
    if (!data.c || data.c === 0) {
      return NextResponse.json({ error: "Symbol not found" }, { status: 404 })
    }

    // Persist last known price
    await prisma.holding.updateMany({
      where: { symbol },
      data: { lastPrice: data.c },
    })

    return NextResponse.json({
      symbol,
      current: data.c,
      previousClose: data.pc,
      changePercent: data.dp,
    })
  } catch {
    return NextResponse.json({ error: "Failed to fetch quote" }, { status: 500 })
  }
}
