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
							Code Stories
						</span>
					</h1>

					<p className="mx-auto mb-8 max-w-2xl text-gray-400 text-lg sm:text-xl">
						Connect with developers worldwide. Share funny bugs, epic wins, and
						those "WTF" moments that make coding an adventure.
					</p>

					<div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
						<Link href="/login">
							<Button size="lg" className="group">
								Get Started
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
								Share Moments
							</h3>
							<p className="text-gray-400">
								Post screenshots, code snippets, PR reviews, and Slack
								conversations that made your day.
							</p>
						</div>

						<div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6 text-center">
							<div className="mb-4 flex justify-center">
								<div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
									<Users className="h-6 w-6 text-primary" />
								</div>
							</div>
							<h3 className="mb-2 font-semibold text-white text-xl">
								Connect with Devs
							</h3>
							<p className="text-gray-400">
								Join a community that understands the joy and pain of
								programming.
							</p>
						</div>

						<div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6 text-center">
							<div className="mb-4 flex justify-center">
								<div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
									<Code2 className="h-6 w-6 text-primary" />
								</div>
							</div>
							<h3 className="mb-2 font-semibold text-white text-xl">
								Learn & Laugh
							</h3>
							<p className="text-gray-400">
								Discover creative solutions, avoid common pitfalls, and have fun
								along the way.
							</p>
						</div>
					</div>
				</div>
			</div>

			{/* CTA Section */}
			<div className="py-16">
				<div className="container mx-auto max-w-4xl px-4 text-center">
					<h2 className="mb-4 font-bold text-3xl text-white sm:text-4xl">
						Ready to join the community?
					</h2>
					<p className="mb-8 text-gray-400 text-lg">
						Share your first story in seconds. No credit card required.
					</p>
					<Link href="/login">
						<Button size="lg" className="group">
							Sign Up Now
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
