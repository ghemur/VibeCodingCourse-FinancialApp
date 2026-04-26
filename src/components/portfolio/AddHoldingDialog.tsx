"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

const formSchema = z.object({
  symbol: z.string().min(1, "Ticker is required").max(10),
  quantity: z.string().min(1, "Quantity is required"),
})

type FormValues = z.infer<typeof formSchema>

interface AddHoldingDialogProps {
  trigger?: React.ReactNode
  /** Pre-fill for editing an existing holding */
  initial?: { id: string; symbol: string; quantity: number }
}

export function AddHoldingDialog({ trigger, initial }: AddHoldingDialogProps) {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const isEdit = !!initial

  const form = useForm<FormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      symbol: initial?.symbol ?? "",
      quantity: initial?.quantity?.toString() ?? "",
    },
  })

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const quantity = parseFloat(values.quantity)
      if (isNaN(quantity) || quantity <= 0) throw new Error("Invalid quantity")

      if (isEdit) {
        const res = await fetch(`/api/holdings/${initial.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ quantity }),
        })
        if (!res.ok) throw new Error("Failed to update holding")
        return res.json()
      }

      const res = await fetch("/api/holdings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol: values.symbol, quantity }),
      })
      if (!res.ok) throw new Error("Failed to add holding")
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["holdings"] })
      form.reset()
      setOpen(false)
    },
  })

  return (
    <>
      <span onClick={() => setOpen(true)} className="contents">
        {trigger ?? <Button>{isEdit ? "Edit" : "Add Stock"}</Button>}
      </span>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit Holding" : "Add Stock"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
              <FormField
                control={form.control}
                name="symbol"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ticker Symbol</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. AAPL"
                        disabled={isEdit}
                        {...field}
                        onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Shares</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.0001" placeholder="0" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {mutation.isError && (
                <p className="text-sm text-destructive">Failed to save. Please try again.</p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={mutation.isPending}>
                  {mutation.isPending ? "Saving…" : "Save"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  )
}
