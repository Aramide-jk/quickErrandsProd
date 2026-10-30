"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FormField, TextInput } from "@/components/ui/form-field";
import { useBuyerDemo } from "@/features/buyer-state/buyer-demo-provider";
import { routes } from "@/lib/routes";

export function AuthCard({ mode }: { mode: "login" | "signup" | "recovery" }) {
  const { dispatch } = useBuyerDemo();
  const router = useRouter();
  const [sent, setSent] = useState(false);
  const copy = {
    login: ["Welcome back", "Continue to your campus errands."],
    signup: ["Create your account", "Start ordering or requesting errands."],
    recovery: [
      "Reset your password",
      "We’ll send recovery instructions to your email.",
    ],
  }[mode];
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mode === "recovery") return setSent(true);
    dispatch({ type: "SIGN_IN" });
    router.push(routes.home);
  }
  return (
    <main className="grid min-h-dvh place-items-center bg-surface-welcome px-4 py-10 text-text">
      <section
        className="w-full max-w-md rounded-card border border-border bg-surface p-6 shadow-card sm:p-8"
        aria-labelledby="auth-title"
      >
        <Link
          href={routes.welcome}
          className="inline-flex items-center gap-2 text-sm font-medium text-text"
        >
          <Image
            src="/brand/quickerrand-icon.png"
            alt=""
            width={38}
            height={38}
          />{" "}
          QuickErrand
        </Link>
        <h1 id="auth-title" className="mt-7 text-2xl font-semibold">
          {copy[0]}
        </h1>
        <p className="mt-2 text-sm leading-6 text-text-muted">{copy[1]}</p>
        {sent ? (
          <div
            className="mt-6 rounded-xl border border-border-strong bg-success-soft p-4 text-sm text-success"
            role="status"
          >
            Demo recovery instructions sent. No real email was delivered.
          </div>
        ) : (
          <form className="mt-6 grid gap-4" onSubmit={submit}>
            {mode === "signup" && (
              <FormField label="Full name">
                <TextInput name="name" autoComplete="name" required />
              </FormField>
            )}
            <FormField label="Email address">
              <TextInput
                name="email"
                type="email"
                autoComplete="email"
                defaultValue="amina@example.test"
                required
              />
            </FormField>
            {mode !== "recovery" && (
              <FormField label="Password">
                <TextInput
                  name="password"
                  type="password"
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  defaultValue="demo-password"
                  minLength={8}
                  required
                />
              </FormField>
            )}
            <Button type="submit">
              {mode === "login"
                ? "Log in"
                : mode === "signup"
                  ? "Create account"
                  : "Send instructions"}
            </Button>
          </form>
        )}
        <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm">
          {mode === "login" ? (
            <>
              <Link className="text-action" href={routes.forgotPassword}>
                Forgot password?
              </Link>
              <Link className="text-action" href={routes.signup}>
                Create account
              </Link>
            </>
          ) : (
            <Link className="text-action" href={routes.login}>
              Back to log in
            </Link>
          )}
        </div>
        <p className="mt-6 border-t border-border pt-4 text-xs leading-5 text-text-muted">
          Review prototype only. Authentication is simulated and no credentials
          leave this browser.
        </p>
      </section>
    </main>
  );
}
