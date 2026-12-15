"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { LeadStatus, SupabaseLead } from "@/lib/supabase";

type FilterStatus = "All" | LeadStatus;

interface LeadCounts {
  all: number;
  New: number;
  Contacted: number;
  Closed: number;
}

function statusClass(status: LeadStatus) {
  if (status === "Contacted") return "contacted";
  if (status === "Closed") return "closed";
  return "new";
}

function nextStatus(status: LeadStatus): LeadStatus {
  if (status === "New") return "Contacted";
  if (status === "Contacted") return "Closed";
  return "New";
}

export default function LeadBoardPage() {
  const router = useRouter();
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const [leads, setLeads] = useState<SupabaseLead[]>([]);
  const [counts, setCounts] = useState<LeadCounts>({
    all: 0,
    New: 0,
    Contacted: 0,
    Closed: 0,
  });
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusTab, setStatusTab] = useState<FilterStatus>("All");

  // Add new lead form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [requirement, setRequirement] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formMsg, setFormMsg] = useState<string | null>(null);

  const fetchLeads = useCallback(async (q: string, st: FilterStatus) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("search", q.trim());
      if (st !== "All") params.set("status", st);
      const res = await fetch(`/api/clients?${params.toString()}`);
      const data = await res.json();
      if (data.configured === false) setConfigured(false);
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to fetch leads");
      } else {
        setLeads(data.data || []);
        if (data.counts) setCounts(data.counts);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLeads(search, statusTab);
    }, 150);
    return () => clearTimeout(timer);
  }, [search, statusTab, fetchLeads]);

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitting(true);
    setFormMsg(null);
    setError(null);

    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          company: company.trim(),
          requirement: requirement.trim(),
          status: "New",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Could not add lead");
      } else {
        setName("");
        setEmail("");
        setCompany("");
        setRequirement("");
        setFormMsg("Lead added to Supabase.");
        await fetchLeads(search, statusTab);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCycleStatus = async (lead: SupabaseLead) => {
    const updatedStatus = nextStatus(lead.status);
    try {
      const res = await fetch(`/api/clients/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: updatedStatus }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchLeads(search, statusTab);
      }
    } catch {
      // ignore
    }
  };

  const tabs: { key: FilterStatus; label: string; count: number }[] = [
    { key: "All", label: "All", count: counts.all },
    { key: "New", label: "New", count: counts.New },
    { key: "Contacted", label: "Contacted", count: counts.Contacted },
    { key: "Closed", label: "Closed", count: counts.Closed },
  ];

  return (
    <>
      <header className="lf-header">
        <div>
          <div className="lf-title-row">
            <h1 className="lf-title">Lead Board</h1>
            <span className="lf-count-badge">{counts.all} Leads</span>
          </div>
          <p className="lf-subtitle">Create, search and filter every lead.</p>
        </div>
        <button
          type="button"
          className="lf-btn-white"
          onClick={() => nameInputRef.current?.focus()}
        >
          + Add lead
        </button>
      </header>

      {!configured && (
        <div
          className="lf-card"
          style={{
            borderColor: "rgba(245, 158, 11, 0.35)",
            background: "rgba(245, 158, 11, 0.08)",
            padding: "14px 18px",
            fontSize: "13px",
            color: "#fcd34d",
          }}
        >
          Supabase is not configured yet. Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in <code>.env.local</code>.
        </div>
      )}

      {error && (
        <div
          className="lf-card"
          style={{
            borderColor: "rgba(239, 68, 68, 0.35)",
            background: "rgba(239, 68, 68, 0.08)",
            padding: "12px 16px",
            fontSize: "13px",
            color: "#fca5a5",
          }}
        >
          {error}
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.95fr) minmax(270px, 0.85fr)",
          gap: "18px",
          alignItems: "start",
        }}
      >
        {/* Left: Search, Status Tabs & Lead Table */}
        <div className="lf-card" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              flexWrap: "wrap",
            }}
          >
            <input
              type="text"
              className="lf-input"
              placeholder="Search name, company, email"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ maxWidth: "240px" }}
            />

            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              {tabs.map((tab) => {
                const active = statusTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStatusTab(tab.key)}
                    style={{
                      padding: "7px 14px",
                      borderRadius: "999px",
                      fontSize: "12.5px",
                      fontWeight: active ? 600 : 500,
                      cursor: "pointer",
                      border: active
                        ? "1px solid rgba(112, 119, 255, 0.45)"
                        : "1px solid rgba(255, 255, 255, 0.09)",
                      background: active
                        ? "linear-gradient(90deg, #5459e8 0%, #6d74fa 100%)"
                        : "rgba(255, 255, 255, 0.03)",
                      color: active ? "#ffffff" : "#9ba3c2",
                      transition: "all 0.15s ease",
                    }}
                  >
                    {tab.label} {tab.count}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Table Header */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.35fr 1fr 1.15fr 0.85fr 110px",
              gap: "12px",
              padding: "6px 14px 4px",
              fontSize: "11px",
              fontWeight: 600,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: "#7e85a6",
            }}
          >
            <span>Lead</span>
            <span>Company</span>
            <span>Requirement</span>
            <span>Status</span>
            <span>Action</span>
          </div>

          {/* Table Rows */}
          {leads.length === 0 ? (
            <div
              style={{
                padding: "36px 16px",
                textAlign: "center",
                borderRadius: "14px",
                border: "1px dashed rgba(255, 255, 255, 0.1)",
                color: "#8c93b2",
                fontSize: "13px",
              }}
            >
              {loading ? "Loading leads from Supabase..." : "No leads found."}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {leads.map((lead) => (
                <div
                  key={lead.id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1.35fr 1fr 1.15fr 0.85fr 110px",
                    gap: "12px",
                    alignItems: "center",
                    padding: "12px 14px",
                    borderRadius: "14px",
                    background: "rgba(255, 255, 255, 0.03)",
                    border: "1px solid rgba(255, 255, 255, 0.06)",
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: "13.5px",
                        fontWeight: 600,
                        color: "#ffffff",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {lead.name}
                    </div>
                    <div
                      style={{
                        fontSize: "12px",
                        color: "#8c93b2",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {lead.email}
                    </div>
                  </div>

                  <span style={{ fontSize: "13px", color: "#d7dcf2" }}>
                    {lead.company || "—"}
                  </span>

                  <span style={{ fontSize: "13px", color: "#c2c7e0" }}>
                    {lead.requirement || "—"}
                  </span>

                  <div>
                    <button
                      type="button"
                      onClick={() => handleCycleStatus(lead)}
                      title="Click to cycle status"
                      className={`lf-status-pill ${statusClass(lead.status)}`}
                      style={{ cursor: "pointer" }}
                    >
                      {lead.status}
                    </button>
                  </div>

                  <div>
                    <button
                      type="button"
                      className="lf-btn-white"
                      style={{ padding: "7px 14px", fontSize: "12px" }}
                      onClick={() => router.push(`/assistant?leadId=${encodeURIComponent(lead.id)}`)}
                    >
                      Send email
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Add new lead form */}
        <div className="lf-card">
          <h2 style={{ margin: "0 0 14px", fontSize: "15.5px", fontWeight: 600, color: "#ffffff" }}>
            Add new lead
          </h2>

          <form onSubmit={handleAddLead} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div>
              <label style={{ display: "block", fontSize: "12px", color: "#9ba3c2", marginBottom: "5px" }}>
                Name
              </label>
              <input
                ref={nameInputRef}
                type="text"
                className="lf-input"
                placeholder="Ayesha Khan"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", color: "#9ba3c2", marginBottom: "5px" }}>
                Email
              </label>
              <input
                type="email"
                className="lf-input"
                placeholder="ayesha@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", color: "#9ba3c2", marginBottom: "5px" }}>
                Company
              </label>
              <input
                type="text"
                className="lf-input"
                placeholder="Company name"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", color: "#9ba3c2", marginBottom: "5px" }}>
                Requirement
              </label>
              <textarea
                rows={3}
                className="lf-textarea"
                placeholder="What do they need?"
                value={requirement}
                onChange={(e) => setRequirement(e.target.value)}
              />
            </div>

            {formMsg && (
              <div style={{ fontSize: "12px", color: "#34d399" }}>{formMsg}</div>
            )}

            <button
              type="submit"
              className="lf-btn-white"
              disabled={submitting}
              style={{ width: "100%", marginTop: "4px" }}
            >
              {submitting ? "Adding..." : "Add lead"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
