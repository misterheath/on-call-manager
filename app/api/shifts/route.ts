import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { badRequest, errorResponse, requireAccess } from "@/lib/http";

export async function GET() {
  try {
    const denied = await requireAccess();
    if (denied) return denied;
    const shifts = await prisma.shift.findMany({
      include: { person: true, rotation: true },
      orderBy: { startsAt: "asc" },
      take: 500,
    });
    return NextResponse.json(shifts);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const denied = await requireAccess(request);
    if (denied) return denied;
    const body = await request.json();
    const startsAt = new Date(body.startsAt);
    const endsAt = new Date(body.endsAt);
    const personName = typeof body.personName === "string" ? body.personName.trim() : "";
    const rotationName = typeof body.rotationName === "string" ? body.rotationName.trim() : "";
    if (!Number.isFinite(startsAt.getTime()) || !Number.isFinite(endsAt.getTime()) || endsAt <= startsAt) {
      return badRequest("Enter a valid start and end time; end must be after start.");
    }
    if (!personName) return badRequest("An on-call person is required.");

    const person = await prisma.person.upsert({ where: { name: personName }, update: {}, create: { name: personName } });
    const rotation = rotationName
      ? await prisma.rotation.upsert({ where: { name: rotationName }, update: {}, create: { name: rotationName } })
      : null;
    const shift = await prisma.shift.create({
      data: { startsAt, endsAt, personId: person.id, rotationId: rotation?.id, notes: body.notes?.trim() || null },
      include: { person: true, rotation: true },
    });
    await prisma.auditLog.create({ data: { action: "created", entity: "shift", entityId: shift.id, details: { person: personName } } });
    return NextResponse.json(shift, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
