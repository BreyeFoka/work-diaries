"use client";

import { FileImage, FileText, Loader2, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface UploadedFile {
	url: string;
	filename: string;
	originalName: string;
	size: number;
	mimetype: string;
	alt?: string;
}

interface FileUploadProps {
	onFilesChange: (files: UploadedFile[]) => void;
	maxFiles?: number;
	acceptedTypes?: string[];
}

export function FileUpload({
	onFilesChange,
	maxFiles = 5,
	acceptedTypes = ["image/*"],
}: FileUploadProps) {
	const [files, setFiles] = useState<UploadedFile[]>([]);
	const [uploading, setUploading] = useState(false);
	const [dragOver, setDragOver] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);

	const uploadFile = async (file: File): Promise<UploadedFile> => {
		// Validate file type
		if (!file.type.startsWith("image/")) {
			throw new Error("Only image files are allowed");
		}

		// Validate file size (10MB)
		if (file.size > 10 * 1024 * 1024) {
			throw new Error("File size must be less than 10MB");
		}

		const formData = new FormData();
		formData.append("file", file);

		const response = await fetch("http://localhost:3000/upload", {
			method: "POST",
			body: formData,
			credentials: "include",
		});

		if (!response.ok) {
			throw new Error("Upload failed");
		}

		const data = await response.json();
		return data.file;
	};

	const handleFileSelect = async (selectedFiles: FileList | null) => {
		if (!selectedFiles) return;

		setError(null);
		const fileArray = Array.from(selectedFiles);
		const remainingSlots = maxFiles - files.length;

		if (fileArray.length > remainingSlots) {
			setError(`You can only upload ${remainingSlots} more image(s)`);
			return;
		}

		// Validate all files are images
		const nonImageFiles = fileArray.filter((f) => !f.type.startsWith("image/"));
		if (nonImageFiles.length > 0) {
			setError("Only image files (JPEG, PNG, GIF, WebP) are allowed");
			return;
		}

		setUploading(true);
		try {
			const uploadPromises = fileArray.map(uploadFile);
			const uploadedFiles = await Promise.all(uploadPromises);

			const newFiles = [...files, ...uploadedFiles];
			setFiles(newFiles);
			onFilesChange(newFiles);
		} catch (error) {
			console.error("Upload error:", error);
			setError(
				error instanceof Error ? error.message : "Failed to upload images",
			);
		} finally {
			setUploading(false);
		}
	};

	const removeFile = (index: number) => {
		const newFiles = files.filter((_, i) => i !== index);
		setFiles(newFiles);
		onFilesChange(newFiles);
	};

	const handleDragOver = (e: React.DragEvent) => {
		e.preventDefault();
		setDragOver(true);
	};

	const handleDragLeave = (e: React.DragEvent) => {
		e.preventDefault();
		setDragOver(false);
	};

	const handleDrop = (e: React.DragEvent) => {
		e.preventDefault();
		setDragOver(false);
		handleFileSelect(e.dataTransfer.files);
	};

	const getFileIcon = (mimetype: string) => {
		if (mimetype.startsWith("image/")) {
			return <FileImage className="h-8 w-8 text-blue-500" />;
		}
		return <FileText className="h-8 w-8 text-gray-500" />;
	};

	const formatFileSize = (bytes: number) => {
		if (bytes === 0) return "0 Bytes";
		const k = 1024;
		const sizes = ["Bytes", "KB", "MB", "GB"];
		const i = Math.floor(Math.log(bytes) / Math.log(k));
		return `${Number.parseFloat((bytes / k ** i).toFixed(2))} ${sizes[i]}`;
	};

	return (
		<div className="space-y-4">
			{/* Upload Area */}
			<Card
				className={`border-2 border-dashed transition-all duration-200 ${
					dragOver ? "border-primary bg-primary/5 shadow-sm" : "border-border hover:border-primary/50"
				}`}
			>
				<CardContent className="p-8">
					<div
						className="cursor-pointer text-center"
						onDragOver={handleDragOver}
						onDragLeave={handleDragLeave}
						onDrop={handleDrop}
						onClick={() => fileInputRef.current?.click()}
					>
						{uploading ? (
							<div className="flex flex-col items-center space-y-3">
								<Loader2 className="h-10 w-10 animate-spin text-primary" />
								<p className="font-medium text-foreground text-sm">Uploading...</p>
							</div>
						) : (
							<div className="flex flex-col items-center space-y-3">
								<div className="rounded-full bg-primary/10 p-3">
									<Upload className="h-6 w-6 text-primary" />
								</div>
								<div className="space-y-1">
									<p className="font-medium text-foreground text-sm">
										Click to upload or drag and drop
									</p>
									<p className="text-muted-foreground text-xs">
										Max {maxFiles} images, 10MB each
									</p>
								</div>
							</div>
						)}
					</div>
					<input
						ref={fileInputRef}
						type="file"
						multiple
						accept="image/jpeg,image/png,image/gif,image/webp"
						onChange={(e) => handleFileSelect(e.target.files)}
						className="hidden"
					/>
				</CardContent>
			</Card>
			{/* Error Message */}
			{error && (
				<div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-red-600 text-sm">
					<X className="h-4 w-4 flex-shrink-0" />
					<span>{error}</span>
					<button
						type="button"
						onClick={() => setError(null)}
						className="ml-auto"
					>
						<X className="h-4 w-4" />
					</button>
				</div>
			)}{" "}
			{/* Uploaded Files */}
			{files.length > 0 && (
				<div className="space-y-2">
					<h4 className="font-medium text-gray-700 text-sm">
						Uploaded Files ({files.length})
					</h4>
					<div className="space-y-2">
						{files.map((file, index) => (
							<div
								key={file.filename}
								className="flex items-center justify-between rounded-lg bg-gray-50 p-3"
							>
								<div className="flex items-center space-x-3">
									{getFileIcon(file.mimetype)}
									<div>
										<p className="font-medium text-gray-900 text-sm">
											{file.originalName}
										</p>
										<p className="text-gray-500 text-xs">
											{formatFileSize(file.size)} • {file.mimetype}
										</p>
									</div>
								</div>
								<Button
									variant="ghost"
									size="sm"
									onClick={() => removeFile(index)}
									className="text-red-500 hover:bg-red-50 hover:text-red-700"
								>
									<X className="h-4 w-4" />
								</Button>
							</div>
						))}
					</div>
				</div>
			)}
		</div>
	);
}
