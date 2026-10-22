import {
	ArrowRight,
	Code2,
	Flame,
	MessageSquare,
	Search,
	ShieldCheck,
	Sparkles,
	Star,
	TrendingUp,
	Users,
	Zap,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
	const highlights = [
		{
			title: "Ship the real story",
			description:
				"Capture the bug, the fix, the strange workaround, and the lesson behind it in one post.",
			icon: Sparkles,
		},
		{
			title: "Find your people fast",
			description:
				"Search by stack, issue, or idea and land on developers dealing with the same problems.",
			icon: Search,
		},
		{
			title: "Keep signal high",
			description:
				"Profiles, reactions, and threaded discussion keep the platform useful instead of noisy.",
			icon: ShieldCheck,
		},
	];

	const stats = [
		{ value: "8.4k", label: "stories posted" },
		{ value: "2.1k", label: "active builders" },
		{ value: "74%", label: "posts with discussion" },
	];

	return (
		<div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(96,165,250,0.12),transparent_28%),radial-gradient(circle_at_top_right,rgba(168,85,247,0.16),transparent_24%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.12),transparent_22%),#050816] text-white">
			<div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
				<header className="mb-10 flex items-center justify-between rounded-full border border-white/10 bg-white/5 px-4 py-3 backdrop-blur md:px-6">
					<Link href="/" className="flex items-center gap-3">
						<div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-linear-to-br from-cyan-400 via-primary to-emerald-400 text-slate-950 shadow-[0_0_40px_rgba(34,211,238,0.25)]">
							<Code2 className="h-5 w-5" />
						</div>
						<div>
							<p className="font-semibold text-base tracking-tight">Dev Diaries</p>
							<p className="text-white/55 text-xs">Stories from the build loop</p>
						</div>
					</Link>
					<div className="flex items-center gap-2">
						<Button asChild variant="ghost" className="text-white/80 hover:bg-white/10 hover:text-white">
							<Link href="/login">Sign in</Link>
						</Button>
						<Button asChild className="bg-white text-slate-950 hover:bg-white/90">
							<Link href="/signup">Create account</Link>
						</Button>
					</div>
				</header>

				<main className="flex-1">
					<section className="grid gap-10 pb-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pb-18">
						<div>
							<div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-cyan-100 text-sm">
								<Zap className="h-4 w-4" />
								A social feed built for engineering teams
							</div>
							<h1 className="max-w-3xl font-semibold text-5xl tracking-tight sm:text-6xl lg:text-7xl">
								Turn strange fixes, broken builds, and tiny wins into a living dev record.
							</h1>
							<p className="mt-6 max-w-2xl text-lg text-white/70 sm:text-xl">
								Dev Diaries gives developers one place to publish what actually happened:
								the ugly bug, the clever patch, the lesson, and the thread that followed.
							</p>

							<div className="mt-8 flex flex-col gap-3 sm:flex-row">
								<Button asChild size="lg" className="h-12 rounded-full bg-white px-7 text-slate-950 hover:bg-white/90">
									<Link href="/signup">
										Start posting
										<ArrowRight className="ml-1 h-4 w-4" />
									</Link>
								</Button>
								<Button
									asChild
									size="lg"
									variant="outline"
									className="h-12 rounded-full border-white/15 bg-white/5 px-7 text-white hover:bg-white/10"
								>
									<Link href="/feed">Explore the feed</Link>
								</Button>
							</div>

							<div className="mt-10 grid gap-4 sm:grid-cols-3">
								{stats.map((stat) => (
									<div
										key={stat.label}
										className="rounded-3xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur"
									>
										<p className="font-semibold text-2xl tracking-tight">{stat.value}</p>
										<p className="mt-1 text-sm text-white/55">{stat.label}</p>
									</div>
								))}
							</div>
						</div>

						<div className="relative">
							<div className="absolute inset-0 rounded-4xl bg-linear-to-br from-cyan-400/20 via-primary/10 to-emerald-400/10 blur-3xl" />
							<div className="relative overflow-hidden rounded-4xl border border-white/10 bg-slate-900/75 shadow-[0_30px_120px_rgba(0,0,0,0.45)] backdrop-blur-xl">
								<div className="flex items-center justify-between border-white/10 border-b px-5 py-4">
									<div className="flex items-center gap-2 text-sm text-white/65">
										<div className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
										Live feed preview
									</div>
									<div className="rounded-full bg-white/5 px-3 py-1 text-white/55 text-xs">
										Fresh discussions every hour
									</div>
								</div>

								<div className="space-y-4 p-5">
									<div className="rounded-3xl border border-cyan-400/15 bg-white/5 p-4">
										<div className="mb-3 flex items-center justify-between">
											<div className="flex items-center gap-3">
												<div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400/15 text-cyan-200">
													<Flame className="h-5 w-5" />
												</div>
												<div>
													<p className="font-medium">TypeScript just saved this deploy</p>
													<p className="text-white/50 text-sm">Posted by Ama in frontend</p>
												</div>
											</div>
											<div className="rounded-full bg-emerald-400/15 px-3 py-1 text-emerald-200 text-xs">
												Resolved
											</div>
										</div>
										<p className="text-sm leading-6 text-white/72">
											A mismatched payload slipped through staging. Runtime looked fine, but the
											typed route contract caught it before production.
										</p>
										<div className="mt-4 flex items-center gap-5 text-white/55 text-xs">
											<span className="flex items-center gap-1.5">
												<MessageSquare className="h-3.5 w-3.5" />
												18 comments
											</span>
											<span className="flex items-center gap-1.5">
												<TrendingUp className="h-3.5 w-3.5" />
												3 follow-up fixes
											</span>
										</div>
									</div>

									<div className="grid gap-4 sm:grid-cols-2">
										<div className="rounded-3xl border border-white/10 bg-white/4 p-4">
											<p className="text-white/50 text-xs uppercase tracking-[0.22em]">Discover</p>
											<p className="mt-3 font-medium text-lg">Search by stack, bug, or lesson</p>
											<p className="mt-2 text-sm leading-6 text-white/65">
												Filter into React, API, infra, auth, or whatever your team actually ships.
											</p>
										</div>
										<div className="rounded-3xl border border-white/10 bg-white/4 p-4">
											<p className="text-white/50 text-xs uppercase tracking-[0.22em]">Reactions</p>
											<div className="mt-3 flex items-center gap-2">
												{[Star, Sparkles, Flame].map((Icon, index) => (
													<div
														key={index}
														className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/6 text-white/80"
													>
														<Icon className="h-4 w-4" />
													</div>
												))}
											</div>
											<p className="mt-3 text-sm leading-6 text-white/65">
												Quick signals make strong posts easy to spot without flattening the conversation.
											</p>
										</div>
									</div>
								</div>
							</div>
						</div>
					</section>

					<section className="grid gap-4 border-white/10 border-y py-10 md:grid-cols-3">
						{highlights.map((item) => (
							<div
								key={item.title}
								className="rounded-[1.75rem] border border-white/10 bg-white/4 p-6 backdrop-blur"
							>
								<div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/8 text-white">
									<item.icon className="h-5 w-5" />
								</div>
								<h2 className="font-semibold text-2xl tracking-tight">{item.title}</h2>
								<p className="mt-3 text-sm leading-6 text-white/65">{item.description}</p>
							</div>
						))}
					</section>

					<section className="grid gap-6 py-14 lg:grid-cols-[0.85fr_1.15fr]">
						<div className="rounded-4xl border border-white/10 bg-white/4 p-6 lg:p-8">
							<p className="text-cyan-200 text-sm uppercase tracking-[0.24em]">Why it works</p>
							<h2 className="mt-4 font-semibold text-3xl tracking-tight sm:text-4xl">
								A feed that values the process, not just the polished outcome.
							</h2>
							<p className="mt-4 text-base leading-7 text-white/68">
								Most platforms reward finished announcements. Dev Diaries is built for the in-between:
								debugging, refactors, postmortems, tiny tricks, and the comments that improve them.
							</p>
						</div>

						<div className="grid gap-4 md:grid-cols-2">
							<div className="rounded-4xl border border-white/10 bg-slate-900/70 p-6">
								<p className="text-white/50 text-xs uppercase tracking-[0.24em]">For individuals</p>
								<ul className="mt-5 space-y-4 text-sm leading-6 text-white/70">
									<li className="flex gap-3">
										<ArrowRight className="mt-1 h-4 w-4 shrink-0 text-cyan-300" />
										Build a searchable record of what you solved.
									</li>
									<li className="flex gap-3">
										<ArrowRight className="mt-1 h-4 w-4 shrink-0 text-cyan-300" />
										Turn throwaway fixes into reusable knowledge.
									</li>
									<li className="flex gap-3">
										<ArrowRight className="mt-1 h-4 w-4 shrink-0 text-cyan-300" />
										Show your thinking, not just the shipped screenshot.
									</li>
								</ul>
							</div>

							<div className="rounded-4xl border border-white/10 bg-slate-900/70 p-6">
								<p className="text-white/50 text-xs uppercase tracking-[0.24em]">For teams</p>
								<ul className="mt-5 space-y-4 text-sm leading-6 text-white/70">
									<li className="flex gap-3">
										<ArrowRight className="mt-1 h-4 w-4 shrink-0 text-emerald-300" />
										Capture implementation context while it is fresh.
									</li>
									<li className="flex gap-3">
										<ArrowRight className="mt-1 h-4 w-4 shrink-0 text-emerald-300" />
										Reduce duplicate mistakes across repos and squads.
									</li>
									<li className="flex gap-3">
										<ArrowRight className="mt-1 h-4 w-4 shrink-0 text-emerald-300" />
										Make debugging and review conversations easier to revisit.
									</li>
								</ul>
							</div>
						</div>
					</section>

					<section className="pb-14">
						<div className="rounded-4xl border border-white/10 bg-linear-to-br from-white/6 to-white/2 p-8 text-center shadow-[0_20px_80px_rgba(0,0,0,0.28)] sm:p-12">
							<p className="text-white/55 text-sm uppercase tracking-[0.28em]">Start here</p>
							<h2 className="mx-auto mt-4 max-w-3xl font-semibold text-3xl tracking-tight sm:text-5xl">
								Sign in with GitHub or Google and publish the kind of post your team actually needs.
							</h2>
							<p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/68 sm:text-lg">
								The first post can be small: one bug, one screenshot, one lesson. The point is to keep the knowledge moving.
							</p>
							<div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
								<Button asChild size="lg" className="h-12 rounded-full bg-white px-7 text-slate-950 hover:bg-white/90">
									<Link href="/signup">Create your account</Link>
								</Button>
								<Button
									asChild
									size="lg"
									variant="outline"
									className="h-12 rounded-full border-white/15 bg-white/5 px-7 text-white hover:bg-white/10"
								>
									<Link href="/login">Sign in</Link>
								</Button>
							</div>
						</div>
					</section>
				</main>

				<footer className="border-white/10 border-t py-6 text-center text-sm text-white/45">
					<p>© 2026 Dev Diaries. Built for developers who want the context, not just the outcome.</p>
				</footer>
			</div>
		</div>
	);
}
