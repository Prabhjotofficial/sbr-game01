import React, { useMemo, useState } from "react";

/**
 * ACCA SBR — Theory Game (Tutor Mode, No Testing)
 * Goal: standalone, in-depth, interactive teaching of all SBR-relevant IAS/IFRS standards.
 * Design: Minimalist UI, link-bridges, narrated walk-throughs, comparison views, glossary.
 * Tech: React + Tailwind (assumed). No network.
 */

// ---------------------------- Data Model ----------------------------

type SectionId =
  | "assets"
  | "revenue"
  | "leases"
  | "fis_eps"
  | "groups"
  | "presentation"
  | "cross";

type Playbook = {
  code: string; // e.g., IAS 16
  title: string;
  purpose: string;
  scope?: string;
  recognition?: string[];
  measurement?: string[];
  presentation?: string[];
  disclosure?: string[];
  linkBridges?: string[]; // formatted "A → B (why)"
  judgment?: string[];
  pitfalls?: string[];
  miniWalk?: string[]; // narrated application steps
};

type Section = {
  id: SectionId;
  name: string;
  overview: string[];
  standards: Playbook[];
};

// Utility to compact lines
const L = (...a: string[]) => a.filter(Boolean);

// ---------------------------- Knowledge Base ----------------------------

const KB: Section[] = [
  {
    id: "assets",
    name: "Assets",
    overview: L(
      "Backbone of recognition → measurement → impairment → disposal.",
      "High-frequency link hub: IAS 16/36/23/20/40/38/2, IFRS 5, IFRS 13, IFRS 16 (RoU)."
    ),
    standards: [
      {
        code: "IAS 16",
        title: "Property, Plant & Equipment",
        purpose: "Account for tangible non-current assets used in production/supply/admin.",
        recognition: L(
          "Probable future economic benefits",
          "Cost reliably measurable"
        ),
        measurement: L(
          "Initial: purchase price − discounts + directly attributable costs (delivery, site prep, install, testing net of proceeds)",
          "Exclude: training, general admin",
          "Subsequent: cost model or revaluation (IFRS 13 inputs)"
        ),
        presentation: L("Depreciate component-wise; capital vs revenue expenditure clarity"),
        linkBridges: L(
          "IAS 16 → IAS 23 (capitalize borrowing costs until ready-for-use)",
          "IAS 16 → IAS 20 (grants affect initial measurement/presentation)",
          "IAS 16 → IAS 36 (impairment triggers)",
          "IAS 16 → IFRS 5 (HFS classification & stop depreciation)",
          "IAS 16 → IFRS 13 (revaluation FV hierarchy)"
        ),
        judgment: L("Ready-for-use date", "Unit-of-account & componentization", "Useful life & residual value"),
        pitfalls: L("Capitalising training", "Continuing to capitalise interest post-ready", "HFS without meeting criteria"),
        miniWalk: L(
          "Build cost → choose model (cost/reval)",
          "Pre-use interest under IAS 23",
          "Monitor for impairment triggers (IAS 36)",
          "Commit to sale? move to IFRS 5"
        )
      },
      {
        code: "IAS 36",
        title: "Impairment of Assets",
        purpose: "Prevent carrying amounts above recoverable amount.",
        measurement: L(
          "Recoverable amount = max(VIU, FVLCD)",
          "CGU level if asset cash inflows not largely independent",
          "Allocate loss: first to goodwill, then pro‑rata to assets"
        ),
        presentation: L("Loss to P/L unless relates to a revalued asset → OCI to the extent of revaluation surplus"),
        linkBridges: L("From IAS 16/38/40/IFRS 16 on trigger", "To IFRS 5 when HFS"),
        judgment: L("Cash flow forecasts & discount rate", "CGU composition", "Indicators of reversal"),
        pitfalls: L("Using VIU with pre-tax/after-tax inconsistency", "Not testing goodwill annually", "Allocating beyond asset recoverable units"),
        miniWalk: L(
          "Identify indicator → define CGU → estimate VIU & FVLCD",
          "Compare with CA → book impairment → disclose key assumptions"
        )
      },
      {
        code: "IFRS 5",
        title: "Non-current Assets Held for Sale & Discontinued Ops",
        purpose: "Separate measurement/presentation for assets/disposals planned within 12 months.",
        recognition: L("Available for immediate sale", "Sale highly probable within 12 months"),
        measurement: L("Lower of CA and FVLCD; stop depreciation; impairment losses to P/L"),
        presentation: L("Separate HFS assets/liabs; discontinued ops single-line P/L with note split"),
        linkBridges: L("From IAS 16/36 triggers → HFS", "IFRS 5 measurement overrides IAS 36 VIU"),
        judgment: L("Probability assessment of sale", "Determining a disposal group"),
        pitfalls: L("Classifying too early", "Continuing depreciation after HFS"),
      },
      {
        code: "IAS 23",
        title: "Borrowing Costs",
        purpose: "Capitalise interest directly attributable to qualifying assets until ready-for-use/sale.",
        measurement: L("Specific borrowings: actual interest less temporary investment income", "General pool: weighted average capitalization rate"),
        linkBridges: L("To IAS 16/38/40/IFRS 15 construction", "Stop on IFRS 5 HFS classification or ready-for-use"),
        pitfalls: L("Capitalising after ready date", "Ignoring suspension during prolonged inactivity"),
      },
      {
        code: "IAS 20",
        title: "Government Grants",
        purpose: "Account for grants/subsidies fairly and consistently.",
        measurement: L("Recognise when reasonable assurance: conditions met + receipt occurs"),
        presentation: L("Deferred income to P/L over asset life or deduct from asset cost consistently"),
        linkBridges: L("Impacts IAS 16 initial measurement & depreciation base", "Below-market loans → benefit under IAS 20"),
        pitfalls: L("Recognising on intent rather than assurance", "Switching presentation methods"),
      },
      {
        code: "IAS 38",
        title: "Intangible Assets",
        purpose: "Non-monetary, identifiable, without physical substance.",
        recognition: L("Identifiability: separable or contractual-legal", "Control + future economic benefits"),
        measurement: L("Research expensed; development capitalised if criteria met", "Amortisation unless indefinite life"),
        linkBridges: L("Impairment under IAS 36", "Revaluation only if active market (rare)"),
        pitfalls: L("Capitalising research", "Ignoring unit-of-account for cash flows"),
      },
      {
        code: "IAS 40",
        title: "Investment Property",
        purpose: "Property held to earn rentals/capital appreciation.",
        measurement: L("Choose fair value model (P/L) or cost model with FV disclosure"),
        linkBridges: L("Boundary with IAS 16 owner-occupied and IFRS 16 RoU assets", "Transfers only with change in use"),
        pitfalls: L("Misclassification to boost metrics", "Switching models without change in policy")
      },
      {
        code: "IAS 2",
        title: "Inventories",
        purpose: "Assets held for sale, in production, or consumables.",
        measurement: L("Lower of cost and NRV", "Cost formulas: FIFO/weighted average (no LIFO)"),
        linkBridges: L("Write-downs reverse if NRV recovers", "Manufacturing overhead allocation (IAS 2) vs borrowing (IAS 23)"),
      },
      {
        code: "IFRS 13",
        title: "Fair Value Measurement",
        purpose: "Single framework for FV across IFRS.",
        measurement: L("Exit price in orderly transaction", "Hierarchy Level 1/2/3", "Valuation techniques: market, income, cost"),
        linkBridges: L("Feeds revaluation (IAS 16/38), FV model (IAS 40), business combinations (IFRS 3)"),
      },
    ],
  },

  // Revenue
  {
    id: "revenue",
    name: "Revenue",
    overview: L(
      "IFRS 15 5-step model. Links to IFRS 9 (financing), IAS 37 (onerous), IFRS 13 (stand‑alone prices)."
    ),
    standards: [
      {
        code: "IFRS 15",
        title: "Revenue from Contracts with Customers",
        purpose: "Recognise revenue to depict transfer of promised goods/services in amount expected.",
        measurement: L(
          "Step 1: Identify contract (approval, rights, payment terms, commercial substance, collectability)",
          "Step 2: Identify performance obligations (distinct goods/services)",
          "Step 3: Determine transaction price (variable consideration & constraint; significant financing component)",
          "Step 4: Allocate to POs (stand-alone selling prices; discounts/variable consideration allocation)",
          "Step 5: Recognise revenue when/as control transfers (over time vs point in time)"
        ),
        disclosure: L("Disaggregation, contract balances, performance obligations, significant judgments"),
        linkBridges: L(
          "IFRS 15 → IFRS 9 (contract assets/financing component)",
          "IFRS 15 → IAS 37 (onerous contracts)",
          "IFRS 15 → IFRS 13 (pricing/stand-alone values)"
        ),
        judgment: L(
          "Distinct vs integrated service",
          "Variable consideration method (expected vs most-likely)",
          "Over-time criteria (simultaneous receipt/asset control/no alternative use + enforceable right to payment)"
        ),
        pitfalls: L("Recognising bonuses without constraint", "Ignoring financing component", "Bundling POs incorrectly"),
        miniWalk: L(
          "Parse contract → mark POs → compute transaction price including bonuses/penalties",
          "Constrain variable consideration → allocate → decide timing (over/point)"
        )
      },
    ],
  },

  // Leases & Financial Instruments / EPS
  {
    id: "leases",
    name: "Leases",
    overview: L("IFRS 16: identify lease, recognise RoU and liability; interlocks with IAS 21/36/IFRS 13."),
    standards: [
      {
        code: "IFRS 16",
        title: "Leases (Lessee focus)",
        purpose: "Bring most leases on-balance sheet via RoU asset & lease liability.",
        recognition: L("Identified asset + right to control use + for a period in exchange for consideration"),
        measurement: L("Lease liability PV of fixed/variable index-linked + RoU = liability + initial direct costs + restoration"),
        presentation: L("Interest and depreciation split; short-term/low-value exemption"),
        linkBridges: L(
          "IFRS 16 → IAS 21 (FX on lease liability)",
          "IFRS 16 → IAS 36 (impair RoU)",
          "IFRS 16 → IFRS 13 (incremental borrowing rate proxies)",
          "IFRS 16 ↔ IAS 40 (if IP is leased out by lessor)"
        ),
        pitfalls: L("Calling an identified-asset arrangement a service", "Ignoring CPI/indices remeasurement"),
        miniWalk: L("Assess substitution right → measure initial liability → recognise RoU → manage remeasure events")
      },
    ],
  },
  {
    id: "fis_eps",
    name: "Financial Instruments & EPS",
    overview: L("IAS 32/IFRS 9/IFRS 7 for classification/measurement/disclosure, IAS 33 for EPS, IFRS 2 for share-based payments."),
    standards: [
      {
        code: "IAS 32",
        title: "Financial Instruments: Presentation",
        purpose: "Classify into liabilities vs equity based on contractual obligation to deliver cash/another financial asset.",
        measurement: L("Split accounting for compound instruments (liability + equity)", "Treasury shares in equity, not asset"),
        linkBridges: L("IAS 32 ↔ IFRS 9 (measurement)", "IAS 32 ↔ IAS 33 (EPS dilution)", "IFRS 7 disclosures"),
        pitfalls: L("Treating contingent settlement as equity when liability exists", "Misclassifying written puts/calls on own shares")
      },
      {
        code: "IFRS 9",
        title: "Financial Instruments",
        purpose: "Classification/measurement based on business model & SPPI; impairment (ECL); hedge accounting.",
        measurement: L("Amortised cost / FVOCI / FVTPL", "ECL: 12‑month vs lifetime", "Modifications & derecognition tests"),
        linkBridges: L("Revenue contracts financing (IFRS 15)", "FX retranslation (IAS 21)", "Risk disclosure (IFRS 7)"),
        pitfalls: L("Forgetting ECL on receivables/contract assets", "Wrong business model or SPPI conclusions")
      },
      {
        code: "IFRS 7",
        title: "Financial Instruments: Disclosures",
        purpose: "Nature/extent of risks: credit, liquidity, market.",
        disclosure: L("Maturity analyses, sensitivity, ECL assumptions, collateral"),
      },
      {
        code: "IFRS 2",
        title: "Share-based Payment",
        purpose: "Measure equity-settled awards at grant-date FV; expense over vesting based on service/performance conditions.",
        linkBridges: L("Impacts EPS (IAS 33) via dilutive potential shares"),
        pitfalls: L("Treating market conditions like service conditions", "Modifications not remeasured when required")
      },
      {
        code: "IAS 33",
        title: "Earnings per Share",
        purpose: "Compute basic and diluted EPS with proper treatment of potential ordinary shares.",
        measurement: L("If-converted method; treasury stock method; contingently issuable shares"),
        linkBridges: L("IAS 33 ↔ IAS 32/IFRS 2/IFRS 9 for instrument terms"),
        pitfalls: L("Ignoring anti-dilution rules", "Mismatched dates for weighted averages")
      }
    ],
  },

  // Groups
  {
    id: "groups",
    name: "Groups & Combinations",
    overview: L("IFRS 10 control, IFRS 3 business combinations, IAS 28 equity method, IFRS 11 joint arrangements, IFRS 12 disclosures."),
    standards: [
      {
        code: "IFRS 10",
        title: "Consolidated Financial Statements",
        purpose: "Consolidate entities you control (power, returns, linkage).",
        measurement: L("From acquisition date, full consolidation; deconsolidate when control lost"),
        linkBridges: L("IFRS 10 ↔ IFRS 3 on acquisition", "Structured entities & IFRS 12 disclosures"),
      },
      {
        code: "IFRS 3",
        title: "Business Combinations",
        purpose: "Acquisition method: identify acquirer, recognise identifiable assets/liabs at FV, recognise goodwill or bargain gain.",
        measurement: L("PHE remeasure to FV with gain/loss in P/L", "Goodwill = Consideration + NCI + FV PHE − FV net assets"),
        linkBridges: L("IFRS 3 → IAS 12 (DT on FV uplifts)", "IFRS 3 → IAS 36 (goodwill impairment)"),
        pitfalls: L("Treating asset deals as business combos or vice versa", "Missing separately identifiable intangibles")
      },
      {
        code: "IAS 28",
        title: "Investments in Associates & Joint Ventures",
        purpose: "Equity method for significant influence/joint ventures.",
        measurement: L("Start at cost; adjust for share of profit/OCI; test for impairment"),
        linkBridges: L("Boundary with IFRS 10 control; IFRS 11 joint control type"),
      },
      {
        code: "IFRS 11",
        title: "Joint Arrangements",
        purpose: "Classify as joint operation (rights to assets/liabs) or joint venture (rights to net assets).",
        measurement: L("Joint operation: line-by-line recognition; JV: equity method"),
      },
      {
        code: "IFRS 12",
        title: "Disclosure of Interests in Other Entities",
        purpose: "Comprehensive disclosures for subsidiaries, associates, JVs, unconsolidated structured entities.",
      },
    ],
  },

  // Presentation & Cross-cutting
  {
    id: "presentation",
    name: "Presentation & Disclosures",
    overview: L("IAS 1 statements, IAS 7 cash flows, IFRS 8 segments, IAS 24 related parties, IFRS 18 (awareness)."),
    standards: [
      {
        code: "IAS 1",
        title: "Presentation of Financial Statements",
        purpose: "Basis for presentation, classification, and disclosure.",
        measurement: L("Materiality and aggregation; classification current/non-current; OCI vs P/L"),
        linkBridges: L("Connects to all standards — presentation is where measurement lands"),
      },
      {
        code: "IAS 7",
        title: "Statement of Cash Flows",
        purpose: "Operating, investing, financing cash flows; non-cash disclosures.",
        pitfalls: L("Misclassifying interest/dividends", "Ignoring non‑cash changes in financing liabilities (reconciliation)")
      },
      {
        code: "IFRS 8",
        title: "Operating Segments",
        purpose: "Disclose segments based on CODM view.",
        pitfalls: L("Over‑aggregation", "KPIs inconsistent with internal reports")
      },
      {
        code: "IAS 24",
        title: "Related Party Disclosures",
        purpose: "Relationships, transactions, outstanding balances, commitments.",
      },
      {
        code: "IFRS 18 (awareness)",
        title: "Presentation and Disclosure in Financial Statements",
        purpose: "New structure replacing parts of IAS 1 (effective 2027): operating/financing/investing categories in P/L, MPMs disclosures.",
      },
    ],
  },
  {
    id: "cross",
    name: "Cross-cutting Standards",
    overview: L("IAS 12 income taxes, IAS 21 foreign currency, IAS 19 employee benefits; link effects across clusters."),
    standards: [
      {
        code: "IAS 12",
        title: "Income Taxes",
        purpose: "Current and deferred tax; temporary differences approach.",
        measurement: L("DT on FV uplifts (IFRS 3)", "DT on revaluations (IAS 16/38)", "DT on ECL (IFRS 9)"),
        pitfalls: L("Ignoring initial recognition exemptions", "Not tracking tax base for new policies"),
      },
      {
        code: "IAS 21",
        title: "Foreign Currency",
        purpose: "Functional currency; translation; FX recognition.",
        measurement: L("Monetary items at closing rate; non‑monetary at historical/FV date rate"),
        linkBridges: L("IFRS 16 lease liabilities retranslation; IFRS 9 FIs; group translation (OCI)")
      },
      {
        code: "IAS 19",
        title: "Employee Benefits",
        purpose: "Short‑term, post‑employment (DB/DC), other long‑term, termination.",
        measurement: L("DB obligations present value − plan assets; actuarial remeasurements in OCI"),
      },
    ],
  },
];

