"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { getToken, PortalType } from "@/lib/auth";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ??
  "http://localhost:3001";

export default function MemberNotificationBell({ portal }: { portal: PortalType }) {
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState<number | null>(null);

  const refreshCount = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    try {
      const response = await fetch(
        `${API_URL}/notifications/me/unread-count`,
        {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        },
      );

      if (!response.ok) return;

      const result = (await response.json()) as { unreadCount?: number };
      if (typeof result.unreadCount === "number" && Number.isFinite(result.unreadCount)) {
        setUnreadCount(Math.max(0, result.unreadCount));
      }
    } catch {
      // Keep the last known count when the network is temporarily unavailable.
    }
  }, []);

  useEffect(() => {
    void refreshCount();

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refreshCount();
      }
    }, 15_000);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void refreshCount();
      }
    };

    window.addEventListener("focus", handleVisibility);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleVisibility);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [pathname, refreshCount]);

  const hasUnread = (unreadCount ?? 0) > 0;
  const href = portal === "administration"
    ? "/administration/notifications"
    : portal === "executive"
      ? "/executive/communication/notifications"
      : "/dashboard/communication/notifications";
  const accessibleLabel =
    unreadCount === null
      ? "Notifications"
      : unreadCount > 0
        ? `Notifications, ${unreadCount} unread`
        : "Notifications, no unread items";

  return (
    <Link
      href={href}
      aria-label={accessibleLabel}
      title={accessibleLabel}
      className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-black/10 text-[#0B2633] transition hover:border-[#168DB8]/30 hover:bg-[#168DB8]/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168DB8] focus-visible:ring-offset-2"
    >
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </svg>

      {hasUnread && (
        <span className="absolute -right-1 -top-1 flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-2 border-white bg-[#D92D43] px-1 text-[9px] font-black leading-none text-white">
          {unreadCount! > 99 ? "99+" : unreadCount}
        </span>
      )}
    </Link>
  );
}
