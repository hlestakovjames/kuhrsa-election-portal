"use client";

import type { ReactNode } from "react";
import type { PortalType } from "@/lib/auth";
import ProtectedPortal from "@/components/auth/ProtectedPortal";

type Props = {
  portal: PortalType;
  title: string;
  description: string;
  children?: ReactNode;
};

export default function ProtectedDashboard({ portal, title, description, children }: Props) {
  return (
    <ProtectedPortal portal={portal}>
      {children ?? (
        <section className="mx-auto max-w-5xl px-6 py-10">
          <h1 className="text-2xl font-black text-[#0B2633]">{title}</h1>
          <p className="mt-3 text-sm leading-6 text-black/60">{description}</p>
        </section>
      )}
    </ProtectedPortal>
  );
}
