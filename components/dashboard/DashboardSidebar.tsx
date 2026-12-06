"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";

import {
  AuthUser,
  canAccessPortal,
  PortalType,
} from "@/lib/auth";

type DashboardSidebarProps = {
  portal: PortalType;
  user: AuthUser;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
};

type IconType =
  | "dashboard"
  | "membership"
  | "finance"
  | "events"
  | "activities"
  | "elections"
  | "content"
  | "communication"
  | "services"
  | "account"
  | "users"
  | "leadership"
  | "secretariat"
  | "reports"
  | "ict"
  | "system";

type NavItem = {
  label: string;
  href: string;
  icon: IconType;
};

type NavSection = {
  id: string;
  label: string;
  items: NavItem[];
  workspace?: boolean;
};

function getMemberSections(): NavSection[] {
  return [
    {
      id: "elections",
      label: "Member Elections",
      items: [
        { label: "Election Overview", href: "/dashboard/elections", icon: "elections" },
        { label: "Official Election Notices", href: "/dashboard/elections/information", icon: "content" },
        { label: "My Eligibility", href: "/dashboard/elections/eligibility", icon: "elections" },
        { label: "Candidate Application", href: "/dashboard/elections/apply", icon: "elections" },
        { label: "My Applications", href: "/dashboard/elections/applications", icon: "users" },
        { label: "Voting", href: "/dashboard/elections/voting", icon: "elections" },
        { label: "Election Petitions", href: "/dashboard/elections/petition", icon: "reports" },
        { label: "IEC Leadership", href: "/dashboard/elections/iec-leadership", icon: "leadership" },
      ],
    },
  ];
}

function getExecutiveSections(): NavSection[] {
  return [
    {
      id: "elections",
      label: "Election Oversight",
      items: [
        { label: "Election Overview", href: "/dashboard/elections", icon: "elections" },
      ],
    },
  ];
}

function getGaSections(): NavSection[] {
  return [
    {
      id: "ga-decisions",
      label: "General Assembly",
      items: [
        { label: "IEC Approval Decisions", href: "/ga/elections/iec-approval", icon: "leadership" },
      ],
    },
  ];
}

function getAdministrationSections(): NavSection[] {
  return [
    {
      id: "election-management",
      label: "Election Management",
      items: [
        { label: "Election Dashboard", href: "/administration/elections", icon: "elections" },
        { label: "Prepare Election", href: "/administration/elections/preparation", icon: "elections" },
        { label: "IEC Workspace", href: "/administration/elections/iec", icon: "users" },
        { label: "Positions", href: "/administration/elections/positions", icon: "elections" },
        { label: "Candidates", href: "/administration/elections/candidates", icon: "users" },
        { label: "Eligibility", href: "/administration/elections/eligibility", icon: "elections" },
        { label: "Voter Register", href: "/administration/elections/voters", icon: "users" },
        { label: "Voting Controls", href: "/administration/elections/voting", icon: "elections" },
        { label: "Results & Petitions", href: "/administration/elections/results", icon: "reports" },
        { label: "Election Records", href: "/administration/elections/all", icon: "reports" },
        { label: "Notice Publication", href: "/administration/elections/publication", icon: "content" },
      ],
    },
  ];
}

function getPortalSections(
  portal: PortalType,
): NavSection[] {
  switch (portal) {
    case "member":
      return getMemberSections();

    case "executive":
      return getExecutiveSections();

    case "administration":
      return getAdministrationSections();

    case "ga":
      return getGaSections();

    default:
      return [];
  }
}

