import { tag } from "@Work-diaries/db";
import { desc, ilike, sql } from "drizzle-orm";
import { z } from "zod";
import { o, publicProcedure } from "../index";

// Input schemas
const listTagsSchema = z.object({
	limit: z.number().min(1).max(100).default(50),
	search: z.string().optional(),
});

const getPopularTagsSchema = z.object({
	limit: z.number().min(1).max(20).default(10),
});

// Router
export const tagsRouter = o.router({
	// Get all tags
	list: publicProcedure
		.input(listTagsSchema)
		.handler(async ({ input, context }) => {
			const conditions = [];

			if (input.search) {
				conditions.push(ilike(tag.name, `%${input.search}%`));
			}

			const tags = await context.db.query.tag.findMany({
				where:
					conditions.length > 0 ? sql`${conditions.join(" AND ")}` : undefined,
				orderBy: [desc(tag.postCount)],
				limit: input.limit,
			});

			return tags;
		}),

	// Get popular tags
	popular: publicProcedure
		.input(getPopularTagsSchema)
		.handler(async ({ input, context }) => {
			const tags = await context.db.query.tag.findMany({
				orderBy: [desc(tag.postCount)],
				limit: input.limit,
			});

			return tags;
		}),
});
