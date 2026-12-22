"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, PackagePlus } from "lucide-react";
import { sileo } from "sileo";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { useProductCategories } from "@/hooks/use-products";
import { useCreateAdminProduct } from "@/hooks/use-admin-product";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { components } from "@/lib/api/schema";

const productFormSchema = z.object({
  name: z.string().trim().min(1, "Product name is required.").max(255),
  description: z.string(),
  short_description: z.string().max(500, "Use 500 characters or fewer."),
  price: z
    .string()
    .trim()
    .regex(/^\d+(?:\.\d{1,2})?$/, "Enter a valid price with up to 2 decimal places.")
    .refine(
      (value) => Number.isFinite(Number(value)) && Number(value) > 0,
      "Price must be greater than 0.",
    ),
  compare_at_price: z.string().trim().refine(
    (value) =>
      value === "" ||
      (/^\d+(?:\.\d+)?$/.test(value) &&
        Number.isFinite(Number(value)) &&
        Number(value) > 0),
    "Compare-at price must be greater than 0.",
  ),
  stock_quantity: z
    .string()
    .regex(/^\d+$/, "Enter a whole number of 0 or more.")
    .refine(
      (value) => Number.isSafeInteger(Number(value)),
      "Enter a valid stock quantity.",
    ),
  sku: z.string().max(100, "Use 100 characters or fewer."),
  category_id: z.string().refine(
    (value) => value === "none" || /^\d+$/.test(value),
    "Choose a valid category.",
  ),
  is_active: z.boolean(),
  is_featured: z.boolean(),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

const defaultValues: ProductFormValues = {
  name: "",
  description: "",
  short_description: "",
  price: "",
  compare_at_price: "",
  stock_quantity: "0",
  sku: "",
  category_id: "none",
  is_active: true,
  is_featured: false,
};

function toProductPayload(
  values: ProductFormValues,
): components["schemas"]["ProductCreate"] {
  return {
    name: values.name,
    description: values.description.trim() || null,
    slug: null,
    short_description: values.short_description.trim() || null,
    price: values.price,
    compare_at_price: values.compare_at_price || null,
    stock_quantity: Number(values.stock_quantity),
    sku: values.sku.trim() || null,
    category_id:
      values.category_id === "none" ? null : Number(values.category_id),
    is_active: values.is_active,
    is_featured: values.is_featured,
  };
}

export const AddProduct = () => {
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues,
  });
  const categories = useProductCategories();
  const createProduct = useCreateAdminProduct();

  const handleSubmit = form.handleSubmit((values) => {
    createProduct.mutate(toProductPayload(values), {
      onSuccess: (product) => {
        sileo.success({
          title: "Product created",
          description: `${product.name} was added to your catalog.`,
        });
        form.reset(defaultValues);
      },
    });
  });

  return (
    <Card className="rounded-2xl border-slate-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PackagePlus className="size-5 text-orange-700" aria-hidden="true" />
          Add a product
        </CardTitle>
        <CardDescription>
          Enter the product details. A unique slug is generated from the product
          name.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {createProduct.isError && (
          <p
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {createProduct.error.message}
          </p>
        )}
        {categories.isError && (
          <p
            role="alert"
            className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          >
            Categories could not be loaded. You can still add this product
            without a category.
          </p>
        )}

        <Form {...form}>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-5 md:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Product name *</FormLabel>
                    <FormControl>
                      <Input
                        autoComplete="off"
                        placeholder="e.g. Everyday backpack"
                        maxLength={255}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Description (optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe the product"
                        className="resize-none"
                        rows={4}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="short_description"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Short description (optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="A brief summary for product cards"
                        maxLength={500}
                        className="resize-none"
                        rows={2}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        inputMode="decimal"
                        min="0.01"
                        step="0.01"
                        placeholder="0.00"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="compare_at_price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Compare-at price (optional)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        inputMode="decimal"
                        min="0.01"
                        step="any"
                        placeholder="0.00"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="stock_quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stock quantity</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>Defaults to 0.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="sku"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>SKU (optional)</FormLabel>
                    <FormControl>
                      <Input
                        autoComplete="off"
                        placeholder="e.g. BAG-001"
                        maxLength={100}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="category_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category (optional)</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={categories.isPending}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue
                            placeholder={
                              categories.isPending
                                ? "Loading categories..."
                                : "Choose a category"
                            }
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">No category</SelectItem>
                        {categories.data?.map((category) => (
                          <SelectItem
                            key={category.id}
                            value={String(category.id)}
                          >
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-4 sm:grid-cols-2 md:col-span-2">
                <FormField
                  control={form.control}
                  name="is_active"
                  render={({ field }) => (
                    <FormItem className="flex items-start gap-3 rounded-xl border p-4">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1">
                        <FormLabel>Active</FormLabel>
                        <FormDescription>
                          Make this product visible in the catalog.
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="is_featured"
                  render={({ field }) => (
                    <FormItem className="flex items-start gap-3 rounded-xl border p-4">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1">
                        <FormLabel>Featured</FormLabel>
                        <FormDescription>
                          Highlight this product in the catalog.
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={createProduct.isPending}>
                {createProduct.isPending ? (
                  <LoaderCircle className="animate-spin" aria-hidden="true" />
                ) : (
                  <PackagePlus aria-hidden="true" />
                )}
                {createProduct.isPending ? "Creating product..." : "Add product"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
