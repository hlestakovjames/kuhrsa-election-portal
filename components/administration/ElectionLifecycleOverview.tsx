"use client";

import { useState } from "react";

const stages = [
  {
    number: "01",
    name: "Election preparation",
    state: "DRAFT",
    authority: "Authorised Administrator or Super Administrator",
    description: "Create a proposed election cycle, enter provisional dates and begin the technical preparation. This is not yet an officially authorised election.",
    boundary: "Preparation does not authorise voting or confer IEC decision-making powers.",
  },
  {
    number: "02",
    name: "IEC technical formation",
    state: "SETUP",
    authority: "Authorised technical setup actor",
    description: "Create the cycle-scoped IEC workspace, record the Executive Board invitation and submit exactly seven proposed Commissioners for consideration.",
    boundary: "The setup actor cannot approve the Commissioners or approve their own submission.",
  },
  {
    number: "03",
    name: "General Assembly decision",
    state: "AWAITING_GA_APPROVAL → ACTIVE",
    authority: "Authorised General Assembly decision-makers",
    description: "The authorised GA decision-makers consider the seven proposed Commissioners and record the formal resolution and supporting reference.",
    boundary: "Administrator and Super Administrator roles do not confer GA approval authority. IEC activation is distinct from election authorisation.",
  },
  {
    number: "04",
    name: "Official election authorisation",
    state: "AUTHORISATION REQUIRED",
    authority: "The competent KUHRSA authority and university approval process",
    description: "Record the applicable organisational authorisation and the university-approved election timetable before the election is treated as officially authorised.",
    boundary: "The current portal does not yet provide one consolidated election-authorisation record. Do not infer authorisation from IEC approval or from entering dates.",
  },
  {
    number: "05",
    name: "Publish election information",
    state: "PUBLISHED",
    authority: "Authorised election workflow / IEC",
    description: "Make approved election notices, timetable, candidate information and member guidance available through the member election centre.",
    boundary: "Publishing information does not open nominations or voting unless the relevant approved workflow explicitly does so.",
  },
  {
    number: "06",
    name: "Open electronic voting",
    state: "VOTING OPEN",
    authority: "Authorised election workflow, after all activation gates pass",
    description: "Eligible members access the central election portal remotely. Independent remote voting and optional remote assistance use the same official election and voter register.",
    boundary: "Electronic ballot activation remains disabled until ballot secrecy, identity separation, exactly-once voting, replay/concurrency protection, auditability and independent security tests pass.",
  },
  {
    number: "07",
    name: "Close, determine and archive",
    state: "CLOSED → FINALISATION → ARCHIVED",
    authority: "IEC and the relevant authorised decision-makers",
    description: "Close voting at the approved time, verify the tally, manage petitions and conflicts, finalise results, complete oath and assumption records, then preserve a read-only election archive.",
    boundary: "Final results and governance handoff remain subject to the established petition, approval, oath and assumption safeguards.",
  },
];

export default function ElectionLifecycleOverview() {
  const [expanded, setExpanded] = useState("04");

  return (
    <section className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(11,38,51,0.04)] sm:p-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.15em] text-[#CE26A4]">Election lifecycle control</p>
          <h2 className="mt-2 text-xl font-black text-[#0B2633]">From preparation to archive</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-black/50">
            A proposed election is prepared first, formally authorised separately, and only then progressed through publication and voting. Each stage has its own authority and activation boundary.
          </p>
        </div>
        <span className="w-fit rounded-full bg-[#168DB8]/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-wide text-[#126F91]">Frontend workflow guide</span>
      </div>

      <ol className="mt-6 space-y-3">
        {stages.map((stage, index) => {
          const isExpanded = expanded === stage.number;
          return (
            <li key={stage.number} className="overflow-hidden rounded-2xl border border-black/[0.07]">
              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() => setExpanded(isExpanded ? "" : stage.number)}
                className="flex w-full items-center gap-4 p-4 text-left transition hover:bg-[#F8FBFC] sm:p-5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B2633] text-sm font-black text-white">{stage.number}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-black text-[#0B2633]">{stage.name}</span>
                  <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.1em] text-[#CE26A4]">{stage.state}</span>
                </span>
                <span className="text-xs font-bold text-black/35">{isExpanded ? "−" : "+"}</span>
              </button>
              {isExpanded && (
                <div className="border-t border-black/[0.06] bg-[#F8FBFC] px-5 py-4 sm:pl-[4.75rem]">
                  <p className="text-sm leading-6 text-black/65">{stage.description}</p>
                  <p className="mt-3 text-xs font-bold text-[#0B2633]">Authority: {stage.authority}</p>
                  <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">{stage.boundary}</p>
                </div>
              )}
              {index < stages.length - 1 && <span className="sr-only">Next stage follows</span>}
            </li>
          );
        })}
      </ol>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-[#F8FBFC] p-4">
          <p className="text-xs font-black uppercase tracking-wide text-[#0B2633]">Portal publication</p>
          <p className="mt-2 text-sm leading-6 text-black/55">Election notices and candidate information may be visible before the ballot opens.</p>
        </div>
        <div className="rounded-2xl bg-[#FFF8FC] p-4">
          <p className="text-xs font-black uppercase tracking-wide text-[#8D2674]">Ballot activation</p>
          <p className="mt-2 text-sm leading-6 text-black/55">A separate controlled transition. No administrator or IEC screen should expose a member's individual ballot selections.</p>
        </div>
      </div>
    </section>
  );
}
