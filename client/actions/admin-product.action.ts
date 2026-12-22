"use server";

import { cookies } from "next/headers";

import { requestApiData } from "@/lib/action-result";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export async function createAdminProductAction(
  product: components["schemas"]["ProductCreate"],
) {
  const accessToken = (await cookies()).get("fastapi_access")?.value;
  if (!accessToken) {
    throw new Error("Please log in with an admin account to create products.");
  }

  return requestApiData(
    () =>
      api.POST("/api/v1/products", {
        headers: { Authorization: `Bearer ${accessToken}` },
        body: product,
      }),
    "Unable to create product. Please try again.",
  );
}
