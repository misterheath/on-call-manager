import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { authorizedAccount } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ScheduleManager } from "./schedule-manager";
import { SignOutButton } from "./sign-out-button";

export const dynamic = "force-dynamic";

export default async function Home() {
  if (!await authorizedAccount()) redirect("/sign-in");
  let shifts: Prisma.ShiftGetPayload<{ include: { person: true; rotation: true } }>[] = [];
  let databaseUnavailable = false;
  try {
    shifts = await prisma.shift.findMany({ include: { person: true, rotation: true }, orderBy: { startsAt: "asc" }, where: { endsAt: { gte: new Date() } } });
  } catch {
    databaseUnavailable = true;
  }

  return <main className="page-shell">
    <header className="topbar"><a className="brand" href="/"><span className="brand-mark">O</span><span>On-call<span className="brand-light"> manager</span></span></a><SignOutButton /></header>
    <section className="hero"><div className="hero-copy"><p className="eyebrow">TEAM OPERATIONS / ON-CALL</p><h1>Know who’s<br/><span>on call.</span></h1><p className="hero-text">A clear, shared schedule for the people your team depends on.</p></div><div className="hero-art" aria-hidden="true"><div className="orb orb-one"/><div className="orb orb-two"/><div className="clock-face"><span>ON</span><b>CALL</b><i>24 / 7</i></div><div className="orbit-dot"/></div></section>
    {databaseUnavailable && <div className="notice error" role="alert">Can’t connect to PostgreSQL. Start the database and run <code>npm run db:generate</code> and <code>npm run db:migrate</code>.</div>}
    <ScheduleManager shifts={shifts.map((shift) => ({ ...shift, startsAt: shift.startsAt.toISOString(), endsAt: shift.endsAt.toISOString() }))}/>
    <footer><span>On-Call Manager</span><span>Built for better handoffs · Local MVP</span></footer>
  </main>;
}
