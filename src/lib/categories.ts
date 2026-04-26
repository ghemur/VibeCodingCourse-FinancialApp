export const INCOME_CATEGORIES = ["Salary", "Other"] as const
export const EXPENSE_CATEGORIES = [
  "Subscriptions",
  "Food",
  "Transport",
  "Leisure",
  "Housing",
  "Other",
] as const

export const CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES] as const
export type Category = (typeof CATEGORIES)[number]

export const TRANSACTION_TYPES = ["INCOME", "EXPENSE"] as const
export type TransactionType = (typeof TRANSACTION_TYPES)[number]
