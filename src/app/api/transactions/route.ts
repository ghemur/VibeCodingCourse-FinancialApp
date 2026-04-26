import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { CATEGORIES, TRANSACTION_TYPES } from "@/lib/categories"

const createTransactionSchema = z.object({
  date: z.string().datetime(),
  amount: z.number().positive(),
  type: z.enum(TRANSACTION_TYPES),
  category: z.enum(CATEGORIES),
  isRecurring: z.boolean().default(false),
  description: z.string().optional(),
})

export async function GET() {
  try {
    const transactions = await prisma.transaction.findMany({
      orderBy: { date: "desc" },
    })
    return NextResponse.json(transactions)
  } catch {
    return NextResponse.json({ error: "Failed to fetch transactions" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const data = createTransactionSchema.parse(body)
    const transaction = await prisma.transaction.create({
      data: {
        ...data,
        date: new Date(data.date),
      },
    })
    return NextResponse.json(transaction, { status: 201 })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues }, { status: 400 })
    }
    return NextResponse.json({ error: "Failed to create transaction" }, { status: 500 })
  }
}
