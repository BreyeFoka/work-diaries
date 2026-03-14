import { comment, post } from "@Work-diaries/db";
import { and, desc, eq, sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { o, protectedProcedure, publicProcedure } from "../index";

// Input schemas
const createCommentSchema = z.object({
	postId: z.string(),
	content: z.string().min(1),
	parentId: z.string().optional(),
});

const updateCommentSchema = z.object({
	id: z.string(),
	content: z.string().min(1),
});

const deleteCommentSchema = z.object({
	id: z.string(),
});

const getCommentsSchema = z.object({
	postId: z.string(),
});

// Router
export const commentsRouter: any = o.router({
	// Create a comment
	create: protectedProcedure
		.input(createCommentSchema)
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			// Create comment
			const [newComment] = await context.db
				.insert(comment)
				.values({
					id: nanoid(),
					postId: input.postId,
					authorId: userId,
					parentId: input.parentId || null,
					content: input.content,
					reactionCount: 0,
					isDeleted: false,
					createdAt: new Date(),
					updatedAt: new Date(),
				})
				.returning();

			if (!newComment) {
				throw new Error("Failed to create comment");
			}

			// Increment post comment count
			await context.db
				.update(post)
				.set({
					commentCount: sql`${post.commentCount} + 1`,
				})
				.where(eq(post.id, input.postId));

			// Fetch complete comment with author
			const completeComment = await context.db.query.comment.findFirst({
				where: eq(comment.id, newComment.id),
				with: {
					author: {
						columns: {
							id: true,
							name: true,
							image: true,
						},
					},
				},
			});

			return completeComment;
		}),

	// Get comments for a post
	list: publicProcedure
		.input(getCommentsSchema)
		.handler(async ({ input, context }) => {
			const comments = await context.db.query.comment.findMany({
				where: and(
					eq(comment.postId, input.postId),
					eq(comment.isDeleted, false),
				),
				with: {
					author: {
						columns: {
							id: true,
							name: true,
							image: true,
						},
					},
					replies: {
						where: eq(comment.isDeleted, false),
						with: {
							author: {
								columns: {
									id: true,
									name: true,
									image: true,
								},
							},
						},
						orderBy: [desc(comment.createdAt)],
					},
				},
				orderBy: [desc(comment.createdAt)],
			});

			// Filter out replies (only get top-level comments)
			const topLevelComments = comments.filter((c) => !c.parentId);

			return topLevelComments;
		}),

	// Update comment
	update: protectedProcedure
		.input(updateCommentSchema)
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			// Check if user owns the comment
			const existingComment = await context.db.query.comment.findFirst({
				where: eq(comment.id, input.id),
			});

			if (!existingComment) {
				throw new Error("Comment not found");
			}

			if (existingComment.authorId !== userId) {
				throw new Error("Unauthorized");
			}

			// Update comment
			await context.db
				.update(comment)
				.set({
					content: input.content,
					updatedAt: new Date(),
				})
				.where(eq(comment.id, input.id));

			// Return updated comment
			const updatedComment = await context.db.query.comment.findFirst({
				where: eq(comment.id, input.id),
				with: {
					author: {
						columns: {
							id: true,
							name: true,
							image: true,
						},
					},
				},
			});

			return updatedComment;
		}),

	// Delete comment (soft delete)
	delete: protectedProcedure
		.input(deleteCommentSchema)
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			// Check if user owns the comment
			const existingComment = await context.db.query.comment.findFirst({
				where: eq(comment.id, input.id),
			});

			if (!existingComment) {
				throw new Error("Comment not found");
			}

			if (existingComment.authorId !== userId) {
				throw new Error("Unauthorized");
			}

			// Soft delete
			await context.db
				.update(comment)
				.set({
					isDeleted: true,
					deletedAt: new Date(),
					updatedAt: new Date(),
				})
				.where(eq(comment.id, input.id));

			// Decrement post comment count
			await context.db
				.update(post)
				.set({
					commentCount: sql`${post.commentCount} - 1`,
				})
				.where(eq(post.id, existingComment.postId));

			return { success: true };
		}),
});
