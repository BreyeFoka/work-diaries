"use client";

import { Search } from "lucide-react";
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

	return (
		<div className="min-h-screen pb-20 md:pb-8">
			<div className="container mx-auto max-w-2xl px-3 py-4 sm:px-4 sm:py-6">
				{/* Header */}
				<div className="mb-4 sm:mb-6">
					<h1 className="mb-4 font-bold text-2xl text-white sm:text-3xl">
						Search
					</h1>

					{/* Search Input */}
					<div className="flex gap-2">
						<div className="relative flex-1">
							<Search className="-translate-y-1/2 absolute top-1/2 left-3 h-4 w-4 transform text-gray-400" />
							<Input
								placeholder="Search posts, tags, or users..."
								value={query}
								onChange={(e) => setQuery(e.target.value)}
								onKeyPress={handleKeyPress}
								className="pl-10"
							/>
						</div>
						<Button
							onClick={handleSearch}
							disabled={loading || !query.trim()}
							className="bg-indigo-600 text-white hover:bg-indigo-700"
						>
							{loading ? "Searching..." : "Search"}
						</Button>
					</div>
				</div>

				{/* Results */}
				{hasSearched && (
					<div className="space-y-4">
						<div className="flex items-center justify-between">
							<h2 className="font-semibold text-gray-900 text-lg">
								{loading
									? "Searching..."
									: `Results${posts.length > 0 ? ` (${posts.length})` : ""}`}
							</h2>
						</div>

						{loading ? (
							<div className="space-y-4">
								{[...Array(3)].map((_, i) => (
									<div
										key={i}
										className="animate-pulse rounded-lg bg-white p-6"
									>
										<div className="mb-4 flex items-center space-x-3">
											<div className="h-10 w-10 rounded-full bg-gray-200" />
											<div className="flex-1">
												<div className="mb-2 h-4 w-1/4 rounded bg-gray-200" />
												<div className="h-3 w-1/6 rounded bg-gray-200" />
											</div>
										</div>
										<div className="space-y-2">
											<div className="h-4 rounded bg-gray-200" />
											<div className="h-4 w-3/4 rounded bg-gray-200" />
										</div>
									</div>
								))}
							</div>
						) : posts.length === 0 ? (
							<div className="py-12 text-center">
								<div className="mb-4 text-6xl">🔍</div>
								<h3 className="mb-2 font-semibold text-gray-900 text-xl">
									No results found
								</h3>
								<p className="text-gray-600">
									Try different keywords or check your spelling
								</p>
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

				{/* Popular Tags */}
				{!hasSearched && (
					<div className="space-y-4">
						<h2 className="font-semibold text-gray-900 text-lg">
							Popular Tags
						</h2>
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
									onClick={() => {
										setQuery(tag);
										handleSearch();
									}}
									className="text-gray-600 hover:text-gray-900"
								>
									#{tag}
								</Button>
							))}
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