// Quick crosswalk matrix to visualize key links
const LINKS: Array<{ from: string; to: string; why: string }> = [
  { from: "IAS 16", to: "IAS 23", why: "Capitalize borrowing pre‑ready" },
  { from: "IAS 16", to: "IAS 36", why: "Impairment triggers" },
  { from: "IAS 16", to: "IFRS 5", why: "Held for sale classification" },
  { from: "IAS 16", to: "IFRS 13", why: "Revaluation fair value" },
  { from: "IFRS 15", to: "IFRS 9", why: "Financing/contract asset" },
  { from: "IFRS 15", to: "IAS 37", why: "Onerous contract" },
  { from: "IFRS 3", to: "IAS 12", why: "DT on FV uplift" },
  { from: "IFRS 3", to: "IAS 36", why: "Goodwill impairment" },
  { from: "IFRS 16", to: "IAS 21", why: "FX on lease liab" },
  { from: "IFRS 16", to: "IAS 36", why: "RoU impairment" },
  { from: "IAS 32", to: "IAS 33", why: "EPS dilution" },
  { from: "IFRS 9", to: "IAS 12", why: "DT on ECL" },
];

// ---------------------------- UI Components ----------------------------

const Pill: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="px-2 py-0.5 rounded-full border border-neutral-300 text-xs mr-1 mb-1 inline-block">
    {children}
  </span>
);

