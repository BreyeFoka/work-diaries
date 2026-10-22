"use client";

import { useForm } from "@tanstack/react-form";
import { ArrowRight, Code2, Github, Lock, Mail, MessageSquare, Search, Sparkles, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import z from "zod";
import { authClient } from "@/lib/auth-client";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

function GoogleIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4">
            <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.5c-.2 1.3-1.7 3.9-5.5 3.9-3.3 0-6.1-2.8-6.1-6.3s2.8-6.3 6.1-6.3c1.9 0 3.2.8 4 1.5l2.7-2.6C17.1 2.8 14.8 2 12 2 6.9 2 2.8 6.4 2.8 11.7S6.9 21.5 12 21.5c7 0 9.3-5 9.3-7.5 0-.5-.1-.9-.1-1.3H12z"
            />
        </svg>
    );
}

const perks = [
    { icon: Sparkles, text: "Post your bugs, fixes, and the stories only builders understand." },
    { icon: Search, text: "Find developers debugging the same stack you're on." },
    { icon: MessageSquare, text: "Give and get feedback that actually moves you forward." },
];

export default function SignUpForm() {
    const router = useRouter();

    const signInWithSocial = async (provider: "github" | "google") => {
        await authClient.signIn.social(
            { provider, callbackURL: "/feed" },
            {
                onError: (error) => {
                    toast.error(error.error.message || error.error.statusText);
                },
            },
        );
    };

    const form = useForm({
        defaultValues: { name: "", email: "", password: "" },
        onSubmit: async ({ value }) => {
            await authClient.signUp.email(
                { name: value.name, email: value.email, password: value.password },
                {
                    onSuccess: () => {
                        router.push("/feed");
                        toast.success("Welcome to Dev Diaries.");
                    },
                    onError: (error) => {
                        toast.error(error.error.message || error.error.statusText);
                    },
                },
            );
        },
        validators: {
            onSubmit: z.object({
                name: z.string().min(2, "Name must be at least 2 characters"),
                email: z.string().email("Enter a valid email address"),
                password: z.string().min(8, "Password must be at least 8 characters"),
            }),
        },
    });

    return (
        <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,rgba(168,85,247,0.18),transparent_26%),radial-gradient(circle_at_bottom_right,rgba(16,185,129,0.14),transparent_30%),radial-gradient(circle_at_top_left,rgba(96,165,250,0.10),transparent_24%),#050816] text-white">
            <div className="flex min-h-screen">
                {/* Left form panel */}
                <div className="flex flex-1 flex-col items-center justify-center px-5 py-12">
                    {/* Mobile logo */}
                    <Link href="/" className="mb-10 flex items-center gap-3 lg:hidden">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-cyan-400 via-primary to-emerald-400 text-slate-950">
                            <Code2 className="h-4 w-4" />
                        </div>
                        <span className="font-semibold tracking-tight">Dev Diaries</span>
                    </Link>

                    <div className="w-full max-w-sm space-y-7">
                        <div className="space-y-1.5">
                            <h2 className="font-bold text-2xl tracking-tight">Create your account</h2>
                            <p className="text-white/50 text-sm">
                                Start posting the stories only builders understand.
                            </p>
                        </div>

                        <div className="space-y-2.5">
                            <Button
                                type="button"
                                variant="outline"
                                className="w-full border-white/10 bg-white/4 text-white hover:bg-white/8 hover:text-white"
                                onClick={() => signInWithSocial("github")}
                            >
                                <Github className="mr-2 h-4 w-4" />
                                Sign up with GitHub
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                className="w-full border-white/10 bg-white/4 text-white hover:bg-white/8 hover:text-white"
                                onClick={() => signInWithSocial("google")}
                            >
                                <GoogleIcon />
                                <span className="ml-2">Sign up with Google</span>
                            </Button>
                        </div>

                        <div className="flex items-center gap-3 text-white/30 text-xs">
                            <div className="h-px flex-1 bg-white/10" />
                            <span>or create with email</span>
                            <div className="h-px flex-1 bg-white/10" />
                        </div>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                form.handleSubmit();
                            }}
                            className="space-y-4"
                        >
                            <form.Field name="name">
                                {(field) => (
                                    <div className="space-y-1.5">
                                        <Label htmlFor={field.name} className="text-white/60 text-xs uppercase tracking-widest">
                                            Name
                                        </Label>
                                        <div className="relative">
                                            <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-white/30" />
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                placeholder="Your name"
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

                            <form.Field name="password">
                                {(field) => (
                                    <div className="space-y-1.5">
                                        <Label htmlFor={field.name} className="text-white/60 text-xs uppercase tracking-widest">
                                            Password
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

                            <form.Subscribe>
                                {(state) => (
                                    <Button
                                        type="submit"
                                        className="mt-1 w-full"
                                        disabled={!state.canSubmit || state.isSubmitting}
                                    >
                                        {state.isSubmitting ? "Creating account…" : "Create account"}
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </Button>
                                )}
                            </form.Subscribe>
                        </form>

                        <p className="text-center text-white/40 text-sm">
                            Already have an account?{" "}
                            <Link href="/login" className="font-medium text-white transition-colors hover:text-primary">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>

                {/* Right branding panel */}
                <div className="hidden lg:flex lg:w-[46%] flex-col justify-between border-l border-white/10 px-14 py-12">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-linear-to-br from-cyan-400 via-primary to-emerald-400 text-slate-950 shadow-[0_0_40px_rgba(34,211,238,0.25)]">
                            <Code2 className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="font-semibold text-base tracking-tight">Dev Diaries</p>
                            <p className="text-white/50 text-xs">Stories from the build loop</p>
                        </div>
                    </Link>

                    <div className="space-y-10">
                        <div className="space-y-4">
                            <h1 className="font-bold text-4xl leading-tight tracking-tight">
                                Document<br />the journey.
                            </h1>
                            <p className="max-w-xs text-white/55 text-base leading-relaxed">
                                Share the bugs, the fixes, and the stories only builders understand.
                            </p>
                        </div>

                        <ul className="space-y-5">
                            {perks.map(({ icon: Icon, text }) => (
                                <li key={text} className="flex items-start gap-3.5">
                                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/6 text-primary">
                                        <Icon className="h-3.5 w-3.5" />
                                    </div>
                                    <span className="text-white/65 text-sm leading-snug">{text}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <p className="text-white/25 text-xs">© 2026 Dev Diaries</p>
                </div>
            </div>
        </div>
    );
}
