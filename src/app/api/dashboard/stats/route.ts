import { NextResponse } from "next/server";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json({
        success: true,
        configured: false,
        stats: {
          totalLeads: 0,
          newLeads: 0,
          contactedLeads: 0,
          closedLeads: 0,
        },
        recentLeads: [],
      });
    }

    const supabase = getSupabaseClient();

    const [
      { count: totalCount, error: totalErr },
      { count: newCount, error: newErr },
      { count: contactedCount, error: contactedErr },
      { count: closedCount, error: closedErr },
      { data: recentLeads, error: recentErr },
    ] = await Promise.all([
      supabase.from("leads").select("*", { count: "exact", head: true }),
      supabase.from("leads").select("*", { count: "exact", head: true }).eq("status", "New"),
      supabase.from("leads").select("*", { count: "exact", head: true }).eq("status", "Contacted"),
      supabase.from("leads").select("*", { count: "exact", head: true }).eq("status", "Closed"),
      supabase
        .from("leads")
        .select("id, name, email, company, requirement, status, created_at")
        .order("created_at", { ascending: false })
        .limit(4),
    ]);

    const firstErr = totalErr || newErr || contactedErr || closedErr || recentErr;
    if (firstErr) {
      return NextResponse.json({ success: false, error: firstErr.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      configured: true,
      stats: {
        totalLeads: totalCount || 0,
        newLeads: newCount || 0,
        contactedLeads: contactedCount || 0,
        closedLeads: closedCount || 0,
      },
      recentLeads: recentLeads || [],
    });
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
