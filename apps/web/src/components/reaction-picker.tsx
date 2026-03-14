"use client";

import { useState } from "react";
import { Button } from "./ui/button";

interface ReactionPickerProps {
	postId: string;
	reactions: Array<{
		emoji: string;
		count: number;
		users: Array<{ id: string; name: string; image: string | null }>;
	}>;
	currentUserId?: string;
	onReact: (emoji: string) => void;
	onUnreact: (emoji: string) => void;
}

const POPULAR_EMOJIS = ["❤️", "🎉", "😂", "🔥", "👍", "🤯", "💯", "🚀"];

export function ReactionPicker({
	postId,
	reactions,
	currentUserId,
	onReact,
	onUnreact,
}: ReactionPickerProps) {
	const [showPicker, setShowPicker] = useState(false);

	const hasUserReacted = (emoji: string) => {
		if (!currentUserId) return false;
		const reaction = reactions.find((r) => r.emoji === emoji);
		return reaction?.users.some((u) => u.id === currentUserId) || false;
	};

	const handleEmojiClick = (emoji: string) => {
		if (hasUserReacted(emoji)) {
			onUnreact(emoji);
		} else {
			onReact(emoji);
		}
		setShowPicker(false);
	};

	return (
		<div className="flex flex-wrap items-center gap-2">
			{/* Existing reactions */}
			{reactions.map((reaction) => (
				<button
					type="button"
					key={reaction.emoji}
					onClick={() => handleEmojiClick(reaction.emoji)}
					className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-medium text-sm transition-colors ${
						hasUserReacted(reaction.emoji)
							? "border-2 border-primary bg-primary/20 text-primary"
							: "bg-muted hover:bg-muted/80"
					}`}
					title={reaction.users.map((u) => u.name).join(", ")}
				>
					<span>{reaction.emoji}</span>
					<span>{reaction.count}</span>
				</button>
			))}

			{/* Add reaction button */}
			{currentUserId && (
				<div className="relative">
					<Button
						variant="outline"
						size="sm"
						onClick={() => setShowPicker(!showPicker)}
						className="rounded-full"
					>
						{showPicker ? "×" : "+"}
					</Button>

					{showPicker && (
						<div className="absolute bottom-full left-0 z-10 mb-2 rounded-lg border bg-background p-2 shadow-lg">
							<div className="grid grid-cols-4 gap-2">
								{POPULAR_EMOJIS.map((emoji) => (
									<button
										type="button"
										key={emoji}
										onClick={() => handleEmojiClick(emoji)}
										className="p-1 text-2xl transition-transform hover:scale-125"
									>
										{emoji}
									</button>
								))}
							</div>
						</div>
					)}
				</div>
			)}
		</div>
	);
}
