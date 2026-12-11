import { redirect } from "next/navigation";
import { authorizedAccount } from "@/lib/auth";
import { SignInForm } from "./sign-in-form";

export const dynamic = "force-dynamic";

export default async function SignInPage({ searchParams }: { searchParams: { error?: string } }) {
  if (await authorizedAccount()) redirect("/");
  const microsoftEnabled = Boolean(process.env.AZURE_AD_TENANT_ID && process.env.AZURE_AD_CLIENT_ID && process.env.AZURE_AD_CLIENT_SECRET);
  return <main className="sign-in-page">
    <section className="panel sign-in-panel">
      <p className="eyebrow">ON-CALL MANAGER</p>
      <h1>Sign in</h1>
      <p className="muted">Access is limited to accounts approved by an administrator.</p>
      {searchParams.error && <p className="notice error" role="alert">Microsoft sign-in failed or your account is not approved. Contact your administrator.</p>}
      <SignInForm microsoftEnabled={microsoftEnabled} />
    </section>
  </main>;
}
