"use client";

import { useForm } from "@tanstack/react-form";
import { ArrowRight, CheckCircle2, Code2, KeyRound, Mail } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import z from "zod";
import { authClient } from "@/lib/auth-client";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { useState } from "react";

export default function ForgotPasswordForm() {
    const [requested, setRequested] = useState(false);

    const form = useForm({
        defaultValues: {
            email: "",
        },
        onSubmit: async ({ value }) => {
            const redirectTo = `${window.location.origin}/change-password`;
            await authClient.forgetPassword(
                {
                    email: value.email,
                    redirectTo,
                },
                {
                    onSuccess: () => setRequested(true),
                    onError: (error) => {
                        toast.error(error.error.message || error.error.statusText);
                    },
                }
            );
        },
        validators: {
            onSubmit: z.object({
                email: z.string().email("Enter a valid email address"),
            }),
        },
    });

    return (
        <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(96,165,250,0.10),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(16,185,129,0.14),transparent_28%),#050816] text-white">
            <div className="flex min-h-screen flex-col items-center justify-center px-5 py-12">
                <div className="w-full max-w-sm space-y-8">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-linear-to-br from-cyan-400 via-primary to-emerald-400 text-slate-950 shadow-[0_0_40px_rgba(34,211,238,0.22)]">
                            <Code2 className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="font-semibold text-base tracking-tight">Dev Diaries</p>
                            <p className="text-white/50 text-xs">Stories from the build loop</p>
                        </div>
                    </Link>

                    {requested ? (
                        <div className="space-y-6">
                            <div className="flex flex-col items-center gap-4 rounded-2xl border border-emerald-400/20 bg-emerald-500/8 px-6 py-8 text-center">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                                    <CheckCircle2 className="h-6 w-6" />
                                </div>
                                <div className="space-y-1.5">
                                    <p className="font-semibold text-white">Check your inbox</p>
                                    <p className="text-sm text-white/50 leading-relaxed">
                                        If that email is registered, we sent a reset link.<br />It expires in 1 hour.
                                    </p>
                                </div>
                            </div>
                            <p className="text-center text-white/40 text-sm">
                                Didn't receive it?{" "}
                                <button
                                    type="button"
                                    onClick={() => setRequested(false)}
                                    className="font-medium text-white transition-colors hover:text-primary"
                                >
                                    Try again
                                </button>
                            </p>
                            <p className="text-center text-white/40 text-sm">
                                <Link href="/login" className="font-medium text-white transition-colors hover:text-primary">
                                    Back to sign in
                                </Link>
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-7">
                            <div className="space-y-1.5">
                                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white/6">
                                    <KeyRound className="h-5 w-5 text-primary" />
                                </div>
                                <h2 className="font-bold text-2xl tracking-tight">Forgot your password?</h2>
                                <p className="text-white/50 text-sm">
                                    Enter your email and we'll send a reset link.
                                </p>
                            </div>

                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    form.handleSubmit();
                                }}
                                className="space-y-4"
                            >
                                <form.Field name="email">
                                    {(field) => (
                                        <div className="space-y-1.5">
                                            <Label htmlFor={field.name} className="text-white/60 text-xs uppercase tracking-widest">
                                                Email
                                            </Label>
                                            <div className="relative">
                                                <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-white/30" />
                                                <Input
                                                    id={field.name}
                                                    name={field.name}
                                                    type="email"
                                                    placeholder="you@company.com"
                                                    className="border-white/10 bg-white/4 pl-9 text-white placeholder:text-white/25 focus-visible:border-primary/50 focus-visible:ring-0"
                                                    value={field.state.value}
                                                    onBlur={field.handleBlur}
                                                    onChange={(e) => field.handleChange(e.target.value)}
                                                />
                                            </div>
                                            {field.state.meta.errors.map((error) => (
                                                <p key={error?.message} className="text-rose-400 text-xs">
                                                    {error?.message}
                                                </p>
                                            ))}
                                        </div>
                                    )}
                                </form.Field>

                                <form.Subscribe>
                                    {(state) => (
                                        <Button
                                            type="submit"
                                            className="mt-1 w-full"
                                            disabled={!state.canSubmit || state.isSubmitting}
                                        >
                                            {state.isSubmitting ? "Sending…" : "Send reset link"}
                                            <ArrowRight className="ml-2 h-4 w-4" />
                                        </Button>
                                    )}
                                </form.Subscribe>
                            </form>

                            <p className="text-center text-white/40 text-sm">
                                Remembered it?{" "}
                                <Link href="/login" className="font-medium text-white transition-colors hover:text-primary">
                                    Back to sign in
                                </Link>
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
