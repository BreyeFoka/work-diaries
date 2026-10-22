"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "./ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "./ui/card";
import { Heart, MessageCircle, Eye } from "lucide-react";
import { client } from "@/utils/orpc";
import { toast } from "sonner";
import { cn, resolveMediaUrl } from "@/lib/utils";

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
		<Card className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:shadow-md">
			<CardHeader className="p-5 pb-3">
				<div className="flex items-start justify-between gap-3">
					<div className="flex min-w-0 flex-1 items-center gap-3">
						{post.author.image ? (
							<img
								src={post.author.image}
								alt={post.author.name}
								className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-slate-200 shadow-sm"
							/>
						) : (
							<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-slate-100 to-slate-200 font-semibold text-slate-700 text-sm ring-2 ring-slate-200 shadow-sm">
								{post.author.name.charAt(0).toUpperCase()}
							</div>
						)}
						<div className="min-w-0 flex-1">
							<p className="truncate font-medium text-slate-900 text-sm">
								{post.author.name}
							</p>
							<p className="text-slate-500 text-xs">
								{formatDate(post.createdAt)}
							</p>
						</div>
					</div>
					<span
						className="shrink-0 text-lg opacity-80 transition-transform duration-300 group-hover:scale-110"
						title={post.postType}
					>
						{getPostTypeEmoji(post.postType)}
					</span>
				</div>
			</CardHeader>

			<CardContent className="p-5 pt-0 space-y-3">
				<Link href={`/post/${post.id}`} className="block group/link">
					<h3 className="line-clamp-2 font-semibold text-base text-slate-900 leading-snug transition-colors group-hover/link:text-slate-700">
						{post.title}
					</h3>
				</Link>

				{post.content && (
					<p className="line-clamp-2 text-slate-600 text-sm leading-relaxed">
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
									className="relative aspect-video overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200 transition-all group-hover:ring-slate-300"
								>
									<img
										src={resolveMediaUrl(img.url)}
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
								className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 font-medium text-slate-600 text-xs transition-colors hover:bg-slate-200"
							>
								#{tag.name}
							</Link>
						))}
						{post.tags.length > 3 && (
							<span className="inline-flex items-center px-2.5 py-1 text-slate-500 text-xs">
								+{post.tags.length - 3}
							</span>
						)}
					</div>
				)}
			</CardContent>

			<CardFooter className="border-slate-200 border-t bg-slate-50/80 px-5 py-4">
				<div className="flex items-center gap-4 text-slate-500 text-sm">
					<button
						onClick={handleLike}
						className={cn(
							"flex items-center gap-1.5 transition-colors duration-200",
							isLiked ? "text-rose-500" : "hover:text-rose-500"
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
						<Link href={`/post/${post.id}#comments`} className="flex items-center gap-1.5 transition-colors hover:text-slate-700">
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
