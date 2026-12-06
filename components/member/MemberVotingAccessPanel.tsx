type Eligibility = {
  eligible: boolean;
  reasonCodes: string[];
  policyVersion: string;
  evaluatedAt: string;
};

export default function MemberVotingAccessPanel({
  eligibility,
  loading,
}: {
  eligibility: Eligibility | null;
  loading: boolean;
}) {
  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <p className="text-xs font-black uppercase tracking-[0.14em] text-amber-800">Electronic voting is not active</p>
        <h2 className="mt-2 text-lg font-black text-[#0B2633]">Your election access centre</h2>
        <p className="mt-2 text-sm leading-6 text-amber-900">
          KUHRSA is preparing a central online voting experience. No ballot is open here, and this screen does not collect, transmit or store a vote.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-black/[0.07] bg-white p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#168DB8]/10 text-xl" aria-hidden="true">🌐</div>
          <p className="mt-4 text-[10px] font-black uppercase tracking-[0.13em] text-[#168DB8]">Access method 01</p>
          <h3 className="mt-1 text-base font-black text-[#0B2633]">Independent remote voting</h3>
          <p className="mt-2 text-sm leading-6 text-black/55">
            When authorised and secure, sign in from your own phone, tablet or computer and cast your secret ballot from your location.
          </p>
          <span className="mt-4 inline-flex rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">Not yet available</span>
        </article>

        <article className="rounded-2xl border border-black/[0.07] bg-white p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#CE26A4]/10 text-xl" aria-hidden="true">🤝</div>
          <p className="mt-4 text-[10px] font-black uppercase tracking-[0.13em] text-[#CE26A4]">Access method 02</p>
          <h3 className="mt-1 text-base font-black text-[#0B2633]">Remotely supervised assistance</h3>
          <p className="mt-2 text-sm leading-6 text-black/55">
            If you need help accessing the portal, an authorised IEC support process may assist remotely. You remain in control of your device and ballot choices.
          </p>
          <span className="mt-4 inline-flex rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">Not yet available</span>
        </article>
      </div>

      <section className="rounded-2xl border border-black/[0.07] bg-white p-5">
        <h3 className="text-sm font-black text-[#0B2633]">Your voter eligibility</h3>
        {loading ? (
          <p className="mt-2 text-sm text-black/50">Checking your current membership and voting eligibility…</p>
        ) : eligibility ? (
          <>
            <p className={`mt-3 inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${eligibility.eligible ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>
              {eligibility.eligible ? "Eligible under the current policy" : "Eligibility not confirmed"}
            </p>
            {eligibility.reasonCodes.length > 0 && (
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-black/55">
                {eligibility.reasonCodes.map((reason) => <li key={reason}>{reason.replaceAll("_", " ").toLowerCase()}</li>)}
              </ul>
            )}
          </>
        ) : (
          <p className="mt-2 text-sm text-black/50">Eligibility information is unavailable. Please check again later.</p>
        )}
        <p className="mt-4 text-xs leading-5 text-black/40">
          An eligibility result does not mean an election is open or that a vote has been cast. The official frozen voter register and election-specific controls remain authoritative.
        </p>
      </section>

      <div className="rounded-2xl bg-[#F8FBFC] p-4 text-xs leading-5 text-black/55">
        Ballot secrecy rule: IEC officials and platform administrators must never see how an individual member voted. Remote assistance must not expose or influence ballot selections.
      </div>
    </section>
  );
}
