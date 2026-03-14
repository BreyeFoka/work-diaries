import { relations } from "drizzle-orm";
import {
	boolean,
	index,
	integer,
	pgEnum,
	pgTable,
	text,
	timestamp,
	unique,
	varchar,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

// Enums
export const visibilityEnum = pgEnum("visibility", [
	"public",
	"private",
	"unlisted",
]);

export const postTypeEnum = pgEnum("post_type", [
	"screenshot",
	"snippet",
	"pr",
	"slack",
	"general",
]);

export const moderationStatusEnum = pgEnum("moderation_status", [
	"pending",
	"approved",
	"flagged",
	"removed",
]);

export const flagReasonEnum = pgEnum("flag_reason", [
	"spam",
	"inappropriate",
	"offensive",
	"copyright",
	"other",
]);

// Posts Table
export const post = pgTable(
	"post",
	{
		id: text("id").primaryKey(),
		authorId: text("author_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		title: varchar("title", { length: 255 }).notNull(),
		content: text("content"),
		postType: postTypeEnum("post_type").notNull().default("general"),
		visibility: visibilityEnum("visibility").notNull().default("public"),
		moderationStatus: moderationStatusEnum("moderation_status")
			.notNull()
			.default("approved"),
		isRedacted: boolean("is_redacted").notNull().default(false),
		redactedContent: text("redacted_content"),
		viewCount: integer("view_count").notNull().default(0),
		reactionCount: integer("reaction_count").notNull().default(0),
		commentCount: integer("comment_count").notNull().default(0),
		isDeleted: boolean("is_deleted").notNull().default(false),
		deletedAt: timestamp("deleted_at"),
		createdAt: timestamp("created_at").notNull().defaultNow(),
		updatedAt: timestamp("updated_at").notNull().defaultNow(),
	},
	(table) => ({
		authorIdx: index("post_author_idx").on(table.authorId),
		createdAtIdx: index("post_created_at_idx").on(table.createdAt),
		visibilityIdx: index("post_visibility_idx").on(table.visibility),
		moderationStatusIdx: index("post_moderation_status_idx").on(
			table.moderationStatus,
		),
		postTypeIdx: index("post_type_idx").on(table.postType),
	}),
);

// Images Table
export const image = pgTable(
	"image",
	{
		id: text("id").primaryKey(),
		postId: text("post_id")
			.notNull()
			.references(() => post.id, { onDelete: "cascade" }),
		url: text("url").notNull(),
		thumbnailUrl: text("thumbnail_url"),
		alt: text("alt"),
		width: integer("width"),
		height: integer("height"),
		fileSize: integer("file_size"),
		mimeType: varchar("mime_type", { length: 100 }),
		isRedacted: boolean("is_redacted").notNull().default(false),
		redactedUrl: text("redacted_url"),
		order: integer("order").notNull().default(0),
		createdAt: timestamp("created_at").notNull().defaultNow(),
	},
	(table) => ({
		postIdx: index("image_post_idx").on(table.postId),
	}),
);

// Tags Table
export const tag = pgTable(
	"tag",
	{
		id: text("id").primaryKey(),
		name: varchar("name", { length: 50 }).notNull().unique(),
		slug: varchar("slug", { length: 50 }).notNull().unique(),
		description: text("description"),
		postCount: integer("post_count").notNull().default(0),
		createdAt: timestamp("created_at").notNull().defaultNow(),
	},
	(table) => ({
		slugIdx: index("tag_slug_idx").on(table.slug),
	}),
);

// Post Tags Junction Table
export const postTag = pgTable(
	"post_tag",
	{
		id: text("id").primaryKey(),
		postId: text("post_id")
			.notNull()
			.references(() => post.id, { onDelete: "cascade" }),
		tagId: text("tag_id")
			.notNull()
			.references(() => tag.id, { onDelete: "cascade" }),
		createdAt: timestamp("created_at").notNull().defaultNow(),
	},
	(table) => ({
		postIdx: index("post_tag_post_idx").on(table.postId),
		tagIdx: index("post_tag_tag_idx").on(table.tagId),
		uniquePostTag: unique("unique_post_tag").on(table.postId, table.tagId),
	}),
);

// Reactions Table
export const reaction = pgTable(
	"reaction",
	{
		id: text("id").primaryKey(),
		postId: text("post_id")
			.notNull()
			.references(() => post.id, { onDelete: "cascade" }),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		emoji: varchar("emoji", { length: 20 }).notNull(),
		createdAt: timestamp("created_at").notNull().defaultNow(),
	},
	(table) => ({
		postIdx: index("reaction_post_idx").on(table.postId),
		userIdx: index("reaction_user_idx").on(table.userId),
		uniqueUserPostEmoji: unique("unique_user_post_emoji").on(
			table.userId,
			table.postId,
			table.emoji,
		),
	}),
);

// Comments Table
export const comment = pgTable(
	"comment",
	{
		id: text("id").primaryKey(),
		postId: text("post_id")
			.notNull()
			.references(() => post.id, { onDelete: "cascade" }),
		authorId: text("author_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		parentId: text("parent_id"), // Self-reference for threading
		content: text("content").notNull(),
		reactionCount: integer("reaction_count").notNull().default(0),
		isDeleted: boolean("is_deleted").notNull().default(false),
		deletedAt: timestamp("deleted_at"),
		createdAt: timestamp("created_at").notNull().defaultNow(),
		updatedAt: timestamp("updated_at").notNull().defaultNow(),
	},
	(table) => ({
		postIdx: index("comment_post_idx").on(table.postId),
		authorIdx: index("comment_author_idx").on(table.authorId),
		parentIdx: index("comment_parent_idx").on(table.parentId),
		createdAtIdx: index("comment_created_at_idx").on(table.createdAt),
	}),
);

// Comment Reactions Table
export const commentReaction = pgTable(
	"comment_reaction",
	{
		id: text("id").primaryKey(),
		commentId: text("comment_id")
			.notNull()
			.references(() => comment.id, { onDelete: "cascade" }),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		emoji: varchar("emoji", { length: 20 }).notNull(),
		createdAt: timestamp("created_at").notNull().defaultNow(),
	},
	(table) => ({
		commentIdx: index("comment_reaction_comment_idx").on(table.commentId),
		userIdx: index("comment_reaction_user_idx").on(table.userId),
		uniqueUserCommentEmoji: unique("unique_user_comment_emoji").on(
			table.userId,
			table.commentId,
			table.emoji,
		),
	}),
);

// Flags/Moderation Table
export const flag = pgTable(
	"flag",
	{
		id: text("id").primaryKey(),
		postId: text("post_id")
			.notNull()
			.references(() => post.id, { onDelete: "cascade" }),
		reporterId: text("reporter_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		reason: flagReasonEnum("reason").notNull(),
		description: text("description"),
		isResolved: boolean("is_resolved").notNull().default(false),
		resolvedBy: text("resolved_by").references(() => user.id),
		resolvedAt: timestamp("resolved_at"),
		createdAt: timestamp("created_at").notNull().defaultNow(),
	},
	(table) => ({
		postIdx: index("flag_post_idx").on(table.postId),
		reporterIdx: index("flag_reporter_idx").on(table.reporterId),
		isResolvedIdx: index("flag_is_resolved_idx").on(table.isResolved),
	}),
);

// User Stats/Leaderboard Table
export const userStats = pgTable(
	"user_stats",
	{
		id: text("id").primaryKey(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" })
			.unique(),
		totalPosts: integer("total_posts").notNull().default(0),
		totalReactions: integer("total_reactions").notNull().default(0),
		totalComments: integer("total_comments").notNull().default(0),
		weeklyPosts: integer("weekly_posts").notNull().default(0),
		weeklyReactions: integer("weekly_reactions").notNull().default(0),
		weeklyScore: integer("weekly_score").notNull().default(0),
		badges: text("badges").array(),
		lastActiveAt: timestamp("last_active_at"),
		updatedAt: timestamp("updated_at").notNull().defaultNow(),
	},
	(table) => ({
		userIdx: index("user_stats_user_idx").on(table.userId),
		weeklyScoreIdx: index("user_stats_weekly_score_idx").on(table.weeklyScore),
	}),
);

// Relations
export const postRelations = relations(post, ({ one, many }) => ({
	author: one(user, {
		fields: [post.authorId],
		references: [user.id],
	}),
	images: many(image),
	tags: many(postTag),
	reactions: many(reaction),
	comments: many(comment),
	flags: many(flag),
}));

export const imageRelations = relations(image, ({ one }) => ({
	post: one(post, {
		fields: [image.postId],
		references: [post.id],
	}),
}));

export const tagRelations = relations(tag, ({ many }) => ({
	posts: many(postTag),
}));

export const postTagRelations = relations(postTag, ({ one }) => ({
	post: one(post, {
		fields: [postTag.postId],
		references: [post.id],
	}),
	tag: one(tag, {
		fields: [postTag.tagId],
		references: [tag.id],
	}),
}));

export const reactionRelations = relations(reaction, ({ one }) => ({
	post: one(post, {
		fields: [reaction.postId],
		references: [post.id],
	}),
	user: one(user, {
		fields: [reaction.userId],
		references: [user.id],
	}),
}));

export const commentRelations = relations(comment, ({ one, many }) => ({
	post: one(post, {
		fields: [comment.postId],
		references: [post.id],
	}),
	author: one(user, {
		fields: [comment.authorId],
		references: [user.id],
	}),
	parent: one(comment, {
		fields: [comment.parentId],
		references: [comment.id],
		relationName: "comment_replies",
	}),
	replies: many(comment, {
		relationName: "comment_replies",
	}),
	reactions: many(commentReaction),
}));

export const commentReactionRelations = relations(
	commentReaction,
	({ one }) => ({
		comment: one(comment, {
			fields: [commentReaction.commentId],
			references: [comment.id],
		}),
		user: one(user, {
			fields: [commentReaction.userId],
			references: [user.id],
		}),
	}),
);

export const flagRelations = relations(flag, ({ one }) => ({
	post: one(post, {
		fields: [flag.postId],
		references: [post.id],
	}),
	reporter: one(user, {
		fields: [flag.reporterId],
		references: [user.id],
	}),
	resolver: one(user, {
		fields: [flag.resolvedBy],
		references: [user.id],
	}),
}));

export const userStatsRelations = relations(userStats, ({ one }) => ({
	user: one(user, {
		fields: [userStats.userId],
		references: [user.id],
	}),
}));

// Extended user relations
export const userRelations = relations(user, ({ many, one }) => ({
	posts: many(post),
	reactions: many(reaction),
	comments: many(comment),
	flags: many(flag),
	stats: one(userStats, {
		fields: [user.id],
		references: [userStats.userId],
	}),
}));
