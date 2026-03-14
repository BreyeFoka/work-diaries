"use client";

import { Eye, Heart, MessageCircle, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { authClient } from "@/lib/auth-client";

interface Activity {
	id: string;
	type: "like" | "comment" | "follow" | "view";
	user: {
		id: string;
		name: string;
		image: string | null;
	};
	post?: {
		id: string;
		title: string;
	};
	createdAt: Date;
}

async function getActivity(): Promise<Activity[]> {
	// Mock data for now - in a real app, this would fetch from an API
	return [
		{
			id: "1",
			type: "like",
			user: {
				id: "1",
				name: "Sarah Chen",
				image: null,
			},
			post: {
				id: "1",
				title: "When you accidentally commit to main...",
			},
			createdAt: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
		},
		{
			id: "2",
			type: "comment",
			user: {
				id: "2",
				name: "Mike Johnson",
				image: null,
			},
			post: {
				id: "2",
				title: "My most ridiculous CSS hack",
			},
			createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
		},
		{
			id: "3",
			type: "follow",
			user: {
				id: "3",
				name: "Alex Rodriguez",
				image: null,
			},
			createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 hours ago
		},
	];
}

function formatTimeAgo(date: Date): string {
	const now = new Date();
	const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

	if (diffInSeconds < 60) return `${diffInSeconds}s`;
	if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
	if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
	return `${Math.floor(diffInSeconds / 86400)}d`;
}

function ActivityIcon({ type }: { type: Activity["type"] }) {
	switch (type) {
		case "like":
			return <Heart className="h-4 w-4 text-red-500" />;
		case "comment":
			return <MessageCircle className="h-4 w-4 text-blue-500" />;
		case "follow":
			return <UserPlus className="h-4 w-4 text-green-500" />;
		case "view":
			return <Eye className="h-4 w-4 text-gray-500" />;
	}
}

function ActivityMessage({ activity }: { activity: Activity }) {
	switch (activity.type) {
		case "like":
			return (
				<span>
					<strong>{activity.user.name}</strong> liked your post{" "}
				<Link
					href={`/post/${activity.post?.id}`}
					className="text-primary hover:underline"
					>
						"{activity.post?.title}"
					</Link>
				</span>
			);
		case "comment":
			return (
				<span>
					<strong>{activity.user.name}</strong> commented on your post{" "}
					<Link
						href={`/post/${activity.post?.id}`}
						className="text-indigo-600 hover:underline"
					>
						"{activity.post?.title}"
					</Link>
				</span>
			);
		case "follow":
			return (
				<span>
					<strong>{activity.user.name}</strong> started following you
				</span>
			);
		case "view":
			return (
				<span>
					<strong>{activity.user.name}</strong> viewed your post{" "}
					<Link
						href={`/post/${activity.post?.id}`}
						className="text-indigo-600 hover:underline"
					>
						"{activity.post?.title}"
					</Link>
				</span>
			);
	}
}

export default function ActivityPage() {
	const router = useRouter();
	const [activities, setActivities] = useState<Activity[]>([]);
	const [loading, setLoading] = useState(true);
	const { data: session, isPending } = authClient.useSession();

	useEffect(() => {
		if (!isPending && !session) {
			router.push("/login");
			return;
		}
		if (session) {
			getActivity().then((data) => {
				setActivities(data);
				setLoading(false);
			});
		}
	}, [session, isPending, router]);

	if (isPending) {
		return (
			<div className="flex min-h-screen items-center justify-center bg-gray-950">
				<div className="text-center">
					<div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
					<p className="text-gray-400">Loading...</p>
				</div>
			</div>
		);
	}

	if (!session) {
		return null;
	}

	return (
		<div className="min-h-screen bg-gray-950">
			<div className="container mx-auto max-w-2xl px-4 py-6">
				{/* Header */}
				<div className="mb-6">
					<h1 className="font-bold text-2xl text-white">Activity</h1>
					<p className="text-gray-400">See what's happening with your posts</p>
				</div>

				{/* Activity Feed */}
				{loading ? (
					<div className="space-y-4">
						{[...Array(5)].map((_, i) => (
							<Card key={`loading-skeleton-${i}`} className="animate-pulse bg-gray-900/50 border-gray-800">
								<CardContent className="p-4">
									<div className="flex items-center space-x-3">
										<div className="h-10 w-10 rounded-full bg-gray-800" />
										<div className="flex-1">
											<div className="mb-2 h-4 w-3/4 rounded bg-gray-800" />
											<div className="h-3 w-1/4 rounded bg-gray-800" />
										</div>
									</div>
								</CardContent>
							</Card>
						))}
					</div>
				) : activities.length === 0 ? (
					<div className="py-12 text-center">
						<div className="mb-4 text-6xl">📭</div>
						<h3 className="mb-2 font-semibold text-white text-xl">
							No activity yet
						</h3>
						<p className="text-gray-400">
							When people interact with your posts, you'll see it here
						</p>
					</div>
				) : (
					<div className="space-y-3">
						{activities.map((activity) => (
							<Card
								key={activity.id}
								className="transition-shadow hover:shadow-md bg-gray-900/80 border-gray-800"
							>
								<CardContent className="p-4">
									<div className="flex items-start space-x-3">
										<Avatar className="h-10 w-10">
											<AvatarImage src={activity.user.image || undefined} />
											<AvatarFallback>
												{activity.user.name
													.split(" ")
													.map((n) => n[0])
													.join("")}
											</AvatarFallback>
										</Avatar>

											<div className="min-w-0 flex-1">
												<div className="mb-1 flex items-center space-x-2">
													<ActivityIcon type={activity.type} />
													<p className="text-white text-sm">
														<ActivityMessage activity={activity} />
													</p>
												</div>
												<p className="text-gray-500 text-xs">
												{formatTimeAgo(activity.createdAt)}
											</p>
										</div>
									</div>
								</CardContent>
							</Card>
						))}
					</div>
				)}
			</div>
		</div>
	);
}
