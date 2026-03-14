"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CreatePostTrigger } from "@/components/create-post-trigger";
import FeedList from "./feed-list";

export default function FeedPage() {
	return (
		<div className="min-h-screen pb-20 md:pb-8">
			<div className="container mx-auto max-w-2xl px-3 py-4 sm:px-4 sm:py-6">
				{/* Header */}
				<div className="mb-6 flex items-start justify-between gap-3">
					<div className="min-w-0 flex-1">
						<h1 className="mb-1 truncate font-bold text-2xl text-white sm:text-3xl">
							Your Feed
						</h1>
						<p className="line-clamp-1 text-gray-400 text-sm sm:text-base">
							Weird PRs, clever hacks, and code that made people stare at the screen
						</p>
					</div>
					<Link href="/create" className="hidden sm:block">
						<Button className="bg-primary text-white shadow-sm hover:bg-primary/90">
							<Plus className="mr-2 h-4 w-4" />
							Post
						</Button>
					</Link>
				</div>

				<CreatePostTrigger />

				{/* Posts */}
				<FeedList />
			</div>
		</div>
	);
}
