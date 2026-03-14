import dotenv from "dotenv";
import { nanoid } from "nanoid";

dotenv.config({
	path: "../../apps/server/.env",
});

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as authSchema from "./schema/auth";
import * as postsSchema from "./schema/posts";

const sql = neon(process.env.DATABASE_URL || "");
const db = drizzle(sql, { schema: { ...authSchema, ...postsSchema } });

async function seed() {
	console.log("🌱 Seeding database...");

	try {
		// Create sample users
		const users = [
			{
				id: nanoid(),
				name: "Alice Developer",
				email: "alice@example.com",
				emailVerified: true,
				image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alice",
				createdAt: new Date(),
				updatedAt: new Date(),
			},
			{
				id: nanoid(),
				name: "Bob Engineer",
				email: "bob@example.com",
				emailVerified: true,
				image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Bob",
				createdAt: new Date(),
				updatedAt: new Date(),
			},
			{
				id: nanoid(),
				name: "Charlie Coder",
				email: "charlie@example.com",
				emailVerified: true,
				image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Charlie",
				createdAt: new Date(),
				updatedAt: new Date(),
			},
		];

		await db.insert(authSchema.user).values(users);
		console.log("✅ Created sample users");

		// Create tags
		const tags = [
			{
				id: nanoid(),
				name: "Funny",
				slug: "funny",
				description: "Hilarious developer moments",
				postCount: 0,
				createdAt: new Date(),
			},
			{
				id: nanoid(),
				name: "Bug",
				slug: "bug",
				description: "Bug discoveries and fixes",
				postCount: 0,
				createdAt: new Date(),
			},
			{
				id: nanoid(),
				name: "Victory",
				slug: "victory",
				description: "Celebrate your wins",
				postCount: 0,
				createdAt: new Date(),
			},
			{
				id: nanoid(),
				name: "WTF",
				slug: "wtf",
				description: "What were they thinking?",
				postCount: 0,
				createdAt: new Date(),
			},
			{
				id: nanoid(),
				name: "PR",
				slug: "pr",
				description: "Pull request highlights",
				postCount: 0,
				createdAt: new Date(),
			},
			{
				id: nanoid(),
				name: "Slack",
				slug: "slack",
				description: "Best of Slack",
				postCount: 0,
				createdAt: new Date(),
			},
		];

		await db.insert(postsSchema.tag).values(tags);
		console.log("✅ Created tags");

		// Create sample posts
		const posts = [
			{
				id: nanoid(),
				authorId: users[0]?.id ?? "",
				title: "When the code finally works after 3 hours 🎉",
				content:
					"Just spent 3 hours debugging why my API wasn't working. Turns out I had a typo in the environment variable name. Classic developer moment!",
				postType: "screenshot" as const,
				visibility: "public" as const,
				moderationStatus: "approved" as const,
				isRedacted: false,
				viewCount: 42,
				reactionCount: 12,
				commentCount: 3,
				isDeleted: false,
				createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
				updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
			},
			{
				id: nanoid(),
				authorId: users[1]?.id ?? "",
				title: "This PR comment made my day 😂",
				content:
					'"Looks good to me, but I\'m just a rubber duck reviewer at this point."',
				postType: "pr" as const,
				visibility: "public" as const,
				moderationStatus: "approved" as const,
				isRedacted: false,
				viewCount: 89,
				reactionCount: 24,
				commentCount: 7,
				isDeleted: false,
				createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
				updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
			},
			{
				id: nanoid(),
				authorId: users[2]?.id ?? "",
				title: "Found this gem in legacy code",
				content:
					"// TODO: Fix this later\n// Later: It's been 3 years, still works, not touching it",
				postType: "snippet" as const,
				visibility: "public" as const,
				moderationStatus: "approved" as const,
				isRedacted: false,
				viewCount: 156,
				reactionCount: 38,
				commentCount: 15,
				isDeleted: false,
				createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
				updatedAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
			},
			{
				id: nanoid(),
				authorId: users[0]?.id ?? "",
				title: "Slack gold: Developer vs Designer standoff",
				content:
					"Designer: Can we make this button more... purple?\nDeveloper: It's already rgb(128, 0, 128)\nDesigner: But can it be MORE purple?\nDeveloper: *creates rgb(256, 0, 256)*\nDesigner: Perfect! 💜",
				postType: "slack" as const,
				visibility: "public" as const,
				moderationStatus: "approved" as const,
				isRedacted: false,
				viewCount: 234,
				reactionCount: 67,
				commentCount: 22,
				isDeleted: false,
				createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
				updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
			},
		];

		await db.insert(postsSchema.post).values(posts);
		console.log("✅ Created sample posts");

		// Create post-tag associations
		const postTags = [
			{
				id: nanoid(),
				postId: posts[0]?.id ?? "",
				tagId: tags[2]?.id ?? "", // Victory
				createdAt: new Date(),
			},
			{
				id: nanoid(),
				postId: posts[0]?.id ?? "",
				tagId: tags[1]?.id ?? "", // Bug
				createdAt: new Date(),
			},
			{
				id: nanoid(),
				postId: posts[1]?.id ?? "",
				tagId: tags[0]?.id ?? "", // Funny
				createdAt: new Date(),
			},
			{
				id: nanoid(),
				postId: posts[1]?.id ?? "",
				tagId: tags[4]?.id ?? "", // PR
				createdAt: new Date(),
			},
			{
				id: nanoid(),
				postId: posts[2]?.id ?? "",
				tagId: tags[3]?.id ?? "", // WTF
				createdAt: new Date(),
			},
			{
				id: nanoid(),
				postId: posts[3]?.id ?? "",
				tagId: tags[0]?.id ?? "", // Funny
				createdAt: new Date(),
			},
			{
				id: nanoid(),
				postId: posts[3]?.id ?? "",
				tagId: tags[5]?.id ?? "", // Slack
				createdAt: new Date(),
			},
		];

		await db.insert(postsSchema.postTag).values(postTags);
		console.log("✅ Created post-tag associations");

		// Create reactions
		const reactions = [
			{
				id: nanoid(),
				postId: posts[0]?.id ?? "",
				userId: users[1]?.id ?? "",
				emoji: "🎉",
				createdAt: new Date(),
			},
			{
				id: nanoid(),
				postId: posts[0]?.id ?? "",
				userId: users[2]?.id ?? "",
				emoji: "😂",
				createdAt: new Date(),
			},
			{
				id: nanoid(),
				postId: posts[1]?.id ?? "",
				userId: users[0]?.id ?? "",
				emoji: "😂",
				createdAt: new Date(),
			},
			{
				id: nanoid(),
				postId: posts[1]?.id ?? "",
				userId: users[2]?.id ?? "",
				emoji: "👍",
				createdAt: new Date(),
			},
			{
				id: nanoid(),
				postId: posts[2]?.id ?? "",
				userId: users[0]?.id ?? "",
				emoji: "🤯",
				createdAt: new Date(),
			},
			{
				id: nanoid(),
				postId: posts[2]?.id ?? "",
				userId: users[1]?.id ?? "",
				emoji: "😱",
				createdAt: new Date(),
			},
			{
				id: nanoid(),
				postId: posts[3]?.id ?? "",
				userId: users[1]?.id ?? "",
				emoji: "💜",
				createdAt: new Date(),
			},
			{
				id: nanoid(),
				postId: posts[3]?.id ?? "",
				userId: users[2]?.id ?? "",
				emoji: "😂",
				createdAt: new Date(),
			},
		];

		await db.insert(postsSchema.reaction).values(reactions);
		console.log("✅ Created reactions");

		// Create comments
		const comments = [
			{
				id: nanoid(),
				postId: posts[0]?.id ?? "",
				authorId: users[1]?.id ?? "",
				parentId: null,
				content: "We've all been there! The struggle is real 😅",
				reactionCount: 3,
				isDeleted: false,
				createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
				updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
			},
			{
				id: nanoid(),
				postId: posts[1]?.id ?? "",
				authorId: users[2]?.id ?? "",
				parentId: null,
				content: "Rubber duck debugging at its finest!",
				reactionCount: 5,
				isDeleted: false,
				createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
				updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
			},
			{
				id: nanoid(),
				postId: posts[2]?.id ?? "",
				authorId: users[0]?.id ?? "",
				parentId: null,
				content: "If it ain't broke... don't fix it? 🤷‍♂️",
				reactionCount: 8,
				isDeleted: false,
				createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
				updatedAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
			},
		];

		await db.insert(postsSchema.comment).values(comments);
		console.log("✅ Created comments");

		// Create user stats
		const userStats = [
			{
				id: nanoid(),
				userId: users[0]?.id ?? "",
				totalPosts: 2,
				totalReactions: 15,
				totalComments: 8,
				weeklyPosts: 2,
				weeklyReactions: 10,
				weeklyScore: 42,
				badges: ["🎯 First Post", "💬 Conversationalist"],
				lastActiveAt: new Date(),
				updatedAt: new Date(),
			},
			{
				id: nanoid(),
				userId: users[1]?.id ?? "",
				totalPosts: 1,
				totalReactions: 24,
				totalComments: 12,
				weeklyPosts: 1,
				weeklyReactions: 18,
				weeklyScore: 51,
				badges: ["🎯 First Post", "⭐ Popular Post"],
				lastActiveAt: new Date(),
				updatedAt: new Date(),
			},
			{
				id: nanoid(),
				userId: users[2]?.id ?? "",
				totalPosts: 1,
				totalReactions: 38,
				totalComments: 20,
				weeklyPosts: 1,
				weeklyReactions: 38,
				weeklyScore: 97,
				badges: ["🎯 First Post", "🔥 Hot Streak", "⭐ Popular Post"],
				lastActiveAt: new Date(),
				updatedAt: new Date(),
			},
		];

		await db.insert(postsSchema.userStats).values(userStats);
		console.log("✅ Created user stats");

		console.log("\n🎉 Seed completed successfully!");
		console.log(`
📊 Summary:
  - Users: ${users.length}
  - Posts: ${posts.length}
  - Tags: ${tags.length}
  - Reactions: ${reactions.length}
  - Comments: ${comments.length}
		`);
	} catch (error) {
		console.error("❌ Seed failed:", error);
		throw error;
	}
}

seed()
	.then(() => process.exit(0))
	.catch(() => process.exit(1));
