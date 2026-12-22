
"use client";

import {
  AlertCircle,
  Banknote,
  Box,
  PackageX,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminDashboardStats } from "@/hooks/use-admin-dashboard-stats";
import type { components } from "@/lib/api/schema";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const revenueChartConfig = {
  merchandise_sales: {
    label: "Merchandise sales",
    color: "#8b5cf6",
  },
  gross_cash_collected: {
    label: "Gross cash collected",
    color: "#f97316",
  },
} satisfies ChartConfig;

const orderChartConfig = {
  count: {
    label: "Orders",
    color: "#f97316",
  },
} satisfies ChartConfig;

const inventoryChartConfig = {
  count: {
    label: "Products",
    color: "#f97316",
  },
} satisfies ChartConfig;

type StockAlertProduct =
  components["schemas"]["DashboardStockAlertProduct"];

type MetricCardProps = {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
};

function MetricCard({ title, value, description, icon: Icon }: MetricCardProps) {
  return (
    <Card className="gap-4 rounded-2xl border-slate-200 py-5">
      <CardHeader className="flex flex-row items-center justify-between gap-4 px-5">
        <CardTitle className="text-sm font-medium text-slate-600">
          {title}
        </CardTitle>
        <span className="grid size-10 place-items-center rounded-xl bg-orange-100 text-orange-800">
          <Icon aria-hidden="true" className="size-5" />
        </span>
      </CardHeader>
      <CardContent className="space-y-1 px-5">
        <p className="text-2xl font-bold tracking-tight text-slate-900">
          {value}
        </p>
        <p className="text-xs leading-5 text-slate-500">{description}</p>
      </CardContent>
    </Card>
  );
}

function StatsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading statistics">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Card key={index} className="gap-4 rounded-2xl py-5">
            <CardHeader className="flex flex-row justify-between px-5">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="size-10 rounded-xl" />
            </CardHeader>
            <CardContent className="space-y-2 px-5">
              <Skeleton className="h-8 w-36" />
              <Skeleton className="h-3 w-44" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <Card key={index} className="rounded-2xl">
            <CardHeader>
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-64" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[300px] w-full rounded-xl" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <Card key={index} className="rounded-2xl">
            <CardHeader>
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-4 w-56" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-40 w-full rounded-xl" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function StockAlertList({
  title,
  products,
  count,
  emptyMessage,
}: {
  title: string;
  products: StockAlertProduct[];
  count: number;
  emptyMessage: string;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold text-slate-900">{title}</h3>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
          {count}
        </span>
      </div>
      {products.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 px-4 py-5 text-sm text-slate-500">
          {emptyMessage}
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {products.map((product) => (
            <li
              key={product.product_id}
              className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-800">
                  {product.name}
                </p>
                <p className="text-xs text-slate-500">
                  {product.sku ?? `Product #${product.product_id}`}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-800">
                {product.stock_quantity} left
              </span>
            </li>
          ))}
        </ul>
      )}
      {count > products.length && (
        <p className="text-xs text-slate-500">
          Showing {products.length} of {count} products.
        </p>
      )}
    </div>
  );
}

function formatShortDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function formatLongDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatStatus(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function Stats() {
  const { data, error, isError, isPending, refetch } = useAdminDashboardStats();

  if (isPending) {
    return <StatsSkeleton />;
  }

  if (isError || !data) {
    return (
      <Card role="alert" className="rounded-2xl border-red-200">
        <CardHeader className="flex flex-row items-center gap-3">
          <AlertCircle className="size-5 text-red-600" aria-hidden="true" />
          <div>
            <CardTitle>Couldn&apos;t load store statistics</CardTitle>
            <CardDescription className="mt-1">
              {error instanceof Error
                ? error.message
                : "Something went wrong while loading the dashboard."}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <Button
            type="button"
            variant="outline"
            onClick={() => void refetch()}
            disabled={isPending}
          >
            <RefreshCw aria-hidden="true" />
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  const revenueChartData = data.revenue_by_day.map((point) => ({
    ...point,
    merchandise_sales: Number(point.merchandise_sales),
    gross_cash_collected: Number(point.gross_cash_collected),
  }));

  const metrics: MetricCardProps[] = [
    {
      title: "Gross cash collected",
      value: currencyFormatter.format(Number(data.revenue.gross_cash_collected)),
      description: "All-time captured order totals, including tax and shipping.",
      icon: Banknote,
    },
    {
      title: "Gross merchandise sales",
      value: currencyFormatter.format(Number(data.revenue.merchandise_sales)),
      description: "All-time item totals, excluding tax and shipping.",
      icon: ShoppingBag,
    },
    {
      title: "Captured orders",
      value: new Intl.NumberFormat("en-US").format(data.revenue.captured_order_count),
      description: "Orders with a successful payment.",
      icon: Box,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => (
          <MetricCard key={metric.title} {...metric} />
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Revenue trend</CardTitle>
            <CardDescription>
              Gross captured totals grouped by order date over the last{" "}
              {data.period.days} days.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={revenueChartConfig}
              className="h-[320px] w-full aspect-auto"
            >
              <BarChart data={revenueChartData} margin={{ left: 8, right: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="order_date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  interval={Math.max(0, Math.ceil(data.period.days / 6) - 1)}
                  tickFormatter={formatShortDate}
                />
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      indicator="line"
                      labelFormatter={(value) => formatLongDate(String(value))}
                      formatter={(value) =>
                        currencyFormatter.format(Number(value))
                      }
                    />
                  }
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar
                  dataKey="merchandise_sales"
                  fill="var(--color-merchandise_sales)"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="gross_cash_collected"
                  fill="var(--color-gross_cash_collected)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Orders by status</CardTitle>
            <CardDescription>
              Pending, confirmed, cancelled, and refunded orders.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={orderChartConfig}
              className="h-[320px] w-full aspect-auto"
            >
              <BarChart
                data={data.orders_by_status}
                layout="vertical"
                margin={{ left: 8, right: 16 }}
              >
                <CartesianGrid horizontal={false} />
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="status"
                  axisLine={false}
                  tickLine={false}
                  width={100}
                  tickFormatter={formatStatus}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent />}
                />
                <Bar
                  dataKey="count"
                  fill="var(--color-count)"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Inventory health</CardTitle>
            <CardDescription>
              Active products only; low stock is between 1 and{" "}
              {data.inventory.low_stock_threshold} units.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={inventoryChartConfig}
              className="h-[180px] w-full aspect-auto"
            >
              <BarChart
                data={data.inventory.stock_distribution}
                margin={{ left: 8, right: 8, top: 8 }}
              >
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="status"
                  axisLine={false}
                  tickLine={false}
                  tickMargin={8}
                  tickFormatter={formatStatus}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent />}
                />
                <Bar
                  dataKey="count"
                  fill="var(--color-count)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PackageX className="size-5 text-orange-700" aria-hidden="true" />
              Stock alerts
            </CardTitle>
            <CardDescription>
              Out-of-stock and low-stock active products that may need restocking.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-2">
            <StockAlertList
              title="Out of stock"
              products={data.inventory.out_of_stock_products}
              count={data.inventory.out_of_stock_count}
              emptyMessage="No active products are out of stock."
            />
            <StockAlertList
              title="Low stock"
              products={data.inventory.low_stock_products}
              count={data.inventory.low_stock_count}
              emptyMessage="No active products are below the stock threshold."
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}