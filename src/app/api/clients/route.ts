import { NextRequest, NextResponse } from "next/server";
import { getSupabaseClient, isSupabaseConfigured, LeadStatus } from "@/lib/supabase";

const VALID_STATUSES: LeadStatus[] = ["New", "Contacted", "Closed"];

export async function GET(req: NextRequest) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json({
        success: true,
        configured: false,
        count: 0,
        data: [],
        counts: { all: 0, New: 0, Contacted: 0, Closed: 0 },
      });
    }

    const supabase = getSupabaseClient();
    const { searchParams } = new URL(req.url);
    const search = (searchParams.get("search") || "").trim();
    const status = (searchParams.get("status") || "").trim();

    let query = supabase
      .from("leads")
      .select("id, name, email, company, requirement, status, created_at")
      .order("created_at", { ascending: false });

    if (status && status !== "All" && VALID_STATUSES.includes(status as LeadStatus)) {
      query = query.eq("status", status);
    }

    if (search) {
      const escaped = search.replace(/[%_]/g, "");
      query = query.or(
        `name.ilike.%${escaped}%,email.ilike.%${escaped}%,company.ilike.%${escaped}%,requirement.ilike.%${escaped}%`
      );
    }

    const [{ data, error }, { data: allStatuses, error: countError }] = await Promise.all([
      query,
      supabase.from("leads").select("status"),
    ]);

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
    if (countError) {
      return NextResponse.json({ success: false, error: countError.message }, { status: 500 });
    }

    const counts = { all: 0, New: 0, Contacted: 0, Closed: 0 };
    for (const row of allStatuses || []) {
      counts.all += 1;
      if (row.status === "New") counts.New += 1;
      else if (row.status === "Contacted") counts.Contacted += 1;
      else if (row.status === "Closed") counts.Closed += 1;
    }

    return NextResponse.json({
      success: true,
      configured: true,
      count: (data || []).length,
      data: data || [],
      counts,
    });
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          success: false,
          error: "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
        },
        { status: 400 }
      );
    }

    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const company = String(body.company || "").trim();
    const requirement = String(body.requirement || "").trim();
    const rawStatus = String(body.status || "New").trim();
    const status: LeadStatus = VALID_STATUSES.includes(rawStatus as LeadStatus)
      ? (rawStatus as LeadStatus)
      : "New";

    if (!name || !email) {
      return NextResponse.json(
        { success: false, error: "Name and email are required." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("leads")
      .insert([{ name, email, company, requirement, status }])
      .select("id, name, email, company, requirement, status, created_at")
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
