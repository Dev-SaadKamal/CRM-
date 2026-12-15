"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { LeadStatus, SupabaseLead } from "@/lib/supabase";

interface DashboardStats {
  totalLeads: number;
  newLeads: number;
  contactedLeads: number;
  closedLeads: number;
}

function statusClass(status: LeadStatus) {
  if (status === "Contacted") return "contacted";
  if (status === "Closed") return "closed";
  return "new";
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalLeads: 0,
    newLeads: 0,
    contactedLeads: 0,
    closedLeads: 0,
  });
  const [recentLeads, setRecentLeads] = useState<SupabaseLead[]>([]);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((r) => r.json())
      .then((data) => {
        if (data.configured === false) setConfigured(false);
        if (data.success) {
          setStats(data.stats);
          setRecentLeads(data.recentLeads || []);
        } else {
          setError(data.error || "Failed to load dashboard stats");
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Network error"))
      .finally(() => setLoading(false));
  }, []);

  const total = Math.max(stats.totalLeads, 1);
  const funnelRows = [
    { label: "New", count: stats.newLeads, color: "#6c74ff", pct: Math.round((stats.newLeads / total) * 100) },
    { label: "Contacted", count: stats.contactedLeads, color: "#e5a038", pct: Math.round((stats.contactedLeads / total) * 100) },
    { label: "Closed", count: stats.closedLeads, color: "#34d399", pct: Math.round((stats.closedLeads / total) * 100) },
  ];

  return (
    <>
      <header className="lf-header">
        <div>
          <h1 className="lf-title">Lead Pipeline Dashboard</h1>
          <p className="lf-subtitle">
            Track new leads, follow-ups and closed deals in one place.
          </p>
        </div>
        <Link href="/clients" className="lf-btn-white">
          + Add lead
        </Link>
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
          Supabase keys are not configured yet. Add{" "}
          <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code>.env.local</code>{" "}
          and create the <code>leads</code> table using <code>supabase-schema.sql</code>.
        </div>
      )}

      {error && (
        <div
          className="lf-card"
          style={{
            borderColor: "rgba(239, 68, 68, 0.35)",
            background: "rgba(239, 68, 68, 0.08)",
            padding: "14px 18px",
            fontSize: "13px",
            color: "#fca5a5",
          }}
        >
          {error}
        </div>
      )}

      <section className="lf-kpi-grid">
        <div className="lf-card">
          <div className="lf-kpi-icon">
            <span />
          </div>
          <div className="lf-kpi-label">Total leads</div>
          <div className="lf-kpi-value">{loading ? "—" : stats.totalLeads}</div>
          <div className="lf-kpi-sub">All time</div>
        </div>

        <div className="lf-card">
          <div className="lf-kpi-icon">
            <span />
          </div>
          <div className="lf-kpi-label">New</div>
          <div className="lf-kpi-value">{loading ? "—" : stats.newLeads}</div>
          <div className="lf-kpi-sub">Waiting for follow-up</div>
        </div>

        <div className="lf-card">
          <div className="lf-kpi-icon">
            <span />
          </div>
          <div className="lf-kpi-label">Contacted</div>
          <div className="lf-kpi-value">{loading ? "—" : stats.contactedLeads}</div>
          <div className="lf-kpi-sub">Emails sent</div>
        </div>

        <div className="lf-card">
          <div className="lf-kpi-icon">
            <span />
          </div>
          <div className="lf-kpi-label">Closed</div>
          <div className="lf-kpi-value">{loading ? "—" : stats.closedLeads}</div>
          <div className="lf-kpi-sub">Deals closed</div>
        </div>
      </section>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.35fr) minmax(0, 1fr)",
          gap: "16px",
        }}
      >
        {/* Pipeline funnel */}
        <div className="lf-card" style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "15.5px", fontWeight: 600, color: "#ffffff" }}>
              Pipeline funnel
            </h2>
            <p style={{ margin: "3px 0 0", fontSize: "12.5px", color: "#8c93b2" }}>
              Where leads sit right now
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "18px", marginTop: "4px" }}>
            {funnelRows.map((row) => (
              <div
                key={row.label}
                style={{
                  display: "grid",
                  gridTemplateColumns: "92px 1fr 34px",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <span style={{ fontSize: "13px", color: "#d7dcf2", fontWeight: 500 }}>
                  {row.label}
                </span>
                <div
                  style={{
                    height: "8px",
                    borderRadius: "999px",
                    background: "rgba(255, 255, 255, 0.06)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${row.count > 0 ? Math.max(row.pct, 6) : 0}%`,
                      height: "100%",
                      borderRadius: "999px",
                      background: row.color,
                      transition: "width 0.35s ease",
                    }}
                  />
                </div>
                <span
                  style={{
                    textAlign: "right",
                    fontSize: "13px",
                    fontWeight: 600,
                    color: "#ffffff",
                  }}
                >
                  {row.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent leads */}
        <div className="lf-card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <h2 style={{ margin: 0, fontSize: "15.5px", fontWeight: 600, color: "#ffffff" }}>
            Recent leads
          </h2>

          {recentLeads.length === 0 ? (
            <div
              style={{
                padding: "28px 16px",
                textAlign: "center",
                borderRadius: "14px",
                border: "1px dashed rgba(255, 255, 255, 0.1)",
                color: "#8c93b2",
                fontSize: "13px",
              }}
            >
              {loading ? "Loading leads..." : "No leads in Supabase yet."}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {recentLeads.map((lead) => (
                <div
                  key={lead.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                    padding: "11px 14px",
                    borderRadius: "13px",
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
                      {lead.company || lead.email}
                    </div>
                  </div>
                  <span className={`lf-status-pill ${statusClass(lead.status)}`}>
                    {lead.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Bottom outreach CTA banner */}
      <section
        className="lf-card"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
          flexWrap: "wrap",
          padding: "18px 22px",
        }}
      >
        <div>
          <div style={{ fontSize: "15px", fontWeight: 600, color: "#ffffff" }}>
            {stats.newLeads} new {stats.newLeads === 1 ? "lead is" : "leads are"} ready for follow-up
          </div>
          <div style={{ fontSize: "12.5px", color: "#8c93b2", marginTop: "3px" }}>
            Draft personalized emails and test them in your own inbox first.
          </div>
        </div>
        <Link href="/assistant" className="lf-btn-white">
          Open outreach
        </Link>
      </section>
    </>
  );
}
