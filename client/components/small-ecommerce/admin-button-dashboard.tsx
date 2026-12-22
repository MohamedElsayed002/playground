"use client";

import { ChartNoAxesCombined } from "lucide-react";
import Link from "next/link";
import { useAuthStoreFastAPI } from "@/store/auth-fastapi.store";

export const AdminButtonDashboard = () => {
  const user = useAuthStoreFastAPI((state) => state.profile);

  return user?.role === "admin" ? (
    <Link
      href="/small-ecommerce/admin-dashboard"
      className="group inline-flex items-center justify-center gap-2 rounded-full border bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-500/20 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-violet-500/30 focus-visible:outline-none focus-visible:ring-2  focus-visible:ring-offset-2"
    >
      <ChartNoAxesCombined
        aria-hidden="true"
        className="size-4 transition-transform duration-200 group-hover:scale-110"
      />
      Admin Dashboard
    </Link>
  ) : null;
};