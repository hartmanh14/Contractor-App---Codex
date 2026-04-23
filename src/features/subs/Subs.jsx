import { useState } from "react";
import { useApp } from "@/store/AppContext";
import { TRADES, TRADE_VETTING_TIPS, HIRING_RED_FLAGS, HIRING_CONTRACT_MUSTS, REFERENCE_QUESTIONS } from "@/lib/constants";
import { StatusBadge, Stars, Pill, Modal } from "@/components/ui";
import { card, btnPrimary, btnSm } from "@/styles/theme";
import { calculateSubScore } from "@/lib/subScoring";
import SubForm from "./SubForm";

const VETTING_TABS = ["Pre-Hire Checklist", "Contract Must-Haves", "Reference Questions", "Red Flags"];

function VettingGuide({ sub, onClose }) {
  const [activeTab, setActiveTab] = useState(0);
  const tradeTips = TRADE_VETTING_TIPS[sub?.trade] || [];

  const tabContent = [
    {
      items: [
        "Verify the license number at your state's contractor licensing board website",
        "Request a Certificate of Insurance (COI) directly from their carrier, not a copy",
        "Confirm general liability coverage is at least $1,000,000",
        "Confirm they carry workers' compensation for all employees on your job",
        "Get at least 2-3 competing quotes before deciding",
        "Check Google, BBB, and Houzz reviews using the company's legal business name",
        "Call 2-3 references from jobs completed in the last 2 years",
        "Confirm they pull all required permits in their name",
        "Review the contract thoroughly and use the Contract Review tool",
        ...tradeTips.map((tip) => tip),
      ],
      color: "#3b82f6",
    },
    { items: HIRING_CONTRACT_MUSTS, color: "#22c55e" },
    { items: REFERENCE_QUESTIONS, color: "#a855f7" },
    { items: HIRING_RED_FLAGS, color: "#ef4444" },
  ];

  return (
    <div style={{ position: "fixed", inset: 0, background: "#00000099", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 18, width: "100%", maxWidth: 600, maxHeight: "90vh", overflowY: "auto", padding: 28 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 900, color: "#f8fafc" }}>Hiring Guide</div>
            {sub && <div style={{ fontSize: 13, color: "#64748b", marginTop: 2 }}>{sub.name} · {sub.trade}</div>}
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#64748b", fontSize: 22, cursor: "pointer" }}>×</button>
        </div>

        <div style={{ display: "flex", gap: 6, marginBottom: 20, flexWrap: "wrap" }}>
          {VETTING_TABS.map((tab, index) => (
            <button
              key={tab}
              onClick={() => setActiveTab(index)}
              style={{
                padding: "6px 12px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                border: "none",
                background: activeTab === index ? `${tabContent[index].color}22` : "#1e293b",
                color: activeTab === index ? tabContent[index].color : "#64748b",
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        <div>
          {tabContent[activeTab].items.map((item, index) => (
            <div
              key={index}
              style={{
                display: "flex",
                gap: 12,
                padding: "10px 0",
                borderBottom: index < tabContent[activeTab].items.length - 1 ? "1px solid #1e293b" : "none",
              }}
            >
              <span style={{ color: tabContent[activeTab].color, flexShrink: 0, fontWeight: 700, marginTop: 1 }}>
                {activeTab === 3 ? "×" : activeTab === 2 ? `${index + 1}.` : "✓"}
              </span>
              <span style={{ fontSize: 13, color: "#e2e8f0", lineHeight: 1.6 }}>{item}</span>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 20, padding: "12px 14px", background: "#3b82f611", border: "1px solid #3b82f633", borderRadius: 8, fontSize: 13, color: "#93c5fd" }}>
          Use the <strong>Contracts</strong> tab to run an AI review of any quote or contract before signing.
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
          <button onClick={onClose} style={btnPrimary}>Got it</button>
        </div>
      </div>
    </div>
  );
}

export default function Subs() {
  const { subs, setSubs, goToHire } = useApp();
  const [form, setForm] = useState(null);
  const [vettingTarget, setVettingTarget] = useState(null);

  function saveForm() {
    setSubs((prev) =>
      prev.find((sub) => sub.id === form.id)
        ? prev.map((sub) => (sub.id === form.id ? form : sub))
        : [...prev, form]
    );
    setForm(null);
  }

  const newSubTemplate = {
    id: Date.now(),
    name: "",
    trade: TRADES[0],
    phone: "",
    email: "",
    licensed: false,
    insured: false,
    rating: 3,
    status: "potential",
    notes: "",
    licenseNum: "",
    insuranceExpiry: "",
    yearsExp: "",
    referencesChecked: false,
    googleRating: null,
    googleReviews: 0,
    bbbRating: null,
    bbbAccredited: false,
    responsiveness: 0,
    quoteClarity: 0,
    quoteRequested: false,
    quoteReceived: false,
    quoteSentDate: "",
    quoteReceivedDate: "",
  };

  const sortedSubs = [...subs].sort(
    (a, b) => calculateSubScore(b).total - calculateSubScore(a).total
  );

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ fontSize: 12, color: "#64748b" }}>{subs.length} subcontractors</div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => goToHire("find")} style={{ ...btnSm, color: "#3b82f6" }}>Find Subs</button>
          <button onClick={() => setForm(newSubTemplate)} style={btnPrimary}>+ Add Manually</button>
        </div>
      </div>

      <div style={{ display: "grid", gap: 14 }}>
        {sortedSubs.map((sub) => {
          const score = calculateSubScore(sub);

          return (
            <div key={sub.id} style={card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 14 }}>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#e2e8f0" }}>{sub.name}</div>
                  <div style={{ fontSize: 13, color: "#64748b" }}>{sub.trade}</div>
                  {sub.yearsExp && <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>{sub.yearsExp} yrs experience</div>}
                </div>

                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <StatusBadge s={sub.status} />
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 12, fontWeight: 800, color: score.color }}>{score.total}/100</div>
                    <div style={{ fontSize: 11, color: score.color }}>{score.label}</div>
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 10, alignItems: "center" }}>
                <div style={{ fontSize: 12, color: "#94a3b8" }}>Public rating</div>
                <Stars n={sub.googleRating ?? sub.rating} />
                {sub.googleRating && (
                  <div style={{ fontSize: 12, color: "#64748b" }}>
                    {sub.googleRating} from {sub.googleReviews || 0} reviews
                  </div>
                )}
              </div>

              <div style={{ display: "flex", gap: 20, margin: "10px 0", flexWrap: "wrap" }}>
                {sub.phone && <a href={`tel:${sub.phone}`} style={{ fontSize: 13, color: "#94a3b8", textDecoration: "none" }}>📞 {sub.phone}</a>}
                {sub.email && <a href={`mailto:${sub.email}`} style={{ fontSize: 13, color: "#94a3b8", textDecoration: "none" }}>✉ {sub.email}</a>}
              </div>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Pill label="Licensed" ok={sub.licensed} />
                <Pill label="Insured" ok={sub.insured} />
                {sub.referencesChecked && <Pill label="Refs Checked" ok={true} />}
                {sub.bbbAccredited && <Pill label="BBB Accredited" ok={true} />}
                {sub.quoteRequested && <Pill label="Quote Requested" ok={true} />}
                {sub.quoteReceived && <Pill label="Quote Received" ok={true} />}
              </div>

              {sub.licenseNum && (
                <div style={{ marginTop: 8, fontSize: 12, color: "#475569" }}>
                  License: <span style={{ color: "#94a3b8" }}>{sub.licenseNum}</span>
                </div>
              )}

              {sub.insuranceExpiry && (
                <div style={{ marginTop: 4, fontSize: 12, color: "#475569" }}>
                  Insurance expires: <span style={{ color: new Date(sub.insuranceExpiry) < new Date() ? "#ef4444" : "#94a3b8" }}>{sub.insuranceExpiry}</span>
                </div>
              )}

              {(sub.quoteSentDate || sub.quoteReceivedDate) && (
                <div style={{ marginTop: 4, fontSize: 12, color: "#475569", display: "flex", gap: 14, flexWrap: "wrap" }}>
                  {sub.quoteSentDate && (
                    <span>
                      Quote requested: <span style={{ color: "#94a3b8" }}>{sub.quoteSentDate}</span>
                    </span>
                  )}
                  {sub.quoteReceivedDate && (
                    <span>
                      Quote received: <span style={{ color: "#94a3b8" }}>{sub.quoteReceivedDate}</span>
                    </span>
                  )}
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 8, marginTop: 12 }}>
                {score.breakdown.map((item) => (
                  <div key={item.key} style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 10, padding: "10px 12px" }}>
                    <div style={{ fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: ".06em" }}>{item.label}</div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: "#e2e8f0", marginTop: 4 }}>{item.score}/{item.max}</div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <div style={{ fontSize: 11, color: "#475569", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em" }}>Overall score</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: score.color }}>{score.total}/100</div>
                </div>
                <div style={{ height: 4, background: "#1e293b", borderRadius: 99, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${score.total}%`, background: score.color, borderRadius: 99, transition: "width .4s" }} />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 12 }}>
                <div style={{ background: "#052e16", border: "1px solid #166534", borderRadius: 10, padding: "10px 12px" }}>
                  <div style={{ fontSize: 11, color: "#86efac", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 6 }}>Strengths</div>
                  <div style={{ fontSize: 12, color: "#dcfce7", lineHeight: 1.6 }}>
                    {score.positives.length ? score.positives.join(" · ") : "No strong signals yet"}
                  </div>
                </div>
                <div style={{ background: "#451a03", border: "1px solid #92400e", borderRadius: 10, padding: "10px 12px" }}>
                  <div style={{ fontSize: 11, color: "#fcd34d", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 6 }}>Watchouts</div>
                  <div style={{ fontSize: 12, color: "#fde68a", lineHeight: 1.6 }}>
                    {score.cautions.length ? score.cautions.join(" · ") : "No obvious watchouts"}
                  </div>
                </div>
              </div>

              {sub.notes && <div style={{ marginTop: 10, fontSize: 13, color: "#64748b", fontStyle: "italic" }}>"{sub.notes}"</div>}

              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                <button onClick={() => setVettingTarget(sub)} style={{ ...btnSm, color: "#3b82f6" }}>Hire Guide</button>
                <button onClick={() => setForm(sub)} style={btnSm}>Edit</button>
                <button onClick={() => setSubs((prev) => prev.filter((item) => item.id !== sub.id))} style={{ ...btnSm, color: "#ef4444" }}>Remove</button>
              </div>
            </div>
          );
        })}
      </div>

      {form && (
        <Modal title={form.name ? "Edit Sub" : "New Subcontractor"} onClose={() => setForm(null)} onSave={saveForm}>
          <SubForm form={form} setForm={setForm} />
        </Modal>
      )}

      {vettingTarget !== null && (
        <VettingGuide sub={vettingTarget} onClose={() => setVettingTarget(null)} />
      )}
    </div>
  );
}
