"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";

export function SignInForm({ microsoftEnabled }: { microsoftEnabled: boolean }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const data = new FormData(event.currentTarget);
    try {
      const result = await signIn("credentials", { email: data.get("email"), password: data.get("password"), redirect: false });
      if (result?.ok) {
        window.location.assign("/");
        return;
      }
      setMessage("Sign-in failed. Check your credentials or contact your administrator.");
    } catch {
      setMessage("Sign-in is unavailable. Please try again or contact your administrator.");
    }
    setBusy(false);
  }

  return <>
    <form className="sign-in-form" onSubmit={submit}>
      <label>Email<input name="email" type="email" autoComplete="username" required maxLength={254} /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required maxLength={1024} /></label>
      <button className="button primary" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
    </form>
    {message && <p className="notice error" role="alert">{message}</p>}
    {microsoftEnabled && <button className="button secondary microsoft-button" onClick={() => signIn("azure-ad", { callbackUrl: "/" })}>Sign in with Microsoft</button>}
  </>;
}
