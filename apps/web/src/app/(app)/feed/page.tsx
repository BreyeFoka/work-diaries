"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { RefinedPostCard as PostCard } from "@/components/refined-post-card";
import { Button } from "@/components/ui/button";
import { client } from "@/utils/orpc";

interface Post {
	id: string;
	title: string;
	content: string | null;
	postType: string;
	viewCount: number;
	reactionCount: number;
	commentCount: number;
	createdAt: Date;
	author: {
		id: string;
		name: string;
		image: string | null;
	};
	images?: Array<{
		id: string;
		url: string;
		thumbnailUrl: string | null;
		alt: string | null;
	}>;
	tags?: Array<{
		tag: {
			id: string;
			name: string;
			slug: string;
		};
	}>;
}

async function getPosts(): Promise<Post[]> {
	try {
		const result = await client.posts.list({
			limit: 20,
			offset: 0,
			visibility: "public",
		});
		return result;
	} catch (error) {
		console.error("Error fetching posts:", error);
		return [];
	}
}

export default function FeedPage() {
	const [posts, setPosts] = useState<Post[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		getPosts().then((fetchedPosts) => {
			setPosts(fetchedPosts);
			setLoading(false);
		});
	}, []);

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
							Discover funny code moments
						</p>
					</div>
					<Link href="/create" className="hidden sm:block">
						<Button className="bg-primary text-white shadow-sm hover:bg-primary/90">
							<Plus className="mr-2 h-4 w-4" />
							Post
						</Button>
					</Link>
				</div>

				{/* Posts */}
				{loading ? (
					<div className="space-y-4">
						{[...Array(3)].map((_, i) => (
							<div
							key={i}
							className="animate-pulse rounded-xl border border-gray-800 bg-gray-900 p-4 shadow-sm sm:p-6"
							>
							<div className="mb-4 flex items-center space-x-3">
								<div className="h-10 w-10 shrink-0 rounded-full bg-gray-800" />
								<div className="min-w-0 flex-1">
									<div className="mb-2 h-4 w-1/3 rounded bg-gray-800" />
									<div className="h-3 w-1/4 rounded bg-gray-800" />
									</div>
								</div>
							<div className="space-y-2">
								<div className="h-4 rounded bg-gray-800" />
								<div className="h-4 w-4/5 rounded bg-gray-800" />
								<div className="mt-3 h-48 rounded-lg bg-gray-800 sm:h-64" />
								</div>
							</div>
						))}
					</div>
				) : posts.length === 0 ? (
					<div className="px-4 py-12 text-center sm:py-16">
						<div className="mb-4 text-5xl sm:mb-6 sm:text-7xl">💻</div>
						<h2 className="mb-2 font-bold text-white text-xl sm:mb-3 sm:text-2xl">
							No posts yet
						</h2>
						<p className="mx-auto mb-6 max-w-md px-4 text-gray-400 text-sm sm:mb-8 sm:text-base">
							Be the first to share a hilarious code moment!
						</p>
						<Link href="/create">
							<Button
								size="lg"
								className="bg-primary text-white shadow-md hover:bg-primary/90"
							>
								<Plus className="mr-2 h-5 w-5" />
								Create First Post
							</Button>
						</Link>
					</div>
				) : (
					<div className="space-y-4">
						{posts.map((post) => (
							<PostCard key={post.id} post={post} />
						))}
					</div>
				)}
			</div>
		</div>
	);
}
