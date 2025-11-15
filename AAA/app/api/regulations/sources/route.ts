import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();

  const { data: regulations, error } = await supabase
    .from("regulations")
    .select("*")
    .order("source", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Group regulations by source
  const groupedBySource = regulations.reduce((acc: any, regulation: any) => {
    const source = regulation.source || "Unknown";
    if (!acc[source]) {
      acc[source] = [];
    }
    acc[source].push(regulation);
    return acc;
  }, {});

  // Transform to array format with source info
  const sources = Object.entries(groupedBySource).map(([source, regs]) => ({
    source,
    count: (regs as any[]).length,
    regulations: regs,
  }));

  return NextResponse.json(sources);
}
