import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// Initialize R2 client
export const r2Client = new S3Client({
	region: "auto",
	endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
	forcePathStyle: true,
	credentials: {
		accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
		secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
	},
});

/**
 * Upload a file to R2
 * @param fileBuffer - The file buffer to upload
 * @param fileName - The name for the file in R2
 * @param contentType - The MIME type of the file
 * @returns The public URL of the uploaded file
 */
export async function uploadToR2(
	fileBuffer: Buffer,
	fileName: string,
	contentType: string,
): Promise<string> {
	const bucketName = process.env.R2_BUCKET_NAME || "";
	console.log("R2_PUBLIC_URL:", process.env.R2_PUBLIC_URL);

	const command = new PutObjectCommand({
		Bucket: bucketName,
		Key: fileName,
		Body: fileBuffer,
		ContentType: contentType,
	});

	await r2Client.send(command);

	// Return the public URL or fallback to server proxy
	const publicUrl = process.env.R2_PUBLIC_URL;
	if (publicUrl) {
		return `${publicUrl}/${fileName}`;
	}

	const serverUrl = process.env.SERVER_URL || "http://localhost:3000";
	return `${serverUrl}/r2/${fileName}`;
}

/**
 * Get a signed URL for a private file in R2
 * @param fileName - The name of the file in R2
 * @param expiresIn - Number of seconds until the URL expires (default: 3600)
 * @returns A signed URL that can be used to access the file
 */
export async function getSignedR2Url(
	fileName: string,
	expiresIn: number = 3600,
): Promise<string> {
	const bucketName = process.env.R2_BUCKET_NAME || "";

	const command = new GetObjectCommand({
		Bucket: bucketName,
		Key: fileName,
	});

	const signedUrl = await getSignedUrl(r2Client, command, { expiresIn });
	return signedUrl;
}

/**
 * Generate a unique file name with timestamp
 * @param originalName - The original file name
 * @returns A unique file name
 */
export function generateUniqueFileName(originalName: string): string {
	const timestamp = Date.now();
	const random = Math.round(Math.random() * 1e9);
	const extension = originalName.split(".").pop() || "jpg";
	return `${timestamp}-${random}.${extension}`;
}
