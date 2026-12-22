"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useHotkey } from "@tanstack/react-hotkeys";

type BackHomeShortcutProps = {
  title?: string;
  url?: string;
};

export function BackHomeShortcut({
  title = "Back home page",
  url = "/",
}: BackHomeShortcutProps) {
  const router = useRouter();

  useHotkey("Control+B", () => router.push(url));

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link href={url} className="group inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-violet-700">
        <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
        {title}
      </Link>
      <span className="inline-flex items-center gap-2 text-xs text-slate-500">
        <span>Keyboard shortcut</span>
        <kbd className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[11px] font-medium text-slate-700 shadow-sm">Ctrl + B</kbd>
      </span>
    </div>
  );
}
