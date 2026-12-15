"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { SupabaseLead } from "@/lib/supabase";

function buildDraft(lead: SupabaseLead) {
  const firstName = lead.name.split(" ")[0] || lead.name;
  const company = lead.company || "your company";
  const req = lead.requirement || "your project";
  return {
    subject: `Following up on your ${req.toLowerCase()} project`,
    body: `Hi ${firstName},\n\nThanks for reaching out about ${req} for ${company}. I would love to understand your goals and share a few ideas on how we can help.\n\nWould you be free for a quick 15-minute call this week?\n\nBest regards,\nSaad Kamal`,
  };
}

function OutreachContent() {
  const searchParams = useSearchParams();
  const initialLeadId = searchParams.get("leadId");

  const [leads, setLeads] = useState<SupabaseLead[]>([]);
  const [selectedLead, setSelectedLead] = useState<SupabaseLead | null>(null);
  const [toEmail, setToEmail] = useState("saadkamal937@gmail.com");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const selectLead = useCallback((lead: SupabaseLead) => {
    setSelectedLead(lead);
    const draft = buildDraft(lead);
    setSubject(draft.subject);
    setBody(draft.body);
    setToEmail(lead.email || "saadkamal937@gmail.com");
    setStatusMsg(null);
  }, []);

  const loadNewLeads = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/clients?status=New");
      const data = await res.json();
      const list: SupabaseLead[] = data.data || [];
      setLeads(list);

      if (initialLeadId) {
        const match = list.find((l) => l.id === initialLeadId);
        if (match) {
          selectLead(match);
          setLoading(false);
          return;
        }
        // If clicked lead isn't "New", fetch it directly
        const singleRes = await fetch(`/api/clients/${initialLeadId}`);
        const singleData = await singleRes.json();
        if (singleData.success && singleData.data) {
          selectLead(singleData.data);
          setLoading(false);
          return;
        }
      }

      if (list.length > 0) {
        selectLead(list[0]);
      } else {
        setSelectedLead(null);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [initialLeadId, selectLead]);

  useEffect(() => {
    loadNewLeads();
  }, [loadNewLeads]);

  const handleSendTest = () => {
    const recipient = toEmail.trim() || selectedLead?.email || "";
    const gmailUrl = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(
      recipient
    )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, "_blank", "noopener,noreferrer");
    setStatusMsg(`Opened Gmail compose for ${recipient}.`);
  };

  const handleMarkContacted = async () => {
    if (!selectedLead) return;
    setMarking(true);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/clients/${selectedLead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Contacted" }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMsg(`${selectedLead.name} marked as Contacted.`);
        await loadNewLeads();
      }
    } finally {
      setMarking(false);
    }
  };

  const handleRegenerate = () => {
    if (!selectedLead) return;
    const firstName = selectedLead.name.split(" ")[0] || selectedLead.name;
    const company = selectedLead.company || "your team";
    const req = selectedLead.requirement || "your upcoming project";
    setSubject(`Quick idea for ${company} — ${req}`);
    setBody(
      `Hi ${firstName},\n\nI noticed ${company} is looking into ${req}. We've helped similar teams launch quickly with clean workflows and measurable ROI.\n\nAre you available for a brief 15-minute intro call later this week?\n\nBest regards,\nSaad Kamal`
    );
    setStatusMsg("Draft regenerated.");
  };

  return (
    <>
      <header className="lf-header">
        <div>
          <h1 className="lf-title">Gmail Outreach</h1>
          <p className="lf-subtitle">
            Draft, test and send personalized follow-ups to New leads.
          </p>
        </div>
      </header>

      {/* Step Pills */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
        <span
          style={{
            padding: "7px 14px",
            borderRadius: "999px",
            fontSize: "12.5px",
            fontWeight: 500,
            background: "rgba(88, 94, 240, 0.2)",
            color: "#b4b9ff",
            border: "1px solid rgba(112, 119, 255, 0.35)",
          }}
        >
          1. Draft emails
        </span>
        <span
          style={{
            padding: "7px 14px",
            borderRadius: "999px",
            fontSize: "12.5px",
            fontWeight: 500,
            background: "rgba(88, 94, 240, 0.2)",
            color: "#b4b9ff",
            border: "1px solid rgba(112, 119, 255, 0.35)",
          }}
        >
          2. Send test to my inbox
        </span>
        <span
          style={{
            padding: "7px 14px",
            borderRadius: "999px",
            fontSize: "12.5px",
            fontWeight: 600,
            background: "rgba(16, 185, 129, 0.16)",
            color: "#34d399",
            border: "1px solid rgba(16, 185, 129, 0.35)",
          }}
        >
          3. Mark as Contacted
        </span>
      </div>

      {/* Main Two-Column Outreach Workspace */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(250px, 0.72fr) minmax(0, 1.55fr)",
          gap: "18px",
          alignItems: "start",
        }}
      >
        {/* Left: New leads list */}
        <div className="lf-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <h2 style={{ margin: 0, fontSize: "15.5px", fontWeight: 600, color: "#ffffff" }}>
            New leads ({leads.length})
          </h2>

          {leads.length === 0 ? (
            <div
              style={{
                padding: "24px 12px",
                textAlign: "center",
                borderRadius: "13px",
                border: "1px dashed rgba(255, 255, 255, 0.1)",
                color: "#8c93b2",
                fontSize: "13px",
              }}
            >
              {loading ? "Loading New leads..." : "No New leads waiting for follow-up."}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {leads.map((lead) => {
                const isSelected = selectedLead?.id === lead.id;
                return (
                  <button
                    key={lead.id}
                    type="button"
                    onClick={() => selectLead(lead)}
                    style={{
                      textAlign: "left",
                      padding: "13px 14px",
                      borderRadius: "14px",
                      cursor: "pointer",
                      background: isSelected
                        ? "rgba(88, 94, 240, 0.22)"
                        : "rgba(255, 255, 255, 0.03)",
                      border: isSelected
                        ? "1px solid rgba(112, 119, 255, 0.65)"
                        : "1px solid rgba(255, 255, 255, 0.07)",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <div style={{ fontSize: "13.5px", fontWeight: 600, color: "#ffffff" }}>
                      {lead.name}
                    </div>
                    <div style={{ fontSize: "12px", color: "#9ba3c2", marginTop: "3px" }}>
                      {lead.company || "Company"} · {lead.requirement || "Outreach"}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Email composer */}
        <div className="lf-card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" }}>
              <span style={{ color: "#8c93b2", minWidth: "105px" }}>To (test mode):</span>
              <input
                type="email"
                value={toEmail}
                onChange={(e) => setToEmail(e.target.value)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#ffffff",
                  fontWeight: 600,
                  fontSize: "13px",
                  outline: "none",
                  flex: 1,
                }}
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" }}>
              <span style={{ color: "#8c93b2", minWidth: "56px" }}>Subject:</span>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Select a lead to draft subject"
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#ffffff",
                  fontWeight: 600,
                  fontSize: "13px",
                  outline: "none",
                  flex: 1,
                }}
              />
            </div>
          </div>

          <textarea
            rows={10}
            className="lf-textarea"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Select a lead from the left to draft an email..."
            style={{ lineHeight: 1.6, padding: "16px" }}
          />

          {statusMsg && (
            <div style={{ fontSize: "12.5px", color: "#34d399" }}>{statusMsg}</div>
          )}

          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="lf-btn-white"
              onClick={handleSendTest}
              disabled={!selectedLead}
            >
              Send test to my inbox
            </button>

            <button
              type="button"
              className="lf-btn-dark"
              onClick={handleMarkContacted}
              disabled={!selectedLead || marking}
            >
              {marking ? "Updating..." : "Mark as Contacted"}
            </button>

            <button
              type="button"
              className="lf-btn-dark"
              onClick={handleRegenerate}
              disabled={!selectedLead}
            >
              Regenerate draft
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default function AssistantOutreachPage() {
  return (
    <Suspense fallback={<div className="lf-card">Loading Gmail Outreach...</div>}>
      <OutreachContent />
    </Suspense>
  );
}
