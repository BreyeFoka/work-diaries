import { image, post, postTag, reaction, tag } from "@Work-diaries/db";
import { and, desc, eq, ilike, inArray, sql } from "drizzle-orm";
import type { SQL } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { o, protectedProcedure, publicProcedure } from "../index";

const RETRYABLE_DB_ERROR_PATTERNS = [
	"fetch failed",
	"connecttimeouterror",
	"error connecting to database",
	"timeout",
	"econnreset",
];

function isRetryableDbError(error: unknown): boolean {
	if (!(error instanceof Error)) {
		return false;
	}

	const message = error.message.toLowerCase();
	if (RETRYABLE_DB_ERROR_PATTERNS.some((pattern) => message.includes(pattern))) {
		return true;
	}

	const cause = (error as Error & { cause?: unknown }).cause;
	if (cause instanceof Error) {
		const causeMessage = cause.message.toLowerCase();
		return RETRYABLE_DB_ERROR_PATTERNS.some((pattern) =>
			causeMessage.includes(pattern),
		);
	}

	return false;
}

async function withDbRetry<T>(
	operation: () => Promise<T>,
	maxAttempts: number = 3,
): Promise<T> {
	let lastError: unknown;

	for (let attempt = 1; attempt <= maxAttempts; attempt++) {
		try {
			return await operation();
		} catch (error) {
			lastError = error;
			if (!isRetryableDbError(error) || attempt === maxAttempts) {
				throw error;
			}

			const delayMs = attempt * 250;
			await new Promise((resolve) => setTimeout(resolve, delayMs));
		}
	}

	throw lastError;
}

// Input schemas
const createPostSchema = z.object({
	title: z.string().min(1).max(255),
	content: z.string().optional(),
	postType: z.enum(["screenshot", "snippet", "pr", "slack", "general"]),
	visibility: z.enum(["public", "private", "unlisted"]).default("public"),
	tags: z.array(z.string()).optional(),
	images: z
		.array(
			z.object({
				url: z.string(),
				filename: z.string(),
				originalName: z.string(),
				size: z.number(),
				mimetype: z.string(),
				alt: z.string().optional(),
			}),
		)
		.optional(),
});

const updatePostSchema = z.object({
	id: z.string(),
	title: z.string().min(1).max(255).optional(),
	content: z.string().optional(),
	visibility: z.enum(["public", "private", "unlisted"]).optional(),
	tags: z.array(z.string()).optional(),
});

const getPostsSchema = z.object({
	limit: z.number().min(1).max(100).default(20),
	offset: z.number().min(0).default(0),
	postType: z
		.enum(["screenshot", "snippet", "pr", "slack", "general"])
		.optional(),
	visibility: z.enum(["public", "private", "unlisted"]).optional(),
	authorId: z.string().optional(),
	tags: z.array(z.string()).optional(),
	search: z.string().optional(),
});

const getPostSchema = z.object({
	id: z.string(),
});

const deletePostSchema = z.object({
	id: z.string(),
});