const Card: React.FC<{ title?: string; children: React.ReactNode }>= ({ title, children }) => (
  <div className="rounded-2xl border border-neutral-200 shadow-sm p-5 bg-white">
    {title && <h3 className="font-semibold text-neutral-800 mb-3">{title}</h3>}
    {children}
  </div>
);

const Tabs: React.FC<{ tabs: string[]; value: string; onChange: (v: string) => void }> = ({ tabs, value, onChange }) => (
  <div className="flex gap-2 flex-wrap">
    {tabs.map(t => (
      <button key={t} onClick={() => onChange(t)} className={`px-3 py-1.5 rounded-xl border text-sm ${value===t? 'bg-black text-white border-black':'border-neutral-300 bg-white hover:bg-neutral-50'}`}>{t}</button>
    ))}
  </div>
);

const SectionNav: React.FC<{ sections: Section[]; active: SectionId; onPick: (id: SectionId) => void }> = ({ sections, active, onPick }) => (
  <div className="flex flex-wrap gap-2">
    {sections.map(s => (
      <button key={s.id} onClick={()=>onPick(s.id)} className={`px-3 py-1.5 rounded-xl border text-sm ${active===s.id? 'bg-black text-white border-black':'border-neutral-300 bg-white hover:bg-neutral-50'}`}>{s.name}</button>
    ))}
  </div>
);

