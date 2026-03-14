"use client";
import { Eye, Heart, MessageSquare, Plus, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { authClient } from "@/lib/auth-client";

interface UserStats {
	totalPosts: number;
	totalReactions: number;
	totalComments: number;
	totalViews: number;
}

interface RecentPost {
	id: string;
	title: string;
	createdAt: string;
	reactionCount: number;
	commentCount: number;
	viewCount: number;
}

async function getUserStats(userId: string): Promise<UserStats> {
	try {
		const response = await fetch("http://localhost:3000/rpc/posts.list", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				authorId: userId,
				limit: 100,
			}),
		});

		if (!response.ok) {
			return {
				totalPosts: 0,
				totalReactions: 0,
				totalComments: 0,
				totalViews: 0,
			};
		}

		const data = await response.json();
		const posts = data.result?.data || [];

		return {
			totalPosts: posts.length,
			totalReactions: posts.reduce(
				(sum: number, post: any) => sum + (post.reactionCount || 0),
				0,
			),
			totalComments: posts.reduce(
				(sum: number, post: any) => sum + (post.commentCount || 0),
				0,
			),
			totalViews: posts.reduce(
				(sum: number, post: any) => sum + (post.viewCount || 0),
				0,
			),
		};
	} catch (error) {
		console.error("Error fetching user stats:", error);
		return {
			totalPosts: 0,
			totalReactions: 0,
			totalComments: 0,
			totalViews: 0,
		};
	}
}

async function getRecentPosts(userId: string): Promise<RecentPost[]> {
	try {
		const response = await fetch("http://localhost:3000/rpc/posts.list", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				authorId: userId,
				limit: 5,
				orderBy: "createdAt",
				orderDirection: "desc",
			}),
		});

		if (!response.ok) {
			return [];
		}

		const data = await response.json();
		return (data.result?.data || []).map((post: any) => ({
			id: post.id,
			title: post.title,
			createdAt: post.createdAt,
			reactionCount: post.reactionCount || 0,
			commentCount: post.commentCount || 0,
			viewCount: post.viewCount || 0,
		}));
	} catch (error) {
		console.error("Error fetching recent posts:", error);
		return [];
	}
}

export default function Dashboard({
	session,
}: {
	session: typeof authClient.$Infer.Session;
}) {
	const [stats, setStats] = useState<UserStats>({
		totalPosts: 0,
		totalReactions: 0,
		totalComments: 0,
		totalViews: 0,
	});
	const [recentPosts, setRecentPosts] = useState<RecentPost[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (session?.user?.id) {
			Promise.all([
				getUserStats(session.user.id),
				getRecentPosts(session.user.id),
			]).then(([userStats, posts]) => {
				setStats(userStats);
				setRecentPosts(posts);
				setLoading(false);
			});
		}
	}, [session?.user?.id]);

	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		const now = new Date();
		const diffMs = now.getTime() - date.getTime();
		const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

		if (diffDays === 0) return "Today";
		if (diffDays === 1) return "Yesterday";
		if (diffDays < 7) return `${diffDays} days ago`;
		return date.toLocaleDateString();
	};

	return (
		<div className="min-h-screen bg-white">
			<div className="container mx-auto px-4 py-8">
				<div className="mb-8 flex items-center justify-between">
					<div>
						<h1 className="font-bold text-4xl text-gray-900">Dashboard</h1>
						<p className="mt-2 text-gray-600">
							Welcome back, {session?.user?.name}!
						</p>
					</div>
					<Link href="/login">
						<Button className="bg-indigo-600 text-white hover:bg-indigo-700">
							<Plus className="mr-2 h-4 w-4" />
							Share New Post
						</Button>
					</Link>
				</div>

				{/* Stats Cards */}
				<div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
					<Card>
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="font-medium text-sm">Total Posts</CardTitle>
							<TrendingUp className="h-4 w-4 text-muted-foreground" />
						</CardHeader>
						<CardContent>
							<div className="font-bold text-2xl">
								{loading ? "..." : stats.totalPosts}
							</div>
							<p className="text-muted-foreground text-xs">
								Funny code moments shared
							</p>
						</CardContent>
					</Card>

					<Card>
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="font-medium text-sm">
								Total Upvotes
							</CardTitle>
							<Heart className="h-4 w-4 text-muted-foreground" />
						</CardHeader>
						<CardContent>
							<div className="font-bold text-2xl">
								{loading ? "..." : stats.totalReactions}
							</div>
							<p className="text-muted-foreground text-xs">
								Community appreciation
							</p>
						</CardContent>
					</Card>

					<Card>
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="font-medium text-sm">Comments</CardTitle>
							<MessageSquare className="h-4 w-4 text-muted-foreground" />
						</CardHeader>
						<CardContent>
							<div className="font-bold text-2xl">
								{loading ? "..." : stats.totalComments}
							</div>
							<p className="text-muted-foreground text-xs">
								Community discussions
							</p>
						</CardContent>
					</Card>

					<Card>
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="font-medium text-sm">Total Views</CardTitle>
							<Eye className="h-4 w-4 text-muted-foreground" />
						</CardHeader>
						<CardContent>
							<div className="font-bold text-2xl">
								{loading ? "..." : stats.totalViews}
							</div>
							<p className="text-muted-foreground text-xs">People reached</p>
						</CardContent>
					</Card>
				</div>

				{/* Recent Posts */}
				<Card>
					<CardHeader>
						<CardTitle>Recent Posts</CardTitle>
					</CardHeader>
					<CardContent>
						{loading ? (
							<p className="text-gray-600">Loading your posts...</p>
						) : recentPosts.length === 0 ? (
							<div className="py-8 text-center">
								<p className="mb-4 text-gray-600">
									You haven't shared any funny code moments yet!
								</p>
								<Link href="/login">
									<Button className="bg-indigo-600 text-white hover:bg-indigo-700">
										Share Your First Post
									</Button>
								</Link>
							</div>
						) : (
							<div className="space-y-4">
								{recentPosts.map((post) => (
									<div
										key={post.id}
										className="flex items-center justify-between rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50"
									>
										<div className="flex-1">
											<Link href={`/post/${post.id}`}>
												<h3 className="font-semibold text-gray-900 transition-colors hover:text-indigo-600">
													{post.title}
												</h3>
											</Link>
											<p className="mt-1 text-gray-600 text-sm">
												{formatDate(post.createdAt)}
											</p>
										</div>
										<div className="flex items-center gap-4 text-gray-600 text-sm">
											<div className="flex items-center gap-1">
												<Heart className="h-4 w-4" />
												<span>{post.reactionCount}</span>
											</div>
											<div className="flex items-center gap-1">
												<MessageSquare className="h-4 w-4" />
												<span>{post.commentCount}</span>
											</div>
											<div className="flex items-center gap-1">
												<Eye className="h-4 w-4" />
												<span>{post.viewCount}</span>
											</div>
										</div>
									</div>
								))}
							</div>
						)}
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
