"use client";

import { Heart, MessageCircle, Share2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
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
	createdAt: string;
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

async function getPost(id: string): Promise<Post | null> {
	try {
		const result = await client.posts.get({ id });
		return result;
	} catch (error) {
		console.error("Error fetching post:", error);
		return null;
	}
}

export default function PostDetailPage() {
	const params = useParams();
	const id = params.id as string;
	const [post, setPost] = useState<Post | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (id) {
			getPost(id).then((fetchedPost) => {
				setPost(fetchedPost);
				setLoading(false);
			});
		}
	}, [id]);

	if (loading) {
		return (
			<div className="min-h-screen">
				<div className="container mx-auto max-w-3xl px-3 py-4 sm:px-4 sm:py-6">
					<div className="animate-pulse">
						<div className="mb-4 h-10 w-24 rounded-lg bg-gray-800" />
						<div className="overflow-hidden rounded-xl border border-gray-800 bg-gray-900 p-6">
							<div className="mb-4 flex items-center gap-3">
								<div className="h-12 w-12 shrink-0 rounded-full bg-gray-800" />
								<div className="flex-1">
									<div className="mb-2 h-4 w-32 rounded bg-gray-800" />
									<div className="h-3 w-24 rounded bg-gray-800" />
								</div>
							</div>
							<div className="space-y-3">
								<div className="h-8 w-3/4 rounded bg-gray-800" />
								<div className="h-4 rounded bg-gray-800" />
								<div className="h-4 w-5/6 rounded bg-gray-800" />
								<div className="mt-4 h-64 rounded-lg bg-gray-800" />
							</div>
						</div>
					</div>
				</div>
			</div>
		);
	}

	if (!post) {
		return (
			<div className="min-h-screen">
				<div className="container mx-auto max-w-3xl px-3 py-4 sm:px-4 sm:py-6">
					<Link href="/feed">
						<Button variant="outline" className="mb-4">
							← Back
						</Button>
					</Link>
					<div className="rounded-xl border border-gray-800 bg-gray-900 p-8 text-center shadow-sm sm:p-12">
						<div className="mb-4 text-5xl sm:text-6xl">😕</div>
						<h1 className="mb-2 font-bold text-2xl text-white sm:text-3xl">
							Post Not Found
						</h1>
						<p className="mb-6 text-gray-400">
							This post doesn't exist or has been deleted.
						</p>
						<Link href="/feed">
							<Button className="bg-primary text-white shadow-sm hover:bg-primary/90">
								Go to Feed
							</Button>
						</Link>
					</div>
				</div>
			</div>
		);
	}

	const formatDate = (date: string | Date) => {
		const d = new Date(date);
		return d.toLocaleDateString("en-US", {
			year: "numeric",
			month: "long",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		});
	};

	const getPostTypeLabel = (type: string) => {
		const labels: Record<string, string> = {
			screenshot: "Screenshot",
			snippet: "Code Snippet",
			pr: "Pull Request",
			slack: "Slack Message",
		};
		return labels[type] || "Post";
	};

	return (
		<div className="min-h-screen pb-20 md:pb-8">
			<div className="container mx-auto max-w-3xl px-3 py-4 sm:px-4 sm:py-6">
				<Link href="/feed">
					<Button variant="outline" className="mb-4 transition-all hover:shadow-sm">
						← Back
					</Button>
				</Link>
				<article className="overflow-hidden rounded-xl border border-gray-800 bg-gray-900/80 shadow-sm backdrop-blur-sm transition-shadow hover:shadow-md">
					{/* Header */}
					<div className="border-b border-gray-800 p-6">
						<div className="mb-4 flex items-center gap-3">
							{post.author?.image ? (
								<img
									src={post.author.image}
									alt={post.author.name}
									className="h-12 w-12 rounded-full ring-2 ring-gray-800"
								/>
							) : (
								<div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary/30 to-primary/10">
									<span className="font-semibold text-primary text-lg">
										{post.author?.name?.charAt(0).toUpperCase()}
									</span>
								</div>
							)}
							<div className="flex-1">
								<p className="font-semibold text-white">
									{post.author?.name}
								</p>
								<div className="flex items-center gap-2 text-gray-400 text-sm">
									<span className="rounded-full bg-gray-800 px-2 py-0.5 text-xs">
										{getPostTypeLabel(post.postType)}
									</span>
									<span>•</span>
									<span>{formatDate(post.createdAt)}</span>
								</div>
							</div>
						</div>
					</div>

					{/* Content */}
					<div className="space-y-4 p-6">
						<h1 className="font-bold text-2xl text-white sm:text-3xl">{post.title}</h1>

						{post.content && (
							<p className="whitespace-pre-wrap text-gray-300 leading-relaxed">
								{post.content}
							</p>
						)}

						{post.images && post.images.length > 0 && (
							<div className="my-6 overflow-hidden rounded-lg border border-gray-800 bg-gray-800">
								<img
									src={post.images[0].url}
									alt={post.images[0].alt || "Post image"}
									className="h-auto w-full object-cover transition-transform hover:scale-105"
								/>
							</div>
						)}

						{post.tags && post.tags.length > 0 && (
							<div className="flex flex-wrap gap-2 pt-4">
								{post.tags.map((tagRelation: any) => (
									<span
										key={tagRelation.tag.id}
										className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 font-medium text-primary text-sm transition-colors hover:bg-primary/20"
									>
										#{tagRelation.tag.name}
									</span>
								))}
							</div>
						)}
					</div>

					{/* Stats */}
					<div className="border-t border-gray-800 bg-gray-900/50 px-6 py-4">
						<div className="flex items-center gap-6 text-gray-400 text-sm">
							<div className="flex items-center gap-2">
								<Heart className="h-4 w-4" />
								<span>{post.reactionCount || 0}</span>
							</div>
							<div className="flex items-center gap-2">
								<MessageCircle className="h-4 w-4" />
								<span>{post.commentCount || 0}</span>
							</div>
							<div className="flex items-center gap-2">
								<Share2 className="h-4 w-4" />
								<span>{post.viewCount || 0}</span>
							</div>
						</div>
					</div>

					{/* Actions */}
					<div className="flex gap-3 border-t border-gray-800 px-6 py-4">
						<Button
							variant="outline"
							className="flex-1 transition-all hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30"
						>
							<Heart className="mr-2 h-4 w-4" />
							Upvote
						</Button>
						<Button
							variant="outline"
							className="flex-1 transition-all hover:bg-blue-500/10 hover:text-blue-400 hover:border-blue-500/30"
						>
							<MessageCircle className="mr-2 h-4 w-4" />
							Comment
						</Button>
						<Button
							variant="outline"
							className="flex-1 transition-all hover:bg-green-500/10 hover:text-green-400 hover:border-green-500/30"
						>
							<Share2 className="mr-2 h-4 w-4" />
							Share
						</Button>
					</div>
				</article>
			</div>
		</div>
	);
}