const SearchBox: React.FC<{ onChange: (q: string)=>void }> = ({ onChange }) => (
  <input className="w-full md:w-80 border border-neutral-300 rounded-xl px-3 py-2 text-sm" placeholder="Search standards, topics, links…" onChange={(e)=>onChange(e.target.value)} />
);

// Show a playbook with tabs (Purpose, Recognition/Measurement, Presentation/Disclosure, Links, Judgment, Pitfalls, Walkthrough)
const PlaybookView: React.FC<{ pb: Playbook }> = ({ pb }) => {
  const [tab, setTab] = useState("Overview");
  const has = (arr?: any[]) => arr && arr.length>0;
  return (
    <Card title={`${pb.code} — ${pb.title}`}>
      <Tabs tabs={["Overview","Recognition & Measurement","Presentation & Disclosure","Link Bridges","Judgment & Pitfalls","Narrated Walk‑through"]} value={tab} onChange={setTab} />
      <div className="mt-4 text-sm space-y-3">
        {tab==="Overview" && (
          <>
            <p><b>Purpose:</b> {pb.purpose}</p>
            {pb.scope && <p><b>Scope:</b> {pb.scope}</p>}
          </>
        )}
        {tab==="Recognition & Measurement" && (
          <>
            {has(pb.recognition) && (<>
              <div className="font-semibold">Recognition</div>
              <ul className="list-disc ml-5">{pb.recognition!.map((x,i)=><li key={i}>{x}</li>)}</ul>
            </>)}
            {has(pb.measurement) && (<>
              <div className="font-semibold mt-2">Measurement</div>
              <ul className="list-disc ml-5">{pb.measurement!.map((x,i)=><li key={i}>{x}</li>)}</ul>
            </>)}
          </>
        )}
        {tab==="Presentation & Disclosure" && (
          <>
            {has(pb.presentation) && (<>
              <div className="font-semibold">Presentation</div>
              <ul className="list-disc ml-5">{pb.presentation!.map((x,i)=><li key={i}>{x}</li>)}</ul>
            </>)}
            {has(pb.disclosure) && (<>
              <div className="font-semibold mt-2">Disclosure</div>
              <ul className="list-disc ml-5">{pb.disclosure!.map((x,i)=><li key={i}>{x}</li>)}</ul>
            </>)}
          </>
        )}
        {tab==="Link Bridges" && (
          <div className="space-y-2">
            {pb.linkBridges?.map((l,i)=> <div key={i} className="flex items-center text-xs"><div className="w-6 h-px bg-neutral-400 mr-2"/>→<span>{l}</span><div className="w-6 h-px bg-neutral-400 ml-2"/></div>)}
          </div>
        )}
        {tab==="Judgment & Pitfalls" && (
          <div className="grid md:grid-cols-2 gap-3">
            {has(pb.judgment) && (
              <Card title="Professional Judgment">
                <ul className="list-disc ml-5">{pb.judgment!.map((x,i)=><li key={i}>{x}</li>)}</ul>
              </Card>
            )}
            {has(pb.pitfalls) && (
              <Card title="Common Pitfalls">
                <ul className="list-disc ml-5">{pb.pitfalls!.map((x,i)=><li key={i}>{x}</li>)}</ul>
              </Card>
            )}
          </div>
        )}
        {tab==="Narrated Walk‑through" && has(pb.miniWalk) && (
          <ol className="list-decimal ml-5">{pb.miniWalk!.map((x,i)=><li key={i}>{x}</li>)}</ol>
        )}
      </div>
    </Card>
  );
};

