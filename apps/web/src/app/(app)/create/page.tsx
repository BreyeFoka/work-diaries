"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CreatePostForm } from "@/components/create-post-form";
import { authClient } from "@/lib/auth-client";
import { client } from "@/utils/orpc";

interface UploadedFile {
	id: string;
	file: File;
	url: string;
	name: string;
	size: number;
	type: string;
}

export default function CreatePostPage() {
	const router = useRouter();
	const [loading, setLoading] = useState(false);
	const { data: session, isPending } = authClient.useSession();

	useEffect(() => {
		if (!isPending && !session) {
			router.push("/login");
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

	const handleSubmit = async (data: {
		title: string;
		content: string;
		postType: "screenshot" | "snippet" | "pr" | "slack" | "general";
		visibility: "public" | "private" | "unlisted";
		tags: string[];
		images: UploadedFile[];
	}) => {
		setLoading(true);
		try {
			const result = await client.posts.create({
				title: data.title,
				content: data.content || undefined,
				postType: data.postType,
				visibility: data.visibility,
				tags: data.tags.length > 0 ? data.tags : undefined,
				images:
					data.images.length > 0
						? data.images.map((img) => ({
								url: img.url,
								filename: img.name,
								originalName: img.name,
								size: img.size,
								mimetype: img.type,
							}))
						: undefined,
			});

			router.push(`/post/${result.id}`);
		} catch (error) {
			console.error("Error creating post:", error);
			alert("Failed to create post. Please try again.");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="min-h-screen pb-20 md:pb-8">
			<div className="container mx-auto max-w-2xl px-3 py-4 sm:px-4 sm:py-6">
				<div className="mb-4 sm:mb-6">
					<h1 className="mb-1 font-bold text-2xl text-white sm:mb-2 sm:text-3xl">
						Create Post
					</h1>
					<p className="text-gray-400 text-sm sm:text-base">
						Share your funniest code moment
					</p>
				</div>
				<CreatePostForm onSubmit={handleSubmit} isLoading={loading} />
			</div>
		</div>
	);
}
