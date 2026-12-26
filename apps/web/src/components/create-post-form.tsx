"use client";

import {
	AlertCircle,
	CheckCircle,
	File,
	Loader2,
	Upload,
	X,
} from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

type PostType = "screenshot" | "snippet" | "pr" | "slack" | "general";
type Visibility = "public" | "private" | "unlisted";

interface UploadedFile {
	id: string;
	file: File;
	url: string;
	name: string;
	size: number;
	type: string;
}

interface CreatePostFormProps {
	onSubmit: (data: {
		title: string;
		content: string;
		postType: PostType;
		visibility: Visibility;
		tags: string[];
		images: UploadedFile[];
	}) => void;
	isLoading?: boolean;
}

export function CreatePostForm({ onSubmit, isLoading }: CreatePostFormProps) {
	const serverUrl = (process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3000").replace(/\/$/, "");
	const [title, setTitle] = useState("");
	const [content, setContent] = useState("");
	const [postType, setPostType] = useState<PostType>("general");
	const [visibility, setVisibility] = useState<Visibility>("public");
	const [tagInput, setTagInput] = useState("");
	const [tags, setTags] = useState<string[]>([]);
	const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
	const [isUploading, setIsUploading] = useState(false);
	const [uploadError, setUploadError] = useState<string | null>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);

	const uploadFile = async (file: File): Promise<UploadedFile> => {
		const formData = new FormData();
		formData.append("file", file);

		const response = await fetch(`${serverUrl}/upload`, {
			method: "POST",
			body: formData,
			credentials: "include",
		});

		if (!response.ok) {
			const detail = await response.json().catch(() => null);
			throw new Error(detail?.error ?? `Upload failed: ${response.statusText}`);
		}

		const result = await response.json();
		return {
			id: result.file.filename, // Use filename as unique ID
			file,
			url: result.file.url,
			name: file.name,
			size: file.size,
			type: file.type,
		};
	};

	const handleFileSelect = async (files: FileList | null) => {
		if (!files) return;

		setIsUploading(true);
		setUploadError(null);

		const newFiles: UploadedFile[] = [];

		try {
			for (let i = 0; i < files.length; i++) {
				const file = files[i];

				// Validate file type (only images initially)
				if (!file.type.startsWith("image/")) {
					throw new Error(`Only image files are allowed: ${file.name}`);
				}

				// Validate file size (10MB limit)
				if (file.size > 10 * 1024 * 1024) {
					throw new Error(`File too large: ${file.name} (max 10MB)`);
				}

				const uploadedFile = await uploadFile(file);
				newFiles.push(uploadedFile);
			}

			setUploadedFiles((prev) => [...prev, ...newFiles]);
		} catch (error) {
			setUploadError(error instanceof Error ? error.message : "Upload failed");
		} finally {
			setIsUploading(false);
		}
	};

	const removeFile = (fileId: string) => {
		setUploadedFiles((prev) => prev.filter((f) => f.id !== fileId));
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		onSubmit({
			title,
			content,
			postType,
			visibility,
			tags,
			images: uploadedFiles,
		});
	};

	const addTag = () => {
		if (tagInput.trim() && !tags.includes(tagInput.trim())) {
			setTags([...tags, tagInput.trim()]);
			setTagInput("");
		}
	};

	const removeTag = (tagToRemove: string) => {
		setTags(tags.filter((tag) => tag !== tagToRemove));
	};

	const formatFileSize = (bytes: number) => {
		if (bytes === 0) return "0 Bytes";
		const k = 1024;
		const sizes = ["Bytes", "KB", "MB", "GB"];
		const i = Math.floor(Math.log(bytes) / Math.log(k));
		return `${Number.parseFloat((bytes / k ** i).toFixed(2))} ${sizes[i]}`;
	};

	return (
		<div className="mx-auto w-full max-w-2xl">
			<Card className="border-gray-800 bg-gray-900/80 shadow-xl">
				<CardHeader className="px-4 pb-4 sm:px-6">
					<CardTitle className="flex items-center gap-2 text-lg text-white sm:text-xl">
						<File className="h-5 w-5 text-primary" />
						Create a New Post
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-5 px-4 sm:space-y-6 sm:px-6">
					<form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
						{/* Title */}
						<div className="space-y-2">
							<Label htmlFor="title" className="text-gray-300">Title *</Label>
							<Input
								id="title"
								value={title}
								onChange={(e) => setTitle(e.target.value)}
								placeholder="What's on your mind?"
								required
								maxLength={255}
								className="bg-gray-900 border-gray-800 text-white placeholder:text-gray-500"
							/>
						</div>

						{/* Content */}
						<div className="space-y-2">
							<Label htmlFor="content" className="text-gray-300">Content</Label>
							<textarea
								id="content"
								value={content}
								onChange={(e) => setContent(e.target.value)}
								placeholder="Tell your story... Share your code, describe the bug, or explain the victory!"
								className="min-h-[150px] w-full rounded-md border border-gray-800 bg-gray-900 px-3 py-2 text-sm text-white placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950"
								rows={6}
							/>
						</div>

						{/* File Upload */}
						<div className="space-y-3">
							<Label className="font-medium text-base text-gray-300">Attachments</Label>
							<div
								className={`relative cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-all duration-200 ${isUploading
										? "border-primary/50 bg-primary/10"
										: "border-gray-700 hover:border-primary/50 hover:bg-gray-800/50"
									}`}
								onClick={() => fileInputRef.current?.click()}
								onDragOver={(e) => {
									e.preventDefault();
									e.currentTarget.classList.add(
										"border-primary",
										"bg-primary/10",
									);
								}}
								onDragLeave={(e) => {
									e.preventDefault();
									e.currentTarget.classList.remove(
										"border-primary",
										"bg-primary/10",
									);
								}}
								onDrop={(e) => {
									e.preventDefault();
									e.currentTarget.classList.remove(
										"border-primary",
										"bg-primary/10",
									);
									handleFileSelect(e.dataTransfer.files);
								}}
							>
								<input
									ref={fileInputRef}
									type="file"
									multiple
									accept="image/jpeg,image/png,image/gif,image/webp"
									onChange={(e) => handleFileSelect(e.target.files)}
									className="hidden"
								/>
								<div className="space-y-3">
									{isUploading ? (
										<div className="flex flex-col items-center gap-3 py-2">
											<Loader2 className="h-10 w-10 animate-spin text-primary" />
											<p className="font-medium text-gray-300 text-sm">
												Uploading images...
											</p>
										</div>
									) : (
										<>
											<Upload className="mx-auto h-10 w-10 text-gray-500 sm:h-12 sm:w-12" />
											<div className="space-y-1 text-center sm:space-y-2">
												<p className="font-medium text-gray-300 text-sm">
													Drop images here or click to browse
												</p>
												<p className="text-gray-500 text-xs">
													Supported: JPEG, PNG, GIF, WebP
												</p>
												<p className="text-gray-500 text-xs">
													Max 10MB per image
												</p>
											</div>
										</>
									)}
								</div>
							</div>
							{uploadError && (
								<div className="flex items-center gap-2 rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-red-400">
									<AlertCircle className="h-4 w-4 shrink-0" />
									<p className="text-sm">{uploadError}</p>
								</div>
							)}
							{uploadedFiles.length > 0 && (
								<div className="space-y-3">
									<p className="font-medium text-gray-400 text-sm">
										Uploaded Files ({uploadedFiles.length})
									</p>
									<div className="space-y-2">
										{uploadedFiles.map((file) => (
											<div
												key={file.id}
												className="flex items-center gap-3 rounded-lg border border-green-500/50 bg-green-500/10 p-3"
											>
												<div className="flex min-w-0 flex-1 items-center gap-3">
													{file.type.startsWith("image/") ? (
														<div className="relative">
															<img
																src={file.url}
																alt={file.name}
																className="h-12 w-12 rounded-lg border border-gray-700 object-cover"
															/>
															<CheckCircle className="-top-1 -right-1 absolute h-4 w-4 rounded-full bg-gray-900 text-green-500" />
														</div>
													) : (
														<div className="flex h-12 w-12 items-center justify-center rounded-lg border border-blue-500/50 bg-blue-500/10">
															<File className="h-6 w-6 text-blue-400" />
															<CheckCircle className="-top-1 -right-1 absolute h-4 w-4 rounded-full bg-gray-900 text-green-500" />
														</div>
													)}
													<div className="min-w-0 flex-1">
														<p className="truncate font-medium text-sm text-gray-300">
															{file.name}
														</p>
														<p className="text-gray-500 text-xs">
															{formatFileSize(file.size)}
														</p>
													</div>
												</div>
												<Button
													type="button"
													variant="ghost"
													size="sm"
													onClick={() => removeFile(file.id)}
													className="shrink-0 text-gray-400 hover:bg-red-500/10 hover:text-red-400"
												>
													<X className="h-4 w-4" />
												</Button>
											</div>
										))}
									</div>
								</div>
							)}
						</div>

						{/* Post Type */}
						<div className="space-y-2">
							<Label className="text-gray-300">Post Type</Label>
							<div className="flex flex-wrap gap-2">
								{(
									[
										"general",
										"screenshot",
										"snippet",
										"pr",
										"slack",
									] as PostType[]
								).map((type) => (
									<Button
										key={type}
										type="button"
										variant={postType === type ? "default" : "outline"}
										size="sm"
										onClick={() => setPostType(type)}
									>
										{type === "pr"
											? "PR"
											: type.charAt(0).toUpperCase() + type.slice(1)}
									</Button>
								))}
							</div>
						</div>

						{/* Visibility */}
						<div className="space-y-2">
							<Label className="text-gray-300">Visibility</Label>
							<div className="flex flex-wrap gap-2">
								{(["public", "unlisted", "private"] as Visibility[]).map(
									(vis) => (
										<Button
											key={vis}
											type="button"
											variant={visibility === vis ? "default" : "outline"}
											size="sm"
											onClick={() => setVisibility(vis)}
										>
											{vis.charAt(0).toUpperCase() + vis.slice(1)}
										</Button>
									),
								)}
							</div>
							<p className="text-gray-500 text-xs">
								{visibility === "public" && "Everyone can see this post"}
								{visibility === "unlisted" &&
									"Only people with the link can see this"}
								{visibility === "private" && "Only you can see this post"}
							</p>
						</div>

						{/* Tags */}
						<div className="space-y-2">
							<Label htmlFor="tags" className="text-gray-300">Tags</Label>
							<div className="flex gap-2">
								<Input
									id="tags"
									value={tagInput}
									onChange={(e) => setTagInput(e.target.value)}
									placeholder="Add a tag..."
									className="bg-gray-900 border-gray-800 text-white placeholder:text-gray-500"
									onKeyDown={(e) => {
										if (e.key === "Enter") {
											e.preventDefault();
											addTag();
										}
									}}
								/>
								<Button type="button" onClick={addTag} variant="secondary">
									Add
								</Button>
							</div>
							{tags.length > 0 && (
								<div className="mt-2 flex flex-wrap gap-2">
									{tags.map((tag) => (
										<span
											key={tag}
											className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-primary text-sm"
										>
											{tag}
											<button
												type="button"
												onClick={() => removeTag(tag)}
												className="hover:text-primary/70"
											>
												×
											</button>
										</span>
									))}
								</div>
							)}
						</div>

						{/* Submit */}
						<div className="flex flex-col-reverse gap-3 border-t border-gray-800 pt-4 sm:flex-row">
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									setTitle("");
									setContent("");
									setPostType("general");
									setVisibility("public");
									setTags([]);
									setUploadedFiles([]);
									setUploadError(null);
								}}
								disabled={isLoading || isUploading}
								size="lg"
								className="sm:flex-1"
							>
								Clear All
							</Button>
							<Button
								type="submit"
								disabled={isLoading || isUploading || !title.trim()}
								className="sm:flex-1"
								size="lg"
							>
								{isLoading ? (
									<>
										<Loader2 className="mr-2 h-4 w-4 animate-spin" />
										Creating...
									</>
								) : (
									<>
										<File className="mr-2 h-4 w-4" />
										Create Post
									</>
								)}
							</Button>
						</div>
					</form>
				</CardContent>
			</Card>
		</div>
	);
}
