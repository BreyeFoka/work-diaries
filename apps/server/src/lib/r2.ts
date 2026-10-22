import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

let client: S3Client | null = null;

function getServerBaseUrl(): string {
	const baseUrl =
		process.env.SERVER_URL ||
		process.env.NEXT_PUBLIC_SERVER_URL ||
		process.env.BETTER_AUTH_URL ||
		"http://localhost:3000";

	return baseUrl.replace(/\/$/, "");
}

function requiredEnv(name: string): string {
	const value = process.env[name];
	if (!value) {
		throw new Error(`Missing required environment variable: ${name}`);
	}
	return value;
}

function getR2Config() {
	const accountId = requiredEnv("R2_ACCOUNT_ID");
	const accessKeyId = requiredEnv("R2_ACCESS_KEY_ID");
	const secretAccessKey = requiredEnv("R2_SECRET_ACCESS_KEY");
	const bucketName = requiredEnv("R2_BUCKET_NAME");

	return {
		accountId,
		accessKeyId,
		secretAccessKey,
		bucketName,
	};
}

export function isR2Configured(): boolean {
	return Boolean(
		process.env.R2_ACCOUNT_ID &&
			process.env.R2_ACCESS_KEY_ID &&
			process.env.R2_SECRET_ACCESS_KEY &&
			process.env.R2_BUCKET_NAME,
	);
}

export function getR2Client(): S3Client {
	if (client) {
		return client;
	}

	const { accountId, accessKeyId, secretAccessKey } = getR2Config();

	client = new S3Client({
		region: "auto",
		endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
		forcePathStyle: true,
		credentials: {
			accessKeyId,
			secretAccessKey,
		},
	});

	return client;
}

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
	const { bucketName } = getR2Config();

	const command = new PutObjectCommand({
		Bucket: bucketName,
		Key: fileName,
		Body: fileBuffer,
		ContentType: contentType,
		CacheControl: "public, max-age=31536000, immutable",
	});

	await getR2Client().send(command);

	// Return public R2 URL when configured; otherwise fallback to server proxy.
	const publicUrl = process.env.R2_PUBLIC_URL?.replace(/\/$/, "");
	if (publicUrl) {
		return `${publicUrl}/${encodeURIComponent(fileName)}`;
	}

	const serverUrl = getServerBaseUrl();
	return `${serverUrl}/r2/${encodeURIComponent(fileName)}`;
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
	const { bucketName } = getR2Config();

	const command = new GetObjectCommand({
		Bucket: bucketName,
		Key: fileName,
	});

	const signedUrl = await getSignedUrl(getR2Client(), command, { expiresIn });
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
