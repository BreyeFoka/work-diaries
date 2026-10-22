"use client";

import {
	Bell,
	Bookmark,
	Flame,
	Hash,
	Home,
	Plus,
	Rss,
	Users,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CreatePostTrigger } from "@/components/create-post-trigger";
import FeedList from "./feed-list";

export default function FeedPage() {
	const hotTopics = ["nextjs", "typescript", "ui-systems", "infra", "debugging"];

	return (
		<div className="min-h-screen bg-[#f4f7fb] pb-20 text-slate-900 md:pb-8">
			<div className="mx-auto grid w-full max-w-7xl gap-5 px-4 py-6 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)_300px] lg:px-8">
				<aside className="hidden lg:block">
					<div className="sticky top-20 space-y-4">
						<div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
							<p className="mb-3 font-semibold text-slate-900">For You</p>
							<nav className="space-y-1.5 text-sm">
								<Link href="/feed" className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 font-medium text-slate-900">
									<Home className="h-4 w-4" /> Feed
								</Link>
								<Link href="/activity" className="flex items-center gap-2 rounded-xl px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900">
									<Bell className="h-4 w-4" /> Activity
								</Link>
								<Link href="/profile" className="flex items-center gap-2 rounded-xl px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900">
									<Users className="h-4 w-4" /> Profile
								</Link>
								<button type="button" className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-slate-600 hover:bg-slate-100 hover:text-slate-900">
									<Bookmark className="h-4 w-4" /> Saved
								</button>
							</nav>
						</div>
						<Link href="/create" className="block">
							<Button className="h-11 w-full rounded-full bg-slate-900 text-white hover:bg-slate-800">
								<Plus className="mr-2 h-4 w-4" /> Create Post
							</Button>
						</Link>
					</div>
				</aside>

				<main className="space-y-4">
					<section className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
						<div className="mb-3 flex items-center justify-between">
							<div>
								<p className="font-semibold text-xl tracking-tight">Feed</p>
								<p className="text-slate-500 text-sm">Latest stories from developers you follow</p>
							</div>
							<div className="hidden items-center gap-2 text-slate-500 text-xs sm:flex">
								<Rss className="h-4 w-4" /> Live updates
							</div>
						</div>
						<div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
							{["Following", "Trending", "Newest", "Deep Dives"].map((tab, idx) => (
								<button
									type="button"
									key={tab}
									className={`rounded-full px-4 py-1.5 text-sm ${idx === 0 ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
								>
									{tab}
								</button>
							))}
						</div>
					</section>

					<CreatePostTrigger />
					<FeedList />
				</main>

				<aside className="hidden lg:block">
					<div className="sticky top-20 space-y-4">
						<section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
							<div className="mb-3 inline-flex items-center gap-2 text-slate-900">
								<Flame className="h-4 w-4 text-orange-500" />
								<p className="font-semibold">Trending Topics</p>
							</div>
							<div className="space-y-2">
								{hotTopics.map((topic) => (
									<button
										type="button"
										key={topic}
										className="flex w-full items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100"
									>
										<Hash className="h-3.5 w-3.5 text-slate-500" />
										{topic}
									</button>
								))}
							</div>
						</section>

						<section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
							<p className="mb-3 font-semibold text-slate-900">Suggested Devs</p>
							<div className="space-y-3 text-sm">
								{[
									{ name: "Maya Ops", stack: "DevOps" },
									{ name: "Nora UI", stack: "Frontend" },
									{ name: "David API", stack: "Backend" },
								].map((dev) => (
									<div key={dev.name} className="flex items-center justify-between gap-2">
										<div>
											<p className="font-medium text-slate-800">{dev.name}</p>
											<p className="text-slate-500 text-xs">{dev.stack}</p>
										</div>
										<Button size="sm" variant="outline" className="h-8 rounded-full border-slate-300 text-slate-700">
											Follow
										</Button>
									</div>
								))}
							</div>
						</section>
					</div>
				</aside>
			</div>
		</div>
	);
}
