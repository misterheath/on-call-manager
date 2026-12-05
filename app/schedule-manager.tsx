"use client";

import { FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Shift = { id: string; startsAt: string; endsAt: string; notes: string | null; person: { name: string } | null; rotation: { name: string } | null };

export function ScheduleManager({ shifts }: { shifts: Shift[] }) {
  const router = useRouter();
  const importRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [dateError, setDateError] = useState("");

  async function addShift(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage(""); setDateError(""); setBusy(true);
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const response = await fetch("/api/shifts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, startsAt: new Date(String(data.startsAt)).toISOString(), endsAt: new Date(String(data.endsAt)).toISOString() }) });
    const result = await response.json(); setBusy(false);
    if (!response.ok) { setDateError(result.error ?? "Could not save shift."); return; }
    form.reset(); setMessage("Shift added."); router.refresh();
  }

  async function importCsv(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const file = importRef.current?.files?.[0]; if (!file) return;
    setBusy(true); setMessage("");
    const data = new FormData(); data.set("file", file);
    const response = await fetch("/api/import", { method: "POST", body: data }); const result = await response.json(); setBusy(false);
    setMessage(response.ok ? `Imported ${result.imported} shifts.` : result.error ?? "Import failed.");
    if (response.ok) { event.currentTarget.reset(); router.refresh(); }
  }

  return <>
    <section className="panel form-panel">
      <div><p className="eyebrow">SCHEDULE EDITOR</p><h2>Add an on-call shift</h2><p className="muted">A shift assigns one person for a defined time period.</p></div>
      <form className="shift-form" onSubmit={addShift}>
        <label>On-call person<input name="personName" placeholder="e.g. Alex Morgan" required /></label>
        <label>Rotation <span className="muted">(optional)</span><input name="rotationName" placeholder="e.g. Primary support" /></label>
        <label>Starts<input name="startsAt" type="datetime-local" required /></label>
        <label>Ends<input name="endsAt" type="datetime-local" required /></label>
        <label className="wide">Notes <span className="muted">(optional)</span><input name="notes" placeholder="Handoff details" /></label>
        <button className="button primary" disabled={busy}>{busy ? "Saving…" : "Add shift"}</button>
      </form>
      {dateError && <p className="notice error" role="alert">{dateError}</p>}
    </section>

    <section className="panel tools-panel">
      <div><p className="eyebrow">SPREADSHEET WORKFLOW</p><h2>Import or export</h2><p className="muted">Import CSV columns: <code>start,end,person,rotation,notes</code>. Dates should include timezone or use ISO 8601.</p></div>
      <div className="tool-actions"><form onSubmit={importCsv}><input ref={importRef} name="file" type="file" accept=".csv,text/csv" required aria-label="CSV file"/><button className="button secondary" disabled={busy}>Import CSV</button></form><a className="button secondary" href="/api/export">Download CSV</a></div>
      {message && <p className="notice" role="status">{message}</p>}
    </section>

    <section className="panel schedule-panel">
      <div className="section-heading"><div><p className="eyebrow">YOUR TEAM</p><h2>Upcoming schedule</h2></div><span className="count">{shifts.length} {shifts.length === 1 ? "shift" : "shifts"}</span></div>
      {shifts.length ? <div className="table-wrap"><table><thead><tr><th>Person</th><th>Rotation</th><th>Starts</th><th>Ends</th><th>Notes</th></tr></thead><tbody>{shifts.map((shift) => <tr key={shift.id}><td className="person-cell"><span className="avatar">{shift.person?.name?.slice(0, 1).toUpperCase() ?? "?"}</span>{shift.person?.name ?? "Unassigned"}</td><td>{shift.rotation?.name ?? "—"}</td><td>{new Date(shift.startsAt).toLocaleString()}</td><td>{new Date(shift.endsAt).toLocaleString()}</td><td>{shift.notes ?? "—"}</td></tr>)}</tbody></table></div> : <div className="empty-state"><span className="empty-icon">◷</span><h3>No shifts yet</h3><p>Add the first shift above or import your schedule from a CSV file.</p></div>}
    </section>
  </>;
}
