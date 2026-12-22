"use client";

import { useEffect, useState } from "react";
import { ChartExample } from "./chat-diagram";
import { BadgePercent, ChartNoAxesCombined, PackagePlus } from "lucide-react";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs"
import { AddProduct } from "./add-product";
import { AddFlashSale } from "./add-sale";
import { Stats } from "./stats";
import { BackHomeShortcut } from "../back-home-shortcut";
import { useAuthStoreFastAPI } from "@/store/auth-fastapi.store";
import { redirect } from "next/navigation";

type AdminTab = "add-product" | "add-flash-sale" | "stats";

type AdminDashboardProps = {
    initialTab: AdminTab;
};

export const AdminDashboard = ({ initialTab }: AdminDashboardProps) => {
    const [activeTab, setActiveTab] = useState(initialTab);
    const user = useAuthStoreFastAPI((state) => state.profile)
    useEffect(() => {
        const url = new URL(window.location.href);
        if (url.searchParams.get("tab") !== activeTab) {
            url.searchParams.set("tab", activeTab);
            window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
        }
    }, [activeTab]);


    if(user?.role !== "admin") redirect("/")

    return (
        <div className="mx-auto w-full max-w-5xl space-y-7 py-4">
            <header className="space-y-2">
                <div className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-orange-300 text-white px-3 py-1 text-xs font-semibold">
                    <ChartNoAxesCombined className="size-4" />
                    Admin workspace
                </div>
                           <div className='border w-full p-5 rounded-md'>
                    <BackHomeShortcut title="Back Ecommerce" url="/small-ecommerce" />
                </div>
            </header>
            <Tabs
                value={activeTab}
                onValueChange={(value) => {
                    if (value === "add-product" || value === "add-flash-sale" || value === "stats") {
                        setActiveTab(value);
                    }
                }}
                className="w-full gap-5"
            >
                <TabsList className="grid h-auto w-full grid-cols-1 md:grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-slate-100/80 p-1.5 group-data-[orientation=horizontal]/tabs:h-auto">
                    <TabsTrigger
                        value="add-product"
                        className="h-auto min-h-[68px] justify-start gap-3 rounded-xl px-3 py-3 text-left hover:bg-orange-300 hover:text-orange-950 data-[state=active]:bg-orange-300 data-[state=active]:text-orange-950 data-[state=active]:shadow-sm sm:px-4"
                    >
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-orange-100 text-orange-800">
                            <PackagePlus aria-hidden="true" className="size-5" />
                        </span>
                        <span className="min-w-0">
                            <span className="block font-semibold">Add Product</span>
                        </span>
                    </TabsTrigger>
                    <TabsTrigger
                        value="add-flash-sale"
                        className="h-auto min-h-[68px] justify-start gap-3 rounded-xl px-3 py-3 text-left hover:bg-orange-300 hover:text-orange-950 data-[state=active]:bg-orange-300 data-[state=active]:text-orange-950 data-[state=active]:shadow-sm sm:px-4"
                    >
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-orange-100 text-orange-800">
                            <BadgePercent aria-hidden="true" className="size-5" />
                        </span>
                        <span className="min-w-0">
                            <span className="block font-semibold">Add Flash Sale</span>
                        </span>
                    </TabsTrigger>
                    <TabsTrigger
                        value="stats"
                        className="h-auto min-h-[68px] justify-start gap-3 rounded-xl px-3 py-3 text-left hover:bg-orange-300 hover:text-orange-950 data-[state=active]:bg-orange-300 data-[state=active]:text-orange-950 data-[state=active]:shadow-sm sm:px-4"
                    >
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-orange-100 text-orange-800">
                            <ChartNoAxesCombined aria-hidden="true" className="size-5" />
                        </span>
                        <span className="min-w-0">
                            <span className="block font-semibold">Stats</span>
                        </span>
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="add-product" className="mt-0">
                    <AddProduct />
                </TabsContent>
                <TabsContent value="add-flash-sale" className="mt-0">
                    <AddFlashSale />
                </TabsContent>
                <TabsContent value="stats" className="mt-0">
                    <Stats />
                </TabsContent>
            </Tabs>
        </div>
    )
}