import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { badRequest, errorResponse, requireAccess } from "@/lib/http";

function parseCsv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = "";
  let quoted = false;
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (quoted && char === '"' && input[i + 1] === '"') { value += '"'; i++; }
    else if (char === '"') quoted = !quoted;
    else if (!quoted && char === ",") { row.push(value.trim()); value = ""; }
    else if (!quoted && (char === "\n" || char === "\r")) {
      if (char === "\r" && input[i + 1] === "\n") i++;
      row.push(value.trim());
      if (row.some(Boolean)) rows.push(row);
      row = []; value = "";
    } else value += char;
  }
  row.push(value.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

export async function POST(request: Request) {
  try {
    const denied = await requireAccess(request);
    if (denied) return denied;
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) return badRequest("Choose a CSV file to import.");
    if (file.size > 2_000_000) return badRequest("The CSV must be smaller than 2 MB.");
    const rows = parseCsv((await file.text()).replace(/^\uFEFF/, ""));
    if (rows.length < 2) return badRequest("The CSV must include a header and at least one schedule row.");
    const headers = rows[0].map((header) => header.toLowerCase());
    const index = (name: string) => headers.indexOf(name);
    if (["start", "end", "person"].some((header) => index(header) < 0)) {
      return badRequest("Required CSV headers: start, end, person. Optional: rotation, notes.");
    }
    const entries = rows.slice(1).map((row, rowIndex) => {
      const startsAt = new Date(row[index("start")] ?? "");
      const endsAt = new Date(row[index("end")] ?? "");
      const personName = (row[index("person")] ?? "").trim();
      if (!Number.isFinite(startsAt.getTime()) || !Number.isFinite(endsAt.getTime()) || endsAt <= startsAt || !personName) {
        throw new Error(`Invalid schedule data on CSV row ${rowIndex + 2}.`);
      }
      return { startsAt, endsAt, personName, rotationName: index("rotation") >= 0 ? (row[index("rotation")] ?? "").trim() : "", notes: index("notes") >= 0 ? (row[index("notes")] ?? "").trim() : "" };
    });
    if (entries.length > 1000) return badRequest("Import up to 1,000 shifts at a time.");
    const created = await prisma.$transaction(async (tx) => {
      const result = [];
      for (const entry of entries) {
        const person = await tx.person.upsert({ where: { name: entry.personName }, update: {}, create: { name: entry.personName } });
        const rotation = entry.rotationName ? await tx.rotation.upsert({ where: { name: entry.rotationName }, update: {}, create: { name: entry.rotationName } }) : null;
        result.push(await tx.shift.create({ data: { startsAt: entry.startsAt, endsAt: entry.endsAt, personId: person.id, rotationId: rotation?.id, notes: entry.notes || null } }));
      }
      await tx.auditLog.create({ data: { action: "imported", entity: "shift", entityId: "csv", details: { count: result.length, filename: file.name } } });
      return result.length;
    });
    return NextResponse.json({ imported: created });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Invalid schedule data")) return badRequest(error.message);
    return errorResponse(error);
  }
}