const LinkMatrix: React.FC = () => {
  const [q, setQ] = useState("");
  const rows = LINKS.filter(l => [l.from,l.to,l.why].join(" ").toLowerCase().includes(q.toLowerCase()));
  return (
    <Card title="Link‑Bridge Explorer">
      <div className="mb-3"><SearchBox onChange={setQ} /></div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="py-2 pr-4">From</th>
              <th className="py-2 pr-4">→ To</th>
              <th className="py-2">Why it fires</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i)=> (
              <tr key={i} className="border-b last:border-b-0">
                <td className="py-2 pr-4"><Pill>{r.from}</Pill></td>
                <td className="py-2 pr-4"><Pill>{r.to}</Pill></td>
                <td className="py-2">{r.why}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

const Compare: React.FC<{ items: Playbook[] }> = ({ items }) => (
  <Card title="Quick Compare">
    <div className="grid md:grid-cols-3 gap-3">
      {items.map((pb,i)=> (
        <div key={i} className="p-3 border rounded-xl bg-neutral-50">
          <div className="font-semibold mb-1">{pb.code}</div>
          <div className="text-sm mb-2">{pb.title}</div>
          <div className="text-xs text-neutral-700 mb-1"><b>Purpose:</b> {pb.purpose}</div>
          {pb.linkBridges && (
            <div className="text-xs text-neutral-700"><b>Links:</b> {pb.linkBridges.slice(0,2).join(" · ")}</div>
          )}
        </div>
      ))}
    </div>
  </Card>
);

const NarratedScenario: React.FC<{ title: string; steps: string[]; links?: string[] }> = ({ title, steps, links }) => (
  <Card title={`Narrated Scenario — ${title}`}>
    <ol className="list-decimal ml-5 text-sm space-y-1">
      {steps.map((s,i)=>(<li key={i}>{s}</li>))}
    </ol>
    {links && (
      <div className="mt-3 text-xs text-neutral-600">
        Link-bridges highlighted: {links.join(" · ")}
      </div>
    )}
  </Card>
);

// ---------------------------- App ----------------------------

export default function App() {
  const [active, setActive] = useState<SectionId>("assets");
  const [search, setSearch] = useState("");

  const sections = KB;
  const current = sections.find(s=>s.id===active)!;

  // Flat list of all playbooks for search
  const allPB = useMemo(()=> sections.flatMap(s=>s.standards.map(pb=>({...pb, section:s.name}))), [sections]);
  const filteredPB = useMemo(()=> allPB.filter(pb => [pb.code, pb.title, pb.purpose, pb.section, (pb.linkBridges||[]).join(" ")].join(" ").toLowerCase().includes(search.toLowerCase())), [allPB, search]);

  // For compare widget presets
  const cmpAssets = ["IAS 16","IAS 40","IFRS 16"].map(c=> allPB.find(pb=>pb.code===c)!).filter(Boolean) as Playbook[];
  const cmpRevenueLeases = ["IFRS 15","IFRS 16","IAS 37"].map(c=> allPB.find(pb=>pb.code===c)!).filter(Boolean) as Playbook[];

  return (
    <div className="min-h-screen bg-neutral-100 text-neutral-900">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <header className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold">ACCA SBR — Theory Game (Tutor Mode)</h1>
          <p className="text-sm text-neutral-600 mt-1">No primary testing. Pure instruction via interactive playbooks, link-bridges, narrated scenarios, and comparisons.</p>
        </header>

        <div className="flex flex-wrap items-center gap-3 mb-4">
          <SectionNav sections={sections} active={active} onPick={setActive} />
          <div className="ml-auto"><SearchBox onChange={setSearch} /></div>
        </div>

        {/* Overview */}
        <Card title={`${current.name} — Overview`}>
          <ul className="list-disc ml-5 text-sm space-y-1">
            {current.overview.map((o,i)=>(<li key={i}>{o}</li>))}
          </ul>
        </Card>

        <div className="my-4 grid md:grid-cols-3 gap-4">
          {/* Left: Link Matrix */}
          <div className="md:col-span-2 space-y-4">
            <LinkMatrix />

            {/* Narrated scenarios tailored by section */}
            {active==="assets" && (
              <NarratedScenario
                title="Asset Journey from Purchase to Disposal"
                steps={L(
                  "Recognise PPE at cost including directly attributable costs (IAS 16)",
                  "Capitalise interest until ready-for-use if qualifying (IAS 23)",
                  "Recognise grant using consistent method (IAS 20) and reflect in depreciation base",
                  "Monitor for indicators; if present, estimate RA via VIU and FVLCD (IAS 36)",
                  "If committed to sale with criteria met, reclassify HFS at lower of CA/FVLCD and stop depreciation (IFRS 5)"
                )}
                links={L("IAS 16 → IAS 23","IAS 16 → IAS 20","IAS 16 → IAS 36","IAS 36 → IFRS 5")}
              />
            )}
            {active==="revenue" && (
              <NarratedScenario
                title="5‑Step Revenue Walk"
                steps={L(
                  "Identify contract and ensure collectability (IFRS 15)",
                  "Split performance obligations (distinct vs integrated)",
                  "Compute transaction price incl. variable consideration with constraint",
                  "Allocate by stand‑alone selling prices (IFRS 13 as needed)",
                  "Recognise revenue over/point based on control transfer; account for financing (IFRS 9) and onerous (IAS 37)"
                )}
                links={L("IFRS 15 → IFRS 9","IFRS 15 → IAS 37","IFRS 15 → IFRS 13")}
              />
            )}
            {active==="groups" && (
              <NarratedScenario
                title="From Influence to Control"
                steps={L(
                  "Assess control: power, returns, linkage (IFRS 10)",
                  "On business combination date, recognise identifiable assets/liabs at FV (IFRS 3)",
                  "Remeasure previously held interest to FV with gain/loss in P/L (IFRS 3)",
                  "Recognise goodwill; set up DT on FV uplifts (IAS 12)",
                  "Test goodwill annually for impairment (IAS 36) and disclose interests (IFRS 12)"
                )}
                links={L("IFRS 10 → IFRS 3","IFRS 3 → IAS 12","IFRS 3 → IAS 36","IFRS 12 disclosures")}
              />
            )}
            {active==="fis_eps" && (
              <NarratedScenario
                title="Instrument to EPS Pipeline"
                steps={L(
                  "Classify instruments: liability vs equity vs compound (IAS 32)",
                  "Measure under IFRS 9 categories; set ECL where applicable",
                  "Recognise share‑based payments at grant‑date FV over vesting (IFRS 2)",
                  "Compute basic and diluted EPS (IAS 33) with instrument terms"
                )}
                links={L("IAS 32 ↔ IFRS 9","IFRS 2 → IAS 33")}
              />
            )}
            {active==="presentation" && (
              <NarratedScenario
                title="From Measurement to Presentation"
                steps={L(
                  "Map measurement outcomes into P/L, OCI, equity (IAS 1)",
                  "Classify cash flows and reconcile liabilities (IAS 7)",
                  "Report segments per CODM view (IFRS 8) with consistent KPIs",
                  "Disclose related parties (IAS 24) and major judgments",
                  "Preview IFRS 18 structure for future exams (awareness)"
                )}
              />
            )}
            {active==="cross" && (
              <NarratedScenario
                title="Cross‑Cutting Effects"
                steps={L(
                  "Create DT for temporary differences from FV uplifts/revaluations/ECL (IAS 12)",
                  "Translate monetary items at closing rate; manage FX in leases and FIs (IAS 21)",
                  "Recognise DB actuarial remeasurements in OCI (IAS 19)"
                )}
              />
            )}
          </div>

          {/* Right: Playbooks */}
          <div className="space-y-4">
            {current.standards.map((pb, i)=>(<PlaybookView key={pb.code+String(i)} pb={pb} />))}
            {/* Targeted comparisons */}
            {active==="assets" && <Compare items={cmpAssets} />}
            {active==="revenue" && <Compare items={cmpRevenueLeases} />}
          </div>
        </div>

        {/* Global search results */}
        <Card title="Global Quick‑Find">
          <div className="text-xs text-neutral-600 mb-2">Showing items matching your search across all sections.</div>
          <div className="grid md:grid-cols-2 gap-3">
            {filteredPB.slice(0,6).map((pb,i)=>(
              <div key={i} className="p-3 rounded-xl border bg-neutral-50">
                <div className="text-sm font-semibold">{pb.code} — {pb.title}</div>
                <div className="text-xs text-neutral-700">{pb.purpose}</div>
                {pb.linkBridges && <div className="mt-1 text-xs">Links: {pb.linkBridges.slice(0,2).join(" · ")}</div>}
              </div>
            ))}
          </div>
        </Card>

        <footer className="text-xs text-neutral-500 text-center mt-8">
          Built for ACCA SBR theoretical mastery. No primary testing. Use this to internalise link-bridges, flows, and examiner logic before timed writing practice.
        </footer>
      </div>
    </div>
  );
}
