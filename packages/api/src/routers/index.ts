import { protectedProcedure, publicProcedure } from "../index";
import { commentsRouter } from "./comments";
import { postsRouter } from "./posts";
import { reactionsRouter } from "./reactions";
import { tagsRouter } from "./tags";

export const appRouter: any = {
	healthCheck: publicProcedure.handler(() => {
		return "OK";
	}),
	privateData: protectedProcedure.handler(({ context }) => {
		return {
			message: "This is private",
			user: context.session?.user,
		};
	}),
	posts: postsRouter,
	tags: tagsRouter,
	reactions: reactionsRouter,
	comments: commentsRouter,
} as const;

export type AppRouter = typeof appRouter;
