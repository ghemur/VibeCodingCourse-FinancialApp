import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"

const createHoldingSchema = z.object({
  symbol: z.string().min(1).max(10).transform((v) => v.toUpperCase()),
  quantity: z.number().positive(),
})

export async function GET() {
  try {
    const holdings = await prisma.holding.findMany({
      orderBy: { symbol: "asc" },
    })
    return NextResponse.json(holdings)
  } catch {
    return NextResponse.json({ error: "Failed to fetch holdings" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const data = createHoldingSchema.parse(body)
    const holding = await prisma.holding.upsert({
      where: { symbol: data.symbol },
      update: { quantity: data.quantity },
      create: data,
    })
    return NextResponse.json(holding, { status: 201 })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues }, { status: 400 })
    }
    return NextResponse.json({ error: "Failed to save holding" }, { status: 500 })
  }
}
