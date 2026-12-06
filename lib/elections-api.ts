import { getToken } from "@/lib/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  if (!token) throw new Error("Your session has expired. Please sign in again.");
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = typeof data?.message === "string" ? data.message : "The Elections service could not complete this request.";
    throw new Error(message);
  }
  return data as T;
}

export type ElectionCycle = {
  id: string; code: string; title: string; status: string;
  description?: string | null;
  nominationsOpenAt?: string | null; nominationsCloseAt?: string | null;
  campaignStartsAt?: string | null; campaignEndsAt?: string | null;
  votingStartsAt?: string | null; votingEndsAt?: string | null;
  organisationalApprovalReference?: string | null; organisationalDecisionAt?: string | null;
  universityApprovalReference?: string | null; universityApprovalAt?: string | null;
  createdAt?: string; updatedAt?: string;
  ballotMethod?: "NOT_CONFIGURED" | "PHYSICAL" | "ELECTRONIC";
  ballotMethodIecResolutionReference?: string | null;
  ballotMethodUniversityApprovalReference?: string | null;
  commission?: ElectoralCommission | null;
};
export type ElectionPublication = {
  id: string; electionCycleId: string;
  status: "DRAFT" | "PUBLISHED" | "WITHDRAWN";
  headline: string; summary: string; details: string; timetable: string;
  nominationGuidance: string; candidateInformation: string; helpContact: string;
  visibleFrom: string; publicationApprovalReference?: string | null;
  publicationApprovedAt?: string | null; createdAt: string; publishedAt?: string | null;
  withdrawnAt?: string | null; withdrawalReason?: string | null;
  electionCycle?: {
    id: string; code: string; title: string; status: string;
    nominationsOpenAt: string; nominationsCloseAt: string;
    campaignStartsAt: string; campaignEndsAt: string;
    votingStartsAt: string; votingEndsAt: string;
    universityApprovalReference?: string; organisationalApprovalReference?: string;
  };
};
export type ElectoralCommissioner = {
  id: string; fullName: string; memberId: string; memberNumber: string;
  status: "PROPOSED" | "APPROVED" | "REJECTED" | "WITHDRAWN" | "REMOVED";
  gaDecisionReference?: string | null; gaDecisionDate?: string | null;
  gaDecisionReason?: string | null; gaDecidedAt?: string | null; gaDecidedBy?: string | null;
  office?: string | null;
};
export type ElectoralCommission = {
  id: string; electionCycleId: string; status: "SETUP" | "AWAITING_GA_APPROVAL" | "ACTIVE" | "CLOSURE_PENDING" | "CLOSED";
  invitationReference: string; invitationDate: string; createdBy?: string;
  gaApprovalReference?: string | null; gaApprovalDate?: string | null; approvedAt?: string | null;
  commissioners: ElectoralCommissioner[];
  electionCycle?: { id: string; code: string; title: string; status: string };
};

