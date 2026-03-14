import { ArrowRight, Code2, Sparkles, Users } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
	return (
		<div className="min-h-screen bg-gray-950">
			{/* Hero Section */}
			<div className="container mx-auto max-w-6xl px-4 py-16 sm:py-24">
				<div className="text-center">
					<div className="mb-8 flex justify-center">
						<div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/80 shadow-lg">
							<Code2 className="h-10 w-10 text-white" />
						</div>
					</div>

					<h1 className="mb-6 font-bold text-5xl text-white sm:text-6xl md:text-7xl">
						Share Your{" "}
						<span className="bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
							"Aaah" Code Moments
						</span>
					</h1>

					<p className="mx-auto mb-8 max-w-2xl text-gray-400 text-lg sm:text-xl">
						A social feed for developers to post weird PRs, cursed lint workarounds,
						clever type hacks, and brilliant fixes that made the team stop and say,
						"wait... that actually works".
					</p>

					<div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
						<Link href="/login">
							<Button size="lg" className="group">
								Start Posting
								<ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
							</Button>
						</Link>
						<Link href="/feed">
							<Button size="lg" variant="outline" className="border-gray-700 bg-gray-900/50 text-white hover:bg-gray-800">
								Browse Posts
							</Button>
						</Link>
					</div>
				</div>
			</div>

			{/* Features */}
			<div className="border-gray-800 border-y bg-gray-900/30 py-16">
				<div className="container mx-auto max-w-6xl px-4">
					<h2 className="mb-12 text-center font-bold text-3xl text-white">
						Why Developers Love Work Diaries
					</h2>
					<div className="grid gap-8 md:grid-cols-3">
						<div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6 text-center">
							<div className="mb-4 flex justify-center">
								<div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
									<Sparkles className="h-6 w-6 text-primary" />
								</div>
							</div>
							<h3 className="mb-2 font-semibold text-white text-xl">
								Post Weird Wins
							</h3>
							<p className="text-gray-400">
								Share screenshots of suspicious code, tricky refactors,
								and surprising fixes from real PRs.
							</p>
						</div>

						<div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6 text-center">
							<div className="mb-4 flex justify-center">
								<div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
									<Users className="h-6 w-6 text-primary" />
								</div>
							</div>
							<h3 className="mb-2 font-semibold text-white text-xl">
								React Fast
							</h3>
							<p className="text-gray-400">
								Drop comments and reactions when a post captures that exact
								developer pain or genius move.
							</p>
						</div>

						<div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6 text-center">
							<div className="mb-4 flex justify-center">
								<div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
									<Code2 className="h-6 w-6 text-primary" />
								</div>
							</div>
							<h3 className="mb-2 font-semibold text-white text-xl">
								Build Your Dev Journal
							</h3>
							<p className="text-gray-400">
								Track your coding journey with posts that are useful,
								funny, and worth revisiting.
							</p>
						</div>
					</div>
				</div>
			</div>

			{/* CTA Section */}
			<div className="py-16">
				<div className="container mx-auto max-w-4xl px-4 text-center">
					<h2 className="mb-4 font-bold text-3xl text-white sm:text-4xl">
						Ready to ship your first post?
					</h2>
					<p className="mb-8 text-gray-400 text-lg">
						Sign in with GitHub or Google and publish your first "why does this work" moment.
					</p>
					<Link href="/login">
						<Button size="lg" className="group">
							Join Work Diaries
							<ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
						</Button>
					</Link>
				</div>
			</div>

			{/* Footer */}
			<div className="border-gray-800 border-t py-8">
				<div className="container mx-auto max-w-6xl px-4 text-center text-gray-500 text-sm">
					<p>© 2025 Work Diaries. Made with ❤️ by developers, for developers.</p>
				</div>
			</div>
		</div>
	);
}