// Router
export const postsRouter: any = o.router({
	// Create a new post
	create: protectedProcedure
		.input(createPostSchema)
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			// Create post
			const postId = nanoid();
			const [_newPost] = await context.db
				.insert(post)
				.values({
					id: postId,
					authorId: userId,
					title: input.title,
					content: input.content,
					postType: input.postType,
					visibility: input.visibility,
					moderationStatus: "approved",
					isRedacted: false,
					viewCount: 0,
					reactionCount: 0,
					commentCount: 0,
					isDeleted: false,
					createdAt: new Date(),
					updatedAt: new Date(),
				})
				.returning();

			// Add images if provided
			if (input.images && input.images.length > 0) {
				const imageRecords = input.images.map((img, index) => ({
					id: nanoid(),
					postId: postId,
					url: img.url,
					thumbnailUrl: img.url, // For now, use same URL as thumbnail
					alt: img.alt || img.originalName,
					width: null,
					height: null,
					fileSize: img.size,
					mimeType: img.mimetype,
					isRedacted: false,
					order: index,
					createdAt: new Date(),
				}));

				await context.db.insert(image).values(imageRecords);
			}

			// Add tags if provided
			if (input.tags && input.tags.length > 0) {
				// Find or create tags
				for (const tagName of input.tags) {
					const slug = tagName.toLowerCase().replace(/\s+/g, "-");

					// Check if tag exists
					const existingTag = await context.db.query.tag.findFirst({
						where: eq(tag.slug, slug),
					});

					let tagId: string;
					if (existingTag) {
						tagId = existingTag.id;
					} else {
						const [newTag] = await context.db
							.insert(tag)
							.values({
								id: nanoid(),
								name: tagName,
								slug: slug,
								postCount: 0,
								createdAt: new Date(),
							})
							.returning();
						if (!newTag) {
							throw new Error("Failed to create tag");
						}
						tagId = newTag.id;
					}

					// Link post to tag
					await context.db.insert(postTag).values({
						id: nanoid(),
						postId: postId,
						tagId: tagId,
						createdAt: new Date(),
					});

					// Increment tag post count
					await context.db
						.update(tag)
						.set({
							postCount: sql`${tag.postCount} + 1`,
						})
						.where(eq(tag.id, tagId));
				}
			}

			// Fetch complete post with relations
			const completePost = await context.db.query.post.findFirst({
				where: eq(post.id, postId),
				with: {
					author: true,
					images: true,
					tags: {
						with: {
							tag: true,
						},
					},
				},
			});

			return completePost;
		}),

	// Get posts list with filters
	list: publicProcedure
		.input(getPostsSchema)
		.handler(async ({ input, context }) => {
			const conditions: SQL[] = [];

			// Build where conditions
			if (input.postType) {
				conditions.push(eq(post.postType, input.postType));
			}

			if (input.visibility) {
				conditions.push(eq(post.visibility, input.visibility));
			} else {
				// Default to public posts only
				conditions.push(eq(post.visibility, "public"));
			}

			if (input.authorId) {
				conditions.push(eq(post.authorId, input.authorId));
			}

			// Only show approved, non-deleted posts
			conditions.push(eq(post.moderationStatus, "approved"));
			conditions.push(eq(post.isDeleted, false));

			// Search
			if (input.search) {
				conditions.push(
					sql`(${ilike(post.title, `%${input.search}%`)} OR ${ilike(post.content, `%${input.search}%`)})`,
				);
			}

			const posts = await withDbRetry(() =>
				context.db.query.post.findMany({
					where: and(...conditions),
					with: {
						author: {
							columns: {
								id: true,
								name: true,
								image: true,
							},
						},
						images: {
							limit: 1,
						},
						tags: {
							with: {
								tag: true,
							},
						},
					},
					orderBy: [desc(post.createdAt)],
					limit: input.limit,
					offset: input.offset,
				}),
			);
			let postsWithLikeStatus = posts.map((p) => ({ ...p, isLiked: false }));

			// Check user's reactions if logged in
			if (context.session?.user) {
				const userId = context.session.user.id;
				const postIds = posts.map((p) => p.id);

				if (postIds.length > 0) {
					const userReactions = await withDbRetry(() =>
						context.db.query.reaction.findMany({
							where: and(
								inArray(reaction.postId, postIds),
								eq(reaction.userId, userId),
							),
							columns: {
								postId: true,
							},
						}),
					);

					const likedPostIds = new Set(userReactions.map((r) => r.postId));
					postsWithLikeStatus = posts.map((p) => ({
						...p,
						isLiked: likedPostIds.has(p.id),
					}));
				}
			}

			// Filter by tags if provided
			if (input.tags && input.tags.length > 0) {
				const filteredPosts = postsWithLikeStatus.filter((p) =>
					input.tags?.some((tagSlug) =>
						p.tags.some((pt) => pt.tag.slug === tagSlug),
					),
				);
				return filteredPosts;
			}

			return postsWithLikeStatus;
		}),

	// Get single post by ID
	get: publicProcedure
		.input(getPostSchema)
		.handler(async ({ input, context }) => {
			const postData = await context.db.query.post.findFirst({
				where: and(eq(post.id, input.id), eq(post.isDeleted, false)),
				with: {
					author: {
						columns: {
							id: true,
							name: true,
							email: true,
							image: true,
						},
					},
					images: {
						orderBy: (images, { asc }) => [asc(images.order)],
					},
					tags: {
						with: {
							tag: true,
						},
					},
				},
			});

			if (!postData) {
				throw new Error("Post not found");
			}

			// Increment view count
			await context.db
				.update(post)
				.set({
					viewCount: sql`${post.viewCount} + 1`,
				})
				.where(eq(post.id, input.id));

			// Check if liked
			let isLiked = false;
			if (context.session?.user) {
				const r = await context.db.query.reaction.findFirst({
					where: and(
						eq(reaction.postId, input.id),
						eq(reaction.userId, context.session.user.id)
					),
				});
				isLiked = !!r;
			}

			return { ...postData, isLiked };
		}),

	// Update post
	update: protectedProcedure
		.input(updatePostSchema)
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			// Check if user owns the post
			const existingPost = await context.db.query.post.findFirst({
				where: eq(post.id, input.id),
			});

			if (!existingPost) {
				throw new Error("Post not found");
			}

			if (existingPost.authorId !== userId) {
				throw new Error("Unauthorized");
			}

			// Update post
			const updateData: any = {
				updatedAt: new Date(),
			};

			if (input.title) updateData.title = input.title;
			if (input.content !== undefined) updateData.content = input.content;
			if (input.visibility) updateData.visibility = input.visibility;

			// Update tags if provided
			if (input.tags) {
				// Add new tags
				for (const tagName of input.tags) {
					const slug = tagName.toLowerCase().replace(/\s+/g, "-");

					// Check if tag exists
					const existingTag = await context.db.query.tag.findFirst({
						where: eq(tag.slug, slug),
					});

					let tagId: string;
					if (existingTag) {
						tagId = existingTag.id;
					} else {
						const [newTag] = await context.db
							.insert(tag)
							.values({
								id: nanoid(),
								name: tagName,
								slug: slug,
								postCount: 0,
								createdAt: new Date(),
							})
							.returning();
						if (!newTag) {
							throw new Error("Failed to create tag");
						}
						tagId = newTag.id;
					}

					// Link post to tag
					await context.db.insert(postTag).values({
						id: nanoid(),
						postId: input.id,
						tagId: tagId,
						createdAt: new Date(),
					});
				}
			}

			// Return updated post
			const updatedPost = await context.db.query.post.findFirst({
				where: eq(post.id, input.id),
				with: {
					author: true,
					images: true,
					tags: {
						with: {
							tag: true,
						},
					},
				},
			});

			return updatedPost;
		}),

	// Soft delete post
	delete: protectedProcedure
		.input(deletePostSchema)
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			// Check if user owns the post
			const existingPost = await context.db.query.post.findFirst({
				where: eq(post.id, input.id),
			});

			if (!existingPost) {
				throw new Error("Post not found");
			}

			if (existingPost.authorId !== userId) {
				throw new Error("Unauthorized");
			}

			// Soft delete
			await context.db
				.update(post)
				.set({
					isDeleted: true,
					deletedAt: new Date(),
					updatedAt: new Date(),
				})
				.where(eq(post.id, input.id));

			return { success: true };
		}),
});
