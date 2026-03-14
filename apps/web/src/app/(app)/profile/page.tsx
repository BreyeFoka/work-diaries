"use client";

import { Edit } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PostCard } from "@/components/post-card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

interface User {
	id: string;
	name: string;
	email: string;
	image: string | null;
	bio?: string;
	joinedAt: Date;
}

interface UserStats {
	totalPosts: number;
	totalReactions: number;
	totalComments: number;
	totalViews: number;
}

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

async function getUserProfile(): Promise<User> {
	// Mock data - in a real app, this would fetch from an API
	return {
		id: "1",
		name: "John Developer",
		email: "john@example.com",
		image: null,
		bio: "Full-stack developer who loves sharing funny code moments and overengineered solutions.",
		joinedAt: new Date("2024-01-15"),
	};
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
	} catch (_error) {
		return {
			totalPosts: 0,
			totalReactions: 0,
			totalComments: 0,
			totalViews: 0,
		};
	}
}

async function getUserPosts(userId: string): Promise<Post[]> {
	try {
		const response = await fetch("http://localhost:3000/rpc/posts.list", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				authorId: userId,
				limit: 10,
				offset: 0,
			}),
		});

		if (!response.ok) {
			return [];
		}

		const data = await response.json();
		return data.result?.data || [];
	} catch (_error) {
		return [];
	}
}

export default function ProfilePage() {
	const [user, setUser] = useState<User | null>(null);
	const [stats, setStats] = useState<UserStats | null>(null);
	const [posts, setPosts] = useState<Post[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const loadProfile = async () => {
			try {
				const [userData, statsData, postsData] = await Promise.all([
					getUserProfile(),
					getUserStats("1"), // Mock user ID
					getUserPosts("1"),
				]);

				setUser(userData);
				setStats(statsData);
				setPosts(postsData);
			} catch (error) {
				console.error("Failed to load profile:", error);
			} finally {
				setLoading(false);
			}
		};

		loadProfile();
	}, []);

	if (loading) {
		return (
			<div className="min-h-screen bg-gray-50">
				<div className="container mx-auto max-w-2xl px-4 py-6">
					<div className="animate-pulse space-y-6">
						<div className="flex items-center space-x-4">
							<div className="h-20 w-20 rounded-full bg-gray-200" />
							<div className="space-y-2">
								<div className="h-6 w-32 rounded bg-gray-200" />
								<div className="h-4 w-24 rounded bg-gray-200" />
							</div>
						</div>
						<div className="grid grid-cols-2 gap-4 md:grid-cols-4">
							{[...Array(4)].map((_, i) => (
								<div key={i} className="h-20 rounded bg-gray-200" />
							))}
						</div>
					</div>
				</div>
			</div>
		);
	}

	if (!user) {
		return (
			<div className="flex min-h-screen items-center justify-center bg-gray-50">
				<div className="text-center">
					<h2 className="mb-2 font-semibold text-gray-900 text-xl">
						Profile not found
					</h2>
					<p className="text-gray-600">Unable to load profile information</p>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-gray-50">
			<div className="container mx-auto max-w-2xl px-4 py-6">
				{/* Profile Header */}
				<div className="mb-6 rounded-lg bg-white p-6">
					<div className="mb-4 flex items-start justify-between">
						<div className="flex items-center space-x-4">
							<Avatar className="h-20 w-20">
								<AvatarImage src={user.image || undefined} />
								<AvatarFallback className="text-2xl">
									{user.name
										.split(" ")
										.map((n) => n[0])
										.join("")}
								</AvatarFallback>
							</Avatar>
							<div>
								<h1 className="font-bold text-2xl text-gray-900">
									{user.name}
								</h1>
								<p className="text-gray-600">
									@{user.name.toLowerCase().replace(" ", "")}
								</p>
								<p className="text-gray-500 text-sm">
									Joined {user.joinedAt.toLocaleDateString()}
								</p>
							</div>
						</div>
						<Button variant="outline" size="sm">
							<Edit className="mr-2 h-4 w-4" />
							Edit Profile
						</Button>
					</div>

					{user.bio && <p className="mb-4 text-gray-700">{user.bio}</p>}

					{/* Stats */}
					{stats && (
						<div className="grid grid-cols-2 gap-4 md:grid-cols-4">
							<div className="text-center">
								<div className="font-bold text-2xl text-indigo-600">
									{stats.totalPosts}
								</div>
								<div className="text-gray-600 text-sm">Posts</div>
							</div>
							<div className="text-center">
								<div className="font-bold text-2xl text-red-600">
									{stats.totalReactions}
								</div>
								<div className="text-gray-600 text-sm">Reactions</div>
							</div>
							<div className="text-center">
								<div className="font-bold text-2xl text-blue-600">
									{stats.totalComments}
								</div>
								<div className="text-gray-600 text-sm">Comments</div>
							</div>
							<div className="text-center">
								<div className="font-bold text-2xl text-green-600">
									{stats.totalViews}
								</div>
								<div className="text-gray-600 text-sm">Views</div>
							</div>
						</div>
					)}
				</div>

				{/* Recent Posts */}
				<div className="space-y-4">
					<div className="flex items-center justify-between">
						<h2 className="font-semibold text-gray-900 text-xl">
							Recent Posts
						</h2>
						<Link href="/create">
							<Button
								size="sm"
								className="bg-indigo-600 text-white hover:bg-indigo-700"
							>
								Create Post
							</Button>
						</Link>
					</div>

					{posts.length === 0 ? (
						<div className="py-12 text-center">
							<div className="mb-4 text-6xl">📝</div>
							<h3 className="mb-2 font-semibold text-gray-900 text-xl">
								No posts yet
							</h3>
							<p className="mb-6 text-gray-600">
								Share your first funny code moment!
							</p>
							<Link href="/create">
								<Button className="bg-indigo-600 text-white hover:bg-indigo-700">
									Create Your First Post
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
		</div>
	);
}