function getInitials(user: AuthUser) {
  const name =
    user.member?.memberNumber ||
    user.email.split("@")[0] ||
    "";

  const parts = name
    .replace(/[._-]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return (
    name.slice(0, 2).toUpperCase() ||
    "KU"
  );
}

function isPathActive(
  pathname: string,
  href: string,
) {
  if (
    href === "/dashboard" ||
    href === "/executive/dashboard" ||
    href === "/administration/dashboard"
  ) {
    return pathname === href;
  }

  return (
    pathname === href ||
    pathname.startsWith(`${href}/`)
  );
}

function Icon({
  type,
}: {
  type: IconType;
}) {
  const common =
    "h-[18px] w-[18px] shrink-0";

  switch (type) {
    case "dashboard":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      );

    case "membership":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 21c.8-4 3-6 7-6s6.2 2 7 6" />
        </svg>
      );

    case "finance":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 10h18" />
          <path d="M7 15h4" />
        </svg>
      );

    case "events":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M7 3v4M17 3v4M3 10h18" />
          <path d="M8 14h3M8 17h3M14 14h3" />
        </svg>
      );

    case "activities":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M4 17.5 9 12l3 3 8-9" />
          <path d="M16 6h4v4" />
          <path d="M4 21h16" />
        </svg>
      );

    case "elections":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M7 4h10v5H7z" />
          <path d="M5 9h14v11H5z" />
          <path d="m9 14 2 2 4-5" />
        </svg>
      );

    case "content":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z" />
          <path d="M4 5.5v13" />
          <path d="M8 7h8M8 10h8M8 13h5" />
        </svg>
      );

    case "communication":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M4 5h16v11H8l-4 4z" />
          <path d="M8 9h8M8 12h5" />
        </svg>
      );

    case "services":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 8v4l2.5 2.5" />
        </svg>
      );

    case "account":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <circle cx="12" cy="8" r="3.2" />
          <path d="M5 21c.9-4 3.1-6 7-6s6.1 2 7 6" />
        </svg>
      );

    case "users":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <circle cx="9" cy="8" r="3" />
          <path d="M3.5 20c.7-3.5 2.5-5.5 5.5-5.5s4.8 2 5.5 5.5" />
          <path d="M16 5.5a3 3 0 0 1 0 5.5" />
          <path d="M17 14.5c1.9.6 3.1 2.3 3.5 4.5" />
        </svg>
      );

    case "leadership":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <circle cx="12" cy="7" r="3" />
          <path d="M5 20c.8-4 3.1-6 7-6s6.2 2 7 6" />
          <path d="M18 4.5 20 6l-.5 2.2" />
        </svg>
      );

    case "secretariat":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M4 6h16v14H4z" />
          <path d="M7 3h10v3H7z" />
          <path d="M8 10h8M8 13h8M8 16h5" />
        </svg>
      );

    case "reports":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M5 20V10M12 20V4M19 20v-7" />
        </svg>
      );

    case "ict":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="14" rx="2" />
          <path d="M8 21h8M12 18v3" />
        </svg>
      );

    case "system":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V20h-2.6v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-1.8-1.8.1-.1A1.7 1.7 0 0 0 8 15a1.7 1.7 0 0 0-1.5-1H6v-2.6h.1A1.7 1.7 0 0 0 7.6 10a1.7 1.7 0 0 0-.3-1.9l-.1-.1L9 6.2l.1.1A1.7 1.7 0 0 0 11 6a1.7 1.7 0 0 0 1-1.5V4h2.6v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.1V14h-.1a1.7 1.7 0 0 0-1.1 1z" />
        </svg>
      );
  }
}

