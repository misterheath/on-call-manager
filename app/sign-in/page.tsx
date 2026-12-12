import { redirect } from "next/navigation";
import { authorizedAccount } from "@/lib/auth";
import { SignInForm } from "./sign-in-form";

export const dynamic = "force-dynamic";

export default async function SignInPage() {
  if (await authorizedAccount()) redirect("/");
  return <main className="sign-in-page">
    <section className="panel sign-in-panel">
      <p className="eyebrow">ON-CALL MANAGER</p>
      <h1>Sign in</h1>
      <p className="muted">Access is limited to accounts approved by an administrator.</p>
      <SignInForm />
    </section>
  </main>;
}
