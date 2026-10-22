"use client";

import { Search, Sparkles } from "lucide-react";
import { useState } from "react";
import { RefinedPostCard as PostCard } from "@/components/refined-post-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

async function searchPosts(query: string): Promise<Post[]> {
	try {
		const result = await client.posts.list({
			limit: 20,
			offset: 0,
			visibility: "public",
			search: query,
		});
		return result;
	} catch (error) {
		console.error("Error searching posts:", error);
		return [];
	}
}

export default function SearchPage() {
	const [query, setQuery] = useState("");
	const [posts, setPosts] = useState<Post[]>([]);
	const [loading, setLoading] = useState(false);
	const [hasSearched, setHasSearched] = useState(false);

	const handleSearch = async () => {
		if (!query.trim()) return;

		setLoading(true);
		setHasSearched(true);
		try {
			const results = await searchPosts(query);
			setPosts(results);
		} catch (error) {
			console.error("Search failed:", error);
		} finally {
			setLoading(false);
		}
	};

	const handleKeyPress = (e: React.KeyboardEvent) => {
		if (e.key === "Enter") {
			handleSearch();
		}
	};

	const handleTagSearch = async (tag: string) => {
		setQuery(tag);
		setLoading(true);
		setHasSearched(true);
		try {
			const results = await searchPosts(tag);
			setPosts(results);
		} catch (error) {
			console.error("Search failed:", error);
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(96,165,250,0.08),transparent_24%),radial-gradient(circle_at_top_right,rgba(168,85,247,0.12),transparent_24%),#050816] pb-20 text-white md:pb-8">
			<div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
				<section className="rounded-4xl border border-white/10 bg-white/4 p-5 backdrop-blur-xl sm:p-7">
					<div className="mb-6 space-y-2">
						<div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-white/70 text-xs uppercase tracking-[0.16em]">
							<Sparkles className="h-3.5 w-3.5" />
							Search Discussions
						</div>
						<h1 className="font-semibold text-3xl tracking-tight sm:text-4xl">Find fixes, stories, and patterns fast</h1>
						<p className="text-sm text-white/65 sm:text-base">
							Search across posts, tags, and ideas from the community.
						</p>
					</div>

					<div className="flex flex-col gap-2 sm:flex-row">
						<div className="relative flex-1">
							<Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-white/35" />
							<Input
								placeholder="Search posts, tags, or users..."
								value={query}
								onChange={(e) => setQuery(e.target.value)}
								onKeyDown={handleKeyPress}
								className="h-11 border-white/10 bg-white/4 pl-10 text-white placeholder:text-white/35 focus-visible:border-primary/50 focus-visible:ring-0"
							/>
						</div>
						<Button
							onClick={handleSearch}
							disabled={loading || !query.trim()}
							className="h-11 rounded-full bg-white px-6 text-slate-950 hover:bg-white/90"
						>
							{loading ? "Searching..." : "Search"}
						</Button>
					</div>
				</section>

				{hasSearched && (
					<div className="max-w-3xl space-y-4">
						<p className="text-sm text-white/55">
							{loading ? "Searching..." : `Results${posts.length > 0 ? ` (${posts.length})` : ""}`}
						</p>

						{loading ? (
							<div className="space-y-4">
								{[...Array(3)].map((_, i) => (
									<div key={i} className="animate-pulse rounded-3xl border border-white/10 bg-white/4 p-6">
										<div className="mb-4 flex items-center gap-3">
											<div className="h-10 w-10 rounded-full bg-white/12" />
											<div className="flex-1 space-y-2">
												<div className="h-4 w-1/3 rounded bg-white/12" />
												<div className="h-3 w-1/4 rounded bg-white/12" />
											</div>
										</div>
										<div className="space-y-2">
											<div className="h-4 rounded bg-white/12" />
											<div className="h-4 w-3/4 rounded bg-white/12" />
										</div>
									</div>
								))}
							</div>
						) : posts.length === 0 ? (
							<div className="rounded-3xl border border-white/10 bg-white/4 px-6 py-10 text-center">
								<p className="font-semibold text-xl">No results found</p>
								<p className="mt-2 text-sm text-white/60">Try another keyword or a broader tag.</p>
							</div>
						) : (
							<div className="space-y-4">
								{posts.map((post) => (
									<PostCard key={post.id} post={post} />
								))}
							</div>
						)}
					</div>
				)}

				{!hasSearched && (
					<section className="max-w-3xl rounded-3xl border border-white/10 bg-white/4 p-5 sm:p-6">
						<p className="mb-4 font-medium text-white/85">Popular tags</p>
						<div className="flex flex-wrap gap-2">
							{[
								"javascript",
								"react",
								"bug",
								"overengineering",
								"typescript",
								"css",
								"html",
								"python",
								"java",
								"git",
							].map((tag) => (
								<Button
									key={tag}
									variant="outline"
									size="sm"
									onClick={() => void handleTagSearch(tag)}
									className="rounded-full border-white/10 bg-white/4 text-white/75 hover:bg-white/10 hover:text-white"
								>
									#{tag}
								</Button>
							))}
						</div>
					</section>
				)}
			</div>
		</div>
	);
}
