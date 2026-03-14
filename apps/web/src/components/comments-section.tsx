"use client";

import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

interface Comment {
	id: string;
	content: string;
	createdAt: Date;
	author: {
		id: string;
		name: string;
		image: string | null;
	};
	replies?: Comment[];
}

interface CommentsSectonProps {
	comments: Comment[];
	currentUserId?: string;
	onAddComment: (content: string, parentId?: string) => void;
	onDeleteComment: (commentId: string) => void;
}

export function CommentsSection({
	comments,
	currentUserId,
	onAddComment,
	onDeleteComment,
}: CommentsSectonProps) {
	const [newComment, setNewComment] = useState("");
	const [replyingTo, setReplyingTo] = useState<string | null>(null);
	const [replyContent, setReplyContent] = useState("");

	const formatDate = (date: Date) => {
		const now = new Date();
		const diffMs = now.getTime() - new Date(date).getTime();
		const diffMins = Math.floor(diffMs / 60000);
		const diffHours = Math.floor(diffMs / 3600000);
		const diffDays = Math.floor(diffMs / 86400000);

		if (diffMins < 60) return `${diffMins}m ago`;
		if (diffHours < 24) return `${diffHours}h ago`;
		if (diffDays < 7) return `${diffDays}d ago`;
		return new Date(date).toLocaleDateString();
	};

	const handleSubmitComment = (e: React.FormEvent) => {
		e.preventDefault();
		if (newComment.trim()) {
			onAddComment(newComment);
			setNewComment("");
		}
	};

	const handleSubmitReply = (e: React.FormEvent, parentId: string) => {
		e.preventDefault();
		if (replyContent.trim()) {
			onAddComment(replyContent, parentId);
			setReplyContent("");
			setReplyingTo(null);
		}
	};

	const CommentItem = ({
		comment,
		isReply = false,
	}: {
		comment: Comment;
		isReply?: boolean;
	}) => (
		<div className={`${isReply ? "mt-3 ml-12" : "mt-4"}`}>
			<div className="flex gap-3">
				{comment.author.image ? (
					<img
						src={comment.author.image}
						alt={comment.author.name}
						className="h-8 w-8 shrink-0 rounded-full"
					/>
				) : (
					<div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm">
						{comment.author.name.charAt(0).toUpperCase()}
					</div>
				)}

				<div className="flex-1 space-y-1">
					<div className="flex items-center gap-2">
						<span className="font-semibold text-sm">{comment.author.name}</span>
						<span className="text-muted-foreground text-xs">
							{formatDate(comment.createdAt)}
						</span>
					</div>

					<p className="text-sm">{comment.content}</p>

					<div className="flex items-center gap-3 pt-1">
						{currentUserId && !isReply && (
							<button
								type="button"
								onClick={() => setReplyingTo(comment.id)}
								className="text-muted-foreground text-xs hover:text-primary"
							>
								Reply
							</button>
						)}
						{currentUserId === comment.author.id && (
							<button
								type="button"
								onClick={() => onDeleteComment(comment.id)}
								className="text-muted-foreground text-xs hover:text-destructive"
							>
								Delete
							</button>
						)}
					</div>

					{/* Reply form */}
					{replyingTo === comment.id && (
						<form
							onSubmit={(e) => handleSubmitReply(e, comment.id)}
							className="mt-2"
						>
							<div className="flex gap-2">
								<Input
									value={replyContent}
									onChange={(e) => setReplyContent(e.target.value)}
									placeholder="Write a reply..."
									className="text-sm"
								/>
								<Button type="submit" size="sm">
									Reply
								</Button>
								<Button
									type="button"
									variant="ghost"
									size="sm"
									onClick={() => {
										setReplyingTo(null);
										setReplyContent("");
									}}
								>
									Cancel
								</Button>
							</div>
						</form>
					)}

					{/* Nested replies */}
					{comment.replies && comment.replies.length > 0 && (
						<div className="space-y-3">
							{comment.replies.map((reply) => (
								<CommentItem key={reply.id} comment={reply} isReply={true} />
							))}
						</div>
					)}
				</div>
			</div>
		</div>
	);

	return (
		<div className="space-y-4">
			<h3 className="font-semibold text-lg">Comments ({comments.length})</h3>

			{/* Add comment form */}
			{currentUserId ? (
				<form onSubmit={handleSubmitComment} className="space-y-3">
					<Input
						value={newComment}
						onChange={(e) => setNewComment(e.target.value)}
						placeholder="Share your thoughts..."
						className="w-full"
					/>
					<Button type="submit" disabled={!newComment.trim()}>
						Post Comment
					</Button>
				</form>
			) : (
				<p className="text-muted-foreground text-sm">
					Sign in to leave a comment
				</p>
			)}

			{/* Comments list */}
			{comments.length === 0 ? (
				<p className="py-8 text-center text-muted-foreground">
					No comments yet. Be the first to comment!
				</p>
			) : (
				<div className="space-y-4">
					{comments.map((comment) => (
						<CommentItem key={comment.id} comment={comment} />
					))}
				</div>
			)}
		</div>
	);
}
