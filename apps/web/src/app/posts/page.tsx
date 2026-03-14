"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PostCard } from "@/components/post-card";
import { Button } from "@/components/ui/button";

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
		const response = await fetch("http://localhost:3000/rpc/posts.list", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				limit: 20,
				offset: 0,
				visibility: "public",
			}),
		});

		if (!response.ok) {
			console.error("Failed to fetch posts:", response.status);
			return [];
		}

		const data = await response.json();
		return data.result?.data || [];
	} catch (error) {
		console.error("Error fetching posts:", error);
		return [];
	}
}

export default function PostsPage() {
	const [posts, setPosts] = useState<Post[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		getPosts().then((fetchedPosts) => {
			setPosts(fetchedPosts);
			setLoading(false);
		});
	}, []);

	return (
		<div className="min-h-screen bg-white">
			<div className="container mx-auto px-4 py-8">
				<div className="mb-8 flex items-center justify-between">
					<h1 className="font-bold text-4xl text-gray-900">Funny Code Posts</h1>
					<Link href="/login">
						<Button className="bg-indigo-600 text-white hover:bg-indigo-700">
							Share Your Code
						</Button>
					</Link>
				</div>

				{loading ? (
					<div className="py-12 text-center">
						<p className="text-gray-600">Loading posts...</p>
					</div>
				) : posts.length === 0 ? (
					<div className="py-12 text-center">
						<p className="mb-4 text-gray-600 text-lg">
							No posts yet. Be the first to share!
						</p>
						<Link href="/login">
							<Button className="bg-indigo-600 text-white hover:bg-indigo-700">
								Share Your First Post
							</Button>
						</Link>
					</div>
				) : (
					<div className="grid gap-6">
						{posts.map((post) => (
							<PostCard key={post.id} post={post} />
						))}
					</div>
				)}
			</div>
		</div>
	);
}