export const electionsApi = {
  lookupStudentEntitlement: (memberNumber: string) => request<{ id: string; memberNumber: string; studentEntitlementStatus: string; studentEntitlementEvidenceReference?: string | null; studentEntitlementVerifiedAt?: string | null }>(`/members/student-entitlement/lookup?memberNumber=${encodeURIComponent(memberNumber)}`),
  updateStudentEntitlement: (memberId: string, input: { status: "UNVERIFIED" | "VERIFIED" | "LIMIT_REACHED"; evidenceReference?: string }) =>
    request<any>(`/members/${memberId}/student-entitlement`, { method: "POST", body: JSON.stringify(input) }),
  configureBallotMethod: (cycleId: string, input: { method: "PHYSICAL" | "ELECTRONIC"; iecResolutionReference: string; universityApprovalReference: string; universityApprovedAt: string }) =>
    request<ElectionCycle>(`/elections/cycles/${cycleId}/ballot-method`, { method: "POST", body: JSON.stringify(input) }),
  startCampaign: (cycleId: string) => request<ElectionCycle>(`/elections/cycles/${cycleId}/start-campaign`, { method: "POST", body: "{}" }),
  openVoting: (cycleId: string) => request<ElectionCycle>(`/elections/cycles/${cycleId}/open-voting`, { method: "POST", body: "{}" }),
  closeVoting: (cycleId: string) => request<ElectionCycle>(`/elections/cycles/${cycleId}/close-voting`, { method: "POST", body: "{}" }),
  getVoterRollSummary: (cycleId: string) => request<{ id: string; cutoffAt: string; frozenAt: string; approvedAt: string; approvalReference: string; policyVersion: string; eligibleCount: number; ineligibleCount: number; snapshotHash: string } | null>(`/elections/cycles/${cycleId}/voter-roll`),
  freezeVoterRoll: (cycleId: string, input: { cutoffAt: string; approvalReference: string }) =>
    request<any>(`/elections/cycles/${cycleId}/voter-roll/freeze`, { method: "POST", body: JSON.stringify(input) }),
  listCycles: () => request<ElectionCycle[]>("/elections/cycles"),
  listIecCycles: () => request<ElectionCycle[]>("/elections/iec/cycles"),
  getCyclePublication: (cycleId: string) =>
    request<ElectionPublication | null>("/elections/cycles/" + cycleId + "/publication"),
  createCyclePublication: (cycleId: string, input: {
    headline: string; summary: string; details: string; timetable: string;
    nominationGuidance: string; candidateInformation: string; helpContact: string;
    visibleFrom: string;
  }) => request<ElectionPublication>("/elections/cycles/" + cycleId + "/publication", {
    method: "POST", body: JSON.stringify(input),
  }),
  updateCyclePublication: (publicationId: string, input: {
    headline: string; summary: string; details: string; timetable: string;
    nominationGuidance: string; candidateInformation: string; helpContact: string;
    visibleFrom: string;
  }) => request<ElectionPublication>("/elections/publications/" + publicationId, {
    method: "PATCH", body: JSON.stringify(input),
  }),
  publishCyclePublication: (publicationId: string, input: {
    publicationApprovalReference: string; publicationApprovedAt: string;
  }) => request<ElectionPublication>("/elections/publications/" + publicationId + "/publish", {
    method: "POST", body: JSON.stringify(input),
  }),
  withdrawCyclePublication: (publicationId: string, reason: string) =>
    request<ElectionPublication>("/elections/publications/" + publicationId + "/withdraw", {
      method: "POST", body: JSON.stringify({ reason }),
    }),
  memberPublications: () => request<ElectionPublication[]>("/elections/member/publications"),
  createCycle: (input: {
    code: string; title: string; description?: string;
    nominationsOpenAt: string; nominationsCloseAt: string;
    campaignStartsAt: string; campaignEndsAt: string;
    votingStartsAt: string; votingEndsAt: string;
    organisationalApprovalReference: string; organisationalDecisionAt: string;
    universityApprovalReference: string; universityApprovalAt: string;
  }) => request<ElectionCycle>("/elections/cycles", { method: "POST", body: JSON.stringify(input) }),
  updateCycle: (cycleId: string, input: {
    code: string; title: string; description?: string;
    nominationsOpenAt: string; nominationsCloseAt: string;
    campaignStartsAt: string; campaignEndsAt: string;
    votingStartsAt: string; votingEndsAt: string;
    organisationalApprovalReference: string; organisationalDecisionAt: string;
    universityApprovalReference: string; universityApprovalAt: string;
  }) => request<ElectionCycle>(`/elections/cycles/${cycleId}`, { method: "PATCH", body: JSON.stringify(input) }),
  openNominations: (cycleId: string, input: { nominationsOpenAt: string; nominationsCloseAt: string; campaignStartsAt: string; campaignEndsAt: string; votingStartsAt: string; votingEndsAt: string; universityApprovalReference: string; universityApprovalAt: string }) =>
    request<any>(`/elections/cycles/${cycleId}/open-nominations`, { method: "POST", body: JSON.stringify(input) }),
  createCommission: (cycleId: string, input: { invitationReference: string; invitationDate: string }) =>
    request<ElectoralCommission>("/elections/cycles/" + cycleId + "/commission", { method: "POST", body: JSON.stringify(input) }),
  replaceCommissioners: (commissionId: string, memberNumbers: string[]) =>
    request<ElectoralCommission>("/elections/commissions/" + commissionId + "/commissioners", {
      method: "POST", body: JSON.stringify({ memberNumbers }),
    }),
  submitForGaApproval: (commissionId: string) =>
    request<ElectoralCommission>("/elections/commissions/" + commissionId + "/submit-for-ga-approval", { method: "POST", body: "{}" }),
  replaceUnapprovedCommissioner: (commissionId: string, commissionerId: string, memberNumber: string) =>
    request<ElectoralCommission>(
      "/elections/commissions/" + commissionId + "/commissioners/" + commissionerId + "/replace",
      { method: "POST", body: JSON.stringify({ memberNumber }) },
    ),
  listPendingGaApproval: () =>
    request<ElectoralCommission[]>("/elections/commissions/pending-ga-approval"),
  recordCommissionerDecision: (commissionId: string, commissionerId: string, input: {
    decision: "APPROVED" | "REJECTED"; resolutionReference: string; decisionDate: string; reason?: string;
  }) => request<{ commission: ElectoralCommission; commissioner: ElectoralCommissioner; approvedCount: number }>(
    "/elections/commissions/" + commissionId + "/commissioners/" + commissionerId + "/ga-decision",
    { method: "POST", body: JSON.stringify(input) },
  ),
  memberIecCommissions: () => request<Array<{
    id: string; status: string; electionCycle: { id: string; code: string; title: string; status: string };
    commissioners: Array<{ id: string; fullName: string; memberId: string | null; office: string | null; officeElectedAt: string | null; officeElectionReference: string | null }>;
  }>>("/elections/member/iec-commissions"),
  electInternalOffice: (commissionId: string, input: {
    commissionerId: string; office: "CHAIRPERSON" | "VICE_CHAIRPERSON" | "SECRETARY";
    electionDate: string; resolutionReference: string; votersPresent: number;
    votesFor: number; votesAgainst: number; abstentions: number;
  }) => request<any>(`/elections/commissions/${commissionId}/internal-leadership`, { method: "POST", body: JSON.stringify(input) }),
  getCommission: (commissionId: string) =>
    request<ElectoralCommission>(`/elections/commissions/${commissionId}`),
  memberEligibility: () => request<{ eligible: boolean; reasonCodes: string[]; policyVersion: string; evaluatedAt: string }>("/elections/member/eligibility"),
  openCycles: () => request<Array<{ id: string; code: string; title: string; status: string; nominationsOpenAt: string; nominationsCloseAt: string }>>("/elections/member/open-cycles"),
  electivePositions: () => request<Array<{ id: string; code: string; name: string }>>("/elections/member/elective-positions"),
  lookupRunningMate: (memberNumber: string) => request<{ id: string; memberNumber: string; displayName: string }>(`/elections/member/running-mate?memberNumber=${encodeURIComponent(memberNumber)}`),
  listApplications: (cycleId: string) => request<any[]>(`/elections/cycles/${cycleId}/applications`),
  reviewApplication: (applicationId: string, input: { status: "UNDER_REVIEW" | "CLARIFICATION_REQUIRED" | "APPROVED" | "REJECTED"; reason?: string }) => request<any>(`/elections/applications/${applicationId}/review`, { method: "POST", body: JSON.stringify(input) }),
  myApplications: () => request<any[]>("/elections/applications/mine"),
  submitApplication: (cycleId: string, input: { positionId: string; runningMateMemberId?: string; statement?: string }) =>
    request<any>(`/elections/cycles/${cycleId}/applications`, { method: "POST", body: JSON.stringify(input) }),
  recordTally: (cycleId: string, input: { evidenceReference: string; iecResolutionReference: string; results: Array<{ positionId: string; candidates: Array<{ applicationId: string; votes: number }>; validVotes?: number; invalidVotes?: number }> }) =>
    request<any>(`/elections/cycles/${cycleId}/tally`, { method: "POST", body: JSON.stringify(input) }),
  getTally: (cycleId: string) => request<any>(`/elections/cycles/${cycleId}/tally`),
  listPetitions: (cycleId: string) => request<any[]>(`/elections/cycles/${cycleId}/petitions`),
  declarePetitionConflict: (petitionId: string, input: { declaration: "NO_CONFLICT" | "RECUSED"; reason?: string }) =>
    request<any>(`/elections/petitions/${petitionId}/conflict-declaration`, { method: "POST", body: JSON.stringify(input) }),
  determinePetition: (petitionId: string, input: { decisionText: string; resolutionReference: string }) =>
    request<any>(`/elections/petitions/${petitionId}/determination`, { method: "POST", body: JSON.stringify(input) }),
  finalizeResults: (cycleId: string, resolutionReference: string) =>
    request<ElectionCycle>(`/elections/cycles/${cycleId}/finalize-results`, { method: "POST", body: JSON.stringify({ resolutionReference }) }),
  recordOathCompletion: (cycleId: string, evidenceReference: string) =>
    request<ElectionCycle>(`/elections/cycles/${cycleId}/oath-completion`, { method: "POST", body: JSON.stringify({ evidenceReference }) }),
  recordAssumption: (cycleId: string, evidenceReference: string) =>
    request<ElectionCycle>(`/elections/cycles/${cycleId}/assumption`, { method: "POST", body: JSON.stringify({ evidenceReference }) }),
  filePetition: (cycleId: string, input: { grounds: string; evidenceReference: string }) =>
    request<any>(`/elections/cycles/${cycleId}/petitions`, { method: "POST", body: JSON.stringify(input) }),

  memberPetitionCycles: () => request<Array<{ id: string; code: string; title: string; declaredAt: string; petitionDeadline: string }>>("/elections/member/petition-cycles"),

  closeCommission: (commissionId: string, reportReference?: string) =>
    request<any>(`/elections/commissions/${commissionId}/close`, { method: "POST", body: JSON.stringify(reportReference ? { reportReference } : {}) }),

};
