"use server";

import { cookies } from "next/headers";

import { requestApiData } from "@/lib/action-result";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type AdminDashboardStats =
  components["schemas"]["AdminDashboardStatsResponse"];

export async function getAdminDashboardStatsAction(
  days = 30,
): Promise<AdminDashboardStats> {
  const accessToken = (await cookies()).get("fastapi_access")?.value;
  if (!accessToken) {
    throw new Error("Please log in with an admin account to view store statistics.");
  }

  return requestApiData(
    () =>
      api.GET("/api/v1/admin/dashboard/stats", {
        headers: { Authorization: `Bearer ${accessToken}` },
        params: { query: { days } },
      }),
    "Unable to load store statistics. Please try again.",
  );
}
