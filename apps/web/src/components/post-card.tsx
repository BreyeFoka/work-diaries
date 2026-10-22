"use client";

import Link from "next/link";
import { Button } from "./ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "./ui/card";
import { resolveMediaUrl } from "@/lib/utils";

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

export function PostCard({ post }: PostCardProps) {
	const formatDate = (date: Date) => {
		const now = new Date();
		const diffMs = now.getTime() - new Date(date).getTime();
		const diffMins = Math.floor(diffMs / 60000);
		const diffHours = Math.floor(diffMs / 3600000);
		const diffDays = Math.floor(diffMs / 86400000);

		if (diffMins < 60) return `${diffMins}m ago`;
		if (diffHours < 24) return `${diffHours}h ago`;
		if (diffDays < 7) return `${diffDays}d ago`;
		return new Date(date).toLocaleDateString();
	};

	const getPostTypeEmoji = (type: string) => {
		switch (type) {
			case "screenshot":
				return "📸";
			case "snippet":
				return "💻";
			case "pr":
				return "🔀";
			case "slack":
				return "💬";
			default:
				return "📝";
		}
	};

	return (
		<Card className="group overflow-hidden border-border/50 transition-all duration-200 hover:border-primary/30 hover:shadow-md">
			<CardHeader className="p-4 pb-3 sm:p-5">
				<div className="flex items-start justify-between gap-3">
					<div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
						{post.author.image ? (
							<img
								src={post.author.image}
								alt={post.author.name}
								className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-border sm:h-10 sm:w-10"
							/>
						) : (
							<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary ring-2 ring-border sm:h-10 sm:w-10">
								{post.author.name.charAt(0).toUpperCase()}
							</div>
						)}
						<div className="min-w-0 flex-1">
							<p className="truncate font-semibold text-foreground text-sm">
								{post.author.name}
							</p>
							<p className="text-muted-foreground text-xs">
								{formatDate(post.createdAt)}
							</p>
						</div>
					</div>
					<span
						className="shrink-0 text-lg opacity-80 sm:text-xl"
						title={post.postType}
					>
						{getPostTypeEmoji(post.postType)}
					</span>
				</div>
			</CardHeader>

			<CardContent className="space-y-3 p-4 pt-0 sm:p-5">
				<Link href={`/post/${post.id}`} className="block">
					<h3 className="line-clamp-2 font-semibold text-base text-foreground transition-colors hover:text-primary sm:text-lg">
						{post.title}
					</h3>
				</Link>

				{post.content && (
					<p className="line-clamp-3 leading-relaxed text-muted-foreground text-sm">
						{post.content}
					</p>
				)}

				{post.images && post.images.length > 0 && (
					<div className="overflow-hidden rounded-lg border border-border/50">
						<img
							src={resolveMediaUrl(post.images[0].thumbnailUrl || post.images[0].url)}
							alt={post.images[0].alt || "Post image"}
							className="h-48 w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
						/>
					</div>
				)}

				{post.tags && post.tags.length > 0 && (
					<div className="flex flex-wrap gap-1.5">
						{post.tags.map((tagRelation) => {
							const tagUrl = `/tags/${tagRelation.tag.slug}`;
							return (
								<Link
									key={tagRelation.tag.id}
									href={tagUrl as any}
									className="inline-flex items-center rounded-md bg-primary/10 px-2 py-0.5 font-medium text-primary text-xs transition-colors hover:bg-primary/20"
								>
									#{tagRelation.tag.name}
								</Link>
							);
						})}
					</div>
				)}
			</CardContent>

			<CardFooter className="border-border/40 border-t bg-accent/20 px-4 py-3 sm:px-5">
				<div className="flex w-full items-center justify-between text-muted-foreground text-sm">
					<div className="flex items-center gap-4">
						<span className="flex items-center gap-1.5 transition-colors hover:text-foreground">
							<span className="text-base">👀</span>
							{post.viewCount}
						</span>
						<span className="flex items-center gap-1.5 transition-colors hover:text-foreground">
							<span className="text-base">❤️</span>
							{post.reactionCount}
						</span>
						<span className="flex items-center gap-1.5 transition-colors hover:text-foreground">
							<span className="text-base">💬</span>
							{post.commentCount}
						</span>
					</div>
					<Link href={`/post/${post.id}`}>
						<Button variant="ghost" size="sm" className="text-primary hover:text-primary">
							View
						</Button>
					</Link>
				</div>
			</CardFooter>
		</Card>
	);
}
