import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, requireAccess } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const denied = await requireAccess();
    if (denied) return denied;
    const shifts = await prisma.shift.findMany({ include: { person: true, rotation: true }, orderBy: { startsAt: "asc" } });
    const escape = (value: string) => `"${value.replaceAll('"', '""')}"`;
    const rows = [
      ["start", "end", "person", "rotation", "notes"],
      ...shifts.map((shift) => [shift.startsAt.toISOString(), shift.endsAt.toISOString(), shift.person?.name ?? "", shift.rotation?.name ?? "", shift.notes ?? ""]),
    ];
    const csv = rows.map((row) => row.map(escape).join(",")).join("\r\n");
    return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="on-call-schedule.csv"' } });
  } catch (error) {
    return errorResponse(error);
  }
}
