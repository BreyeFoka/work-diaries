"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "./ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "./ui/card";
import { Heart, MessageCircle, Eye } from "lucide-react";
import { client } from "@/utils/orpc";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface PostCardProps {
	post: {
		id: string;
		title: string;
		content: string | null;
		postType: string;
		viewCount: number;
		reactionCount: number;
		commentCount: number;
		createdAt: Date;
		isLiked?: boolean;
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
	};
}

export function RefinedPostCard({ post }: PostCardProps) {
	const [isLiked, setIsLiked] = useState(post.isLiked || false);
	const [reactionCount, setReactionCount] = useState(post.reactionCount);
	const [isAnimating, setIsAnimating] = useState(false);

	const formatDate = (date: Date) => {
		const now = new Date();
		const diffMs = now.getTime() - new Date(date).getTime();
		const diffMins = Math.floor(diffMs / 60000);
		const diffHours = Math.floor(diffMs / 3600000);
		const diffDays = Math.floor(diffMs / 86400000);

		if (diffMins < 60) return `${diffMins}m`;
		if (diffHours < 24) return `${diffHours}h`;
		if (diffDays < 7) return `${diffDays}d`;
		return new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" });
	};

	const getPostTypeEmoji = (type: string) => {
		const emojis = {
			screenshot: "📸",
			snippet: "💻",
			pr: "🔀",
			slack: "💬",
			general: "📝"
		};
		return emojis[type as keyof typeof emojis] || "📝";
	};

	const handleLike = async () => {
		// Optimistic update
		const newLikedState = !isLiked;
		setIsLiked(newLikedState);
		setReactionCount((prev) => (newLikedState ? prev + 1 : prev - 1));
		setIsAnimating(true);
		setTimeout(() => setIsAnimating(false), 300);

		try {
			if (newLikedState) {
				await client.reactions.add({ postId: post.id, emoji: "❤️" });
			} else {
				await client.reactions.remove({ postId: post.id, emoji: "❤️" });
			}
		} catch (error) {
			// Revert on error
			setIsLiked(!newLikedState);
			setReactionCount((prev) => (newLikedState ? prev - 1 : prev + 1));
			toast.error("Failed to update reaction");
		}
	};

	return (
		<Card className="group overflow-hidden border-gray-800 bg-gray-900/80 backdrop-blur-sm transition-all duration-300 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10">
			<CardHeader className="p-5 pb-3">
				<div className="flex items-start justify-between gap-3">
					<div className="flex min-w-0 flex-1 items-center gap-3">
						{post.author.image ? (
							<img
								src={post.author.image}
								alt={post.author.name}
								className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-gray-800 shadow-sm"
							/>
						) : (
							<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/30 to-primary/10 font-semibold text-primary text-sm ring-2 ring-gray-800 shadow-sm">
								{post.author.name.charAt(0).toUpperCase()}
							</div>
						)}
						<div className="min-w-0 flex-1">
							<p className="truncate font-medium text-white text-sm">
								{post.author.name}
							</p>
							<p className="text-gray-500 text-xs">
								{formatDate(post.createdAt)}
							</p>
						</div>
					</div>
					<span
						className="shrink-0 text-lg transition-transform group-hover:scale-110 duration-300"
						title={post.postType}
					>
						{getPostTypeEmoji(post.postType)}
					</span>
				</div>
			</CardHeader>

			<CardContent className="p-5 pt-0 space-y-3">
				<Link href={`/post/${post.id}`} className="block group/link">
					<h3 className="font-semibold text-white text-base leading-snug group-hover/link:text-primary transition-colors line-clamp-2">
						{post.title}
					</h3>
				</Link>

				{post.content && (
					<p className="text-gray-400 text-sm leading-relaxed line-clamp-2">
						{post.content}
					</p>
				)}

				{/* Images */}
				{post.images && post.images.length > 0 && (
					<Link href={`/post/${post.id}`} className="block">
						<div className={`grid gap-2 ${post.images.length > 1 ? 'grid-cols-2' : ''}`}>
							{post.images.slice(0, 4).map((img, idx) => (
								<div
									key={img.id}
									className="relative aspect-video overflow-hidden rounded-xl bg-gray-800 group-hover:ring-2 ring-primary/20 transition-all"
								>
									<img
										src={img.url}
										alt={img.alt || post.title}
										className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
										loading="lazy"
									/>
									{idx === 3 && post.images && post.images.length > 4 && (
										<div className="absolute inset-0 flex items-center justify-center bg-black/70 text-white font-semibold text-lg">
											+{post.images.length - 4}
										</div>
									)}
								</div>
							))}
						</div>
					</Link>
				)}

				{/* Tags */}
				{post.tags && post.tags.length > 0 && (
					<div className="flex flex-wrap gap-1.5">
						{post.tags.slice(0, 3).map(({ tag }) => (
							<Link
								key={tag.id}
								href={`/tag/${tag.slug}` as any}
								className="inline-flex items-center px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-colors"
							>
								#{tag.name}
							</Link>
						))}
						{post.tags.length > 3 && (
							<span className="inline-flex items-center px-2.5 py-1 text-gray-500 text-xs">
								+{post.tags.length - 3}
							</span>
						)}
					</div>
				)}
			</CardContent>

			<CardFooter className="px-5 py-4 border-t border-gray-800 bg-gray-900/50">
				<div className="flex items-center gap-4 text-gray-500 text-sm">
					<button
						onClick={handleLike}
						className={cn(
							"flex items-center gap-1.5 transition-colors duration-200",
							isLiked ? "text-red-500" : "hover:text-red-500"
						)}
					>
						<Heart
							className={cn(
								"w-4 h-4 transition-transform duration-300",
								isLiked && "fill-current",
								isAnimating && "scale-125"
							)}
						/>
						<span className="font-medium">{reactionCount}</span>
					</button>
					<Link href={`/post/${post.id}#comments`} className="flex items-center gap-1.5 hover:text-primary transition-colors">
						<MessageCircle className="w-4 h-4" />
						<span className="font-medium">{post.commentCount}</span>
					</Link>
					<div className="flex items-center gap-1.5">
						<Eye className="w-4 h-4" />
						<span className="font-medium">{post.viewCount}</span>
					</div>
				</div>
			</CardFooter>
		</Card>
	);
}
