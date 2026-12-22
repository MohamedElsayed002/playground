"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BadgePercent, LoaderCircle } from "lucide-react";
import { sileo } from "sileo";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { useCreateFlashSale } from "@/hooks/use-admin-flash-sale";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { components } from "@/lib/api/schema";

const flashSaleFormSchema = z
  .object({
    product_id: z
      .string()
      .regex(/^\d+$/, "Enter a valid product ID.")
      .refine(
        (value) => Number.isSafeInteger(Number(value)) && Number(value) > 0,
        "Product ID must be greater than 0.",
      ),
    starts_at: z
      .string()
      .min(1, "Start date and time are required.")
      .refine(
        (value) => !Number.isNaN(new Date(value).getTime()),
        "Enter a valid start date and time.",
      ),
    ends_at: z
      .string()
      .min(1, "End date and time are required.")
      .refine(
        (value) => !Number.isNaN(new Date(value).getTime()),
        "Enter a valid end date and time.",
      ),
    discount_percentage: z
      .string()
      .regex(/^\d+$/, "Enter a whole-number percentage.")
      .refine(
        (value) =>
          Number.isSafeInteger(Number(value)) &&
          Number(value) >= 1 &&
          Number(value) <= 100,
        "Discount must be between 1 and 100 percent.",
      ),
    sale_quantity: z
      .string()
      .regex(/^\d+$/, "Enter a whole-number quantity.")
      .refine(
        (value) => Number.isSafeInteger(Number(value)) && Number(value) > 0,
        "Sale quantity must be greater than 0.",
      ),
  })
  .superRefine((values, context) => {
    const start = new Date(values.starts_at).getTime();
    const end = new Date(values.ends_at).getTime();
    if (Number.isFinite(start) && Number.isFinite(end) && end <= start) {
      context.addIssue({
        code: "custom",
        path: ["ends_at"],
        message: "End date and time must be later than the start.",
      });
    }
  });

type FlashSaleFormValues = z.infer<typeof flashSaleFormSchema>;

const defaultValues: FlashSaleFormValues = {
  product_id: "",
  starts_at: "",
  ends_at: "",
  discount_percentage: "",
  sale_quantity: "",
};

function toFlashSalePayload(
  values: FlashSaleFormValues,
): components["schemas"]["CreateFlashSale"] {
  return {
    product_id: Number(values.product_id),
    starts_at: new Date(values.starts_at).toISOString(),
    ends_at: new Date(values.ends_at).toISOString(),
    discount_percentage: Number(values.discount_percentage),
    sale_quantity: Number(values.sale_quantity),
  };
}

export const AddFlashSale = () => {
  const form = useForm<FlashSaleFormValues>({
    resolver: zodResolver(flashSaleFormSchema),
    defaultValues,
  });
  const createFlashSale = useCreateFlashSale();

  const handleSubmit = form.handleSubmit((values) => {
    createFlashSale.mutate(toFlashSalePayload(values), {
      onSuccess: (flashSale) => {
        sileo.success({
          title: "Flash sale created",
          description: `Flash sale #${flashSale.id} has been scheduled.`,
        });
        form.reset(defaultValues);
      },
    });
  });

  return (
    <Card className="rounded-2xl border-slate-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BadgePercent className="size-5 text-orange-700" aria-hidden="true" />
          Create a flash sale
        </CardTitle>
        <CardDescription>
          Schedule a discounted sale for an active product owned by your
          account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {createFlashSale.isError && (
          <p
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {createFlashSale.error.message}
          </p>
        )}

        <Form {...form}>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-5 md:grid-cols-2">
              <FormField
                control={form.control}
                name="product_id"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Product ID *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        step="1"
                        placeholder="Enter the product ID"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      The product must be active, belong to your account, have
                      enough stock, and not already have a flash sale.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="starts_at"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Starts at *</FormLabel>
                    <FormControl>
                      <Input type="datetime-local" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="ends_at"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ends at *</FormLabel>
                    <FormControl>
                      <Input type="datetime-local" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="discount_percentage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Discount percentage *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        max="100"
                        step="1"
                        placeholder="e.g. 20"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>Choose a value from 1 to 100.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="sale_quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sale quantity *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        step="1"
                        placeholder="Quantity available for this sale"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Must not exceed the product&apos;s available stock.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={createFlashSale.isPending}>
                {createFlashSale.isPending ? (
                  <LoaderCircle className="animate-spin" aria-hidden="true" />
                ) : (
                  <BadgePercent aria-hidden="true" />
                )}
                {createFlashSale.isPending
                  ? "Creating flash sale..."
                  : "Create flash sale"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
