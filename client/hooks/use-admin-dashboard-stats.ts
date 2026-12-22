"use client";

import { useQuery } from "@tanstack/react-query";

import { getAdminDashboardStatsAction } from "@/actions/admin-dashboard.action";

export function useAdminDashboardStats(days = 30) {
  return useQuery({
    queryKey: ["small-ecommerce", "admin-dashboard", "stats", days],
    queryFn: () => getAdminDashboardStatsAction(days),
    staleTime: 60_000,
  });
}
