import { AdminDashboard } from "@/components/small-ecommerce/admin-dashboard";
import { Metadata } from "next";

type PageProps = {
    searchParams: Promise<{ tab?: string | string[] }>;
};

export const metadata: Metadata = {
    title: "Admin Dashboard",
    description: "If you accessed this page and you dont have role admin so you are hacker"
}

export default async function Page({ searchParams }: PageProps) {
    const { tab } = await searchParams;
    const initialTab =
        tab === "add-flash-sale" || tab === "stats" ? tab : "add-product";

    return (
        <div>
            <AdminDashboard initialTab={initialTab} />
        </div>
    )
}