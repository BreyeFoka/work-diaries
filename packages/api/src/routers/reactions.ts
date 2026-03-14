import { post, reaction } from "@Work-diaries/db";
import { and, eq, sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { o, protectedProcedure, publicProcedure } from "../index";

// Input schemas
const addReactionSchema = z.object({
	postId: z.string(),
	emoji: z.string().min(1).max(20),
});

const removeReactionSchema = z.object({
	postId: z.string(),
	emoji: z.string(),
});

const getReactionsSchema = z.object({
	postId: z.string(),
});

// Router
export const reactionsRouter = o.router({
	// Add a reaction
	add: protectedProcedure
		.input(addReactionSchema)
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			// Check if reaction already exists
			const existingReaction = await context.db.query.reaction.findFirst({
				where: and(
					eq(reaction.postId, input.postId),
					eq(reaction.userId, userId),
					eq(reaction.emoji, input.emoji),
				),
			});

			if (existingReaction) {
				return existingReaction;
			}

			// Create reaction
			const [newReaction] = await context.db
				.insert(reaction)
				.values({
					id: nanoid(),
					postId: input.postId,
					userId: userId,
					emoji: input.emoji,
					createdAt: new Date(),
				})
				.returning();

			// Increment post reaction count
			await context.db
				.update(post)
				.set({
					reactionCount: sql`${post.reactionCount} + 1`,
				})
				.where(eq(post.id, input.postId));

			return newReaction;
		}),

	// Remove a reaction
	remove: protectedProcedure
		.input(removeReactionSchema)
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			// Find and delete reaction
			const deleted = await context.db
				.delete(reaction)
				.where(
					and(
						eq(reaction.postId, input.postId),
						eq(reaction.userId, userId),
						eq(reaction.emoji, input.emoji),
					),
				)
				.returning();

			if (deleted.length > 0) {
				// Decrement post reaction count
				await context.db
					.update(post)
					.set({
						reactionCount: sql`${post.reactionCount} - 1`,
					})
					.where(eq(post.id, input.postId));
			}

			return { success: true };
		}),

	// Get all reactions for a post
	list: publicProcedure
		.input(getReactionsSchema)
		.handler(async ({ input, context }) => {
			const reactions = await context.db.query.reaction.findMany({
				where: eq(reaction.postId, input.postId),
				with: {
					user: {
						columns: {
							id: true,
							name: true,
							image: true,
						},
					},
				},
			});

			// Group by emoji
			const grouped = reactions.reduce(
				(acc, r) => {
					if (!acc[r.emoji]) {
						acc[r.emoji] = {
							emoji: r.emoji,
							count: 0,
							users: [],
						};
					}
					acc[r.emoji]!.count++;
					acc[r.emoji]?.users.push({
						id: r.user.id,
						name: r.user.name,
						image: r.user.image,
					});
					return acc;
				},
				{} as Record<
					string,
					{
						emoji: string;
						count: number;
						users: Array<{ id: string; name: string; image: string | null }>;
					}
				>,
			);

			return Object.values(grouped);
		}),
});
