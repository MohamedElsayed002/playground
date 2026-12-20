import { api } from "@/lib/api/client";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/action-result";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const q = searchParams.get("q")?.trim();
  const limit = Number(searchParams.get("limit") ?? 8);

  if (!q || q.length < 2 || q.length > 100) {
    return NextResponse.json({ error: "Search must be between 2 and 100 characters." }, { status: 400 });
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
    return NextResponse.json({ error: "Limit must be between 1 and 50." }, { status: 400 });
  }

  try {
    const response = await api.GET("/api/v1/search", {
      params: { query: { q, limit } },
    });

    if (response.error) {
      return NextResponse.json(
        {
          error: getApiErrorMessage(
            response.error,
            "Unable to search products.",
            response.response.status,
          ),
        },
        { status: getApiErrorStatus(response) },
      );
    }

    return NextResponse.json(response.data ?? []);
  } catch {
    return NextResponse.json(
      { error: "Unable to search products right now. Please try again." },
      { status: 500 },
    );
  }
}
