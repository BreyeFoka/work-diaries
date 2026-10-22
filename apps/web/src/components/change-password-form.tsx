"use client";

import { useForm } from "@tanstack/react-form";
import { ArrowRight, Code2, Lock, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import z from "zod";
import { authClient } from "@/lib/auth-client";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

export default function ChangePasswordForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get("token");
    const tokenError = searchParams.get("error");

    const form = useForm({
        defaultValues: {
            password: "",
            confirmPassword: "",
        },
        onSubmit: async ({ value }) => {
            if (!token) {
                toast.error("Missing reset token. Request a new reset link.");
                return;
            }

            await authClient.resetPassword(
                {
                    newPassword: value.password,
                    token,
                },
                {
                    onSuccess: () => {
                        toast.success("Password updated. Please sign in.");
                        router.push("/login?reset=success");
                    },
                    onError: (error) => {
                        toast.error(error.error.message || error.error.statusText);
                    },
                }
            );
        },
        validators: {
            onSubmit: z
                .object({
                    password: z
                        .string()
                        .min(8, "Password must be at least 8 characters"),
                    confirmPassword: z.string(),
                })
                .refine((value) => value.password === value.confirmPassword, {
                    message: "Passwords do not match",
                    path: ["confirmPassword"],
                }),
        },
    });

    return (
        <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,rgba(168,85,247,0.14),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(96,165,250,0.10),transparent_30%),#050816] text-white">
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

                    <div className="space-y-7">
                        <div className="space-y-1.5">
                            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white/6">
                                <ShieldCheck className="h-5 w-5 text-primary" />
                            </div>
                            <h2 className="font-bold text-2xl tracking-tight">Set a new password</h2>
                            <p className="text-white/50 text-sm">
                                Choose something strong and memorable.
                            </p>
                        </div>

                        {(tokenError || !token) && (
                            <div className="flex items-start gap-3 rounded-xl border border-rose-400/20 bg-rose-500/8 px-4 py-3 text-rose-300 text-sm">
                                <span>
                                    {tokenError
                                        ? "This reset link is invalid or has expired."
                                        : "No reset token found in this URL."}{" "}
                                    <Link href="/forgot-password" className="font-medium text-white hover:text-primary transition-colors">
                                        Request a new link
                                    </Link>
                                </span>
                            </div>
                        )}

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                form.handleSubmit();
                            }}
                            className="space-y-4"
                        >
                            <form.Field name="password">
                                {(field) => (
                                    <div className="space-y-1.5">
                                        <Label htmlFor={field.name} className="text-white/60 text-xs uppercase tracking-widest">
                                            New password
                                        </Label>
                                        <div className="relative">
                                            <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-white/30" />
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                type="password"
                                                placeholder="At least 8 characters"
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

                            <form.Field name="confirmPassword">
                                {(field) => (
                                    <div className="space-y-1.5">
                                        <Label htmlFor={field.name} className="text-white/60 text-xs uppercase tracking-widest">
                                            Confirm password
                                        </Label>
                                        <div className="relative">
                                            <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-white/30" />
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                type="password"
                                                placeholder="Re-enter your password"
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
                                        disabled={!token || !state.canSubmit || state.isSubmitting}
                                    >
                                        {state.isSubmitting ? "Updating…" : "Update password"}
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </Button>
                                )}
                            </form.Subscribe>
                        </form>

                        <p className="text-center text-white/40 text-sm">
                            Link not working?{" "}
                            <Link href="/forgot-password" className="font-medium text-white transition-colors hover:text-primary">
                                Request a new one
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