export default function DashboardSidebar({
  portal,
  user,
  onLogout,
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapsed,
}: DashboardSidebarProps) {
  const pathname = usePathname();

  const sections = useMemo(() => {
    const hasMemberWorkspace =
      Boolean(user.member) &&
      canAccessPortal(user, "member");

    const managementPortal: PortalType | null =
      portal !== "member" && canAccessPortal(user, portal)
        ? portal
        : canAccessPortal(user, "administration")
          ? "administration"
          : canAccessPortal(user, "executive")
            ? "executive"
            : null;

    const memberSections = hasMemberWorkspace
      ? getMemberSections().map((section) => ({
          ...section,
          id: `member:${section.id}`,
        }))
      : [];

    const managementSections = managementPortal
      ? getPortalSections(managementPortal)
          .map((section) => ({
            ...section,
            id: `management:${section.id}`,
          }))
      : [];

    if (hasMemberWorkspace && managementPortal) {
      return [
        {
          id: "workspace:member",
          label: "Member Workspace",
          items: [],
          workspace: true,
        },
        ...memberSections,
        {
          id: "workspace:management",
          label:
            managementPortal === "administration"
              ? "Management Workspace · Administration"
              : "Management Workspace · Executive",
          items: [],
          workspace: true,
        },
        ...managementSections,
      ];
    }

    if (hasMemberWorkspace) {
      return memberSections;
    }

    return managementSections.length > 0
      ? managementSections
      : getPortalSections(portal);
  }, [portal, user]);

  const [
    userOpenedSection,
    setUserOpenedSection,
  ] = useState<string | null>(null);

  const activeSectionId =
    sections.find((section) =>
      section.items.some((item) =>
        isPathActive(
          pathname,
          item.href,
        ),
      ),
    )?.id ?? null;

  const openSection =
    userOpenedSection ?? activeSectionId;

  const initials = getInitials(user);

  const portalLabel =
    portal === "member"
      ? "Member Election Access"
      : portal === "executive"
        ? "Executive Election Workspace"
        : "Election Administration";

  const dashboardHome =
    portal === "member"
      ? "/dashboard/elections"
      : portal === "executive"
        ? "/dashboard/elections"
        : "/administration/elections";

  const handleSectionToggle = (
    sectionId: string,
  ) => {
    setUserOpenedSection((current) =>
      current === sectionId
        ? null
        : sectionId,
    );
  };

  const handleNavigation = (
    sectionId: string,
  ) => {
    setUserOpenedSection(sectionId);
    onCloseMobile();
  };

  const sidebar = (
    <aside className={`flex h-screen flex-col border-r border-white/10 bg-[#0B2633] text-white transition-[width] duration-300 ${mobileOpen ? "w-[290px]" : collapsed ? "w-[76px]" : "w-[290px]"}`}>
      <div className={`shrink-0 border-b border-white/10 py-5 ${collapsed && !mobileOpen ? "px-3" : "px-5"}`}>
        <Link
          href={dashboardHome}
          onClick={onCloseMobile}
          className={`flex items-center ${collapsed && !mobileOpen ? "justify-center" : "gap-3"}`}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-sm">
            <Image
              src="/images/kuhrsa_logo.jpeg"
              alt="KUHRSA official logo"
              width={44}
              height={44}
              className="h-full w-full object-contain p-1"
              priority
            />
          </div>

          <div className={collapsed && !mobileOpen ? "hidden" : "min-w-0"}>
            <p className="text-base font-black tracking-tight">
              KUHRSA
            </p>

            <p className="mt-0.5 truncate text-[10px] font-black uppercase tracking-[0.18em] text-white/40">
              {portalLabel}
            </p>
          </div>
        </Link>
      </div>

      <div className={`min-h-0 flex-1 overflow-y-auto overscroll-contain py-4 ${collapsed && !mobileOpen ? "px-2" : "px-3"}`}>
        <nav className="space-y-2">
          {sections.map((section) => {
            if (section.workspace) {
              return (
                <div
                  key={section.id}
                  className={collapsed && !mobileOpen ? "sr-only" : "px-3 pb-1 pt-5 text-[10px] font-black uppercase tracking-[0.16em] text-[#61C7E9]"}
                >
                  {section.label}
                </div>
              );
            }

            const sectionOpen =
              openSection === section.id;

            const sectionActive =
              section.items.some((item) =>
                isPathActive(
                  pathname,
                  item.href,
                ),
              );

            return (
              <div key={section.id}>
                <button
                  type="button"
                  onClick={() =>
                    handleSectionToggle(
                      section.id,
                    )
                  }
                  className={`flex w-full items-center justify-between rounded-xl py-3 text-left transition ${collapsed && !mobileOpen ? "justify-center px-2" : "gap-3 px-3"} ${
                    sectionActive
                      ? "bg-white/[0.07] text-white"
                      : "text-white/60 hover:bg-white/[0.05] hover:text-white"
                  }`}
                  aria-expanded={sectionOpen}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        sectionActive
                          ? "bg-[#168DB8]"
                          : "bg-white/20"
                      }`}
                    />

                    <span className={collapsed && !mobileOpen ? "hidden" : "truncate text-[11px] font-black uppercase tracking-[0.12em]"}>
                      {section.label}
                    </span>
                  </span>

                  <svg
                    className={`${collapsed && !mobileOpen ? "hidden" : "h-4 w-4 shrink-0 text-white/35 transition-transform"} ${
                      sectionOpen
                        ? "rotate-180"
                        : ""
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>

                <div
                  className={`grid transition-all duration-200 ${
                    (sectionOpen || (collapsed && !mobileOpen))
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="min-h-0 overflow-hidden">
                    <div className={collapsed && !mobileOpen ? "mt-1 space-y-2" : "ml-3 mt-1 space-y-1 border-l border-white/10 pl-2"}>
                      {section.items.map(
                        (item) => {
                          const active =
                            isPathActive(
                              pathname,
                              item.href,
                            );

                          return (
                            <Link
                              key={`${section.id}-${item.href}`}
                              href={item.href}
                              onClick={() =>
                                handleNavigation(
                                  section.id,
                                )
                              }
                              title={collapsed && !mobileOpen ? item.label : undefined}
                              aria-label={collapsed && !mobileOpen ? item.label : undefined}
                              className={`group flex items-center rounded-lg ${collapsed && !mobileOpen ? "justify-center px-2" : "gap-3 px-3"} py-2.5 text-sm font-semibold transition ${
                                active
                                  ? "bg-[#168DB8] text-white shadow-lg shadow-[#168DB8]/20"
                                  : "text-white/55 hover:bg-white/[0.05] hover:text-white"
                              }`}
                            >
                              <Icon
                                type={item.icon}
                              />

                              <span className={collapsed && !mobileOpen ? "hidden" : "min-w-0 flex-1 truncate"}>
                                {item.label}
                              </span>

                              {active && !(collapsed && !mobileOpen) && (
                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white" />
                              )}
                            </Link>
                          );
                        },
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </nav>
      </div>

      <div className={`shrink-0 border-t border-white/10 ${collapsed && !mobileOpen ? "p-2" : "p-4"}`}>
        <button type="button" onClick={onToggleCollapsed} title={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} className={`mb-3 hidden h-10 w-full items-center rounded-xl text-white/70 transition hover:bg-white/[0.07] hover:text-white lg:flex ${collapsed ? "justify-center" : "justify-between px-3"}`}>
          {!collapsed && <span className="text-[10px] font-black uppercase tracking-[0.14em]">Collapse menu</span>}
          <span aria-hidden="true">{collapsed ? "›" : "‹"}</span>
        </button>
        <div className={`mb-3 flex items-center gap-3 rounded-xl bg-white/[0.05] ${collapsed && !mobileOpen ? "justify-center p-2" : "p-3"}`}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-xs font-black text-[#0B2633]">
            {initials}
          </div>

          <div className={collapsed && !mobileOpen ? "hidden" : "min-w-0"}>
            <p className="truncate text-xs font-bold text-white">
              {user.email}
            </p>

            <p className="mt-1 truncate text-[10px] font-black uppercase tracking-[0.12em] text-white/35">
              {user.isSystemOwner
                ? "System Owner"
                : user.roles
                    .map(
                      (role) =>
                        role.name,
                    )
                    .join(", ")}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className={`flex w-full items-center rounded-xl py-3 text-sm font-semibold text-white/55 transition hover:bg-white/[0.06] hover:text-white ${collapsed && !mobileOpen ? "justify-center px-2" : "gap-3 px-3"}`}
        >
          <svg
            className="h-[18px] w-[18px]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <path d="M10 17l5-5-5-5" />
            <path d="M15 12H3" />
            <path d="M21 5v14a2 2 0 0 1-2 2h-5" />
          </svg>

          {!(collapsed && !mobileOpen) && "Sign Out"}
        </button>
      </div>
    </aside>
  );

  return (
    <>
      <div className="fixed inset-y-0 left-0 z-40 hidden lg:block">
        {sidebar}
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={onCloseMobile}
            className="absolute inset-0 bg-[#0B2633]/60 backdrop-blur-sm"
          />

          <div className="relative h-full">
            {sidebar}

            <button
              type="button"
              aria-label="Close navigation"
              onClick={onCloseMobile}
              className="absolute right-3 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white"
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
