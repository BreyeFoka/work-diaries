import { Hono } from "hono";

export const ALLOWED_TYPES = [
	"image/jpeg",
	"image/png",
	"image/gif",
	"image/webp",
];
export const MAX_BYTES = 10 * 1024 * 1024;

export type UploadDeps = {
	/** Returns the signed-in session for these request headers, or null. */
	getSession: (headers: Headers) => Promise<unknown>;
	/** Stores the file and returns where it can be read from. */
	store: (
		buffer: Buffer,
		originalName: string,
		mimetype: string,
	) => Promise<{ url: string; filename: string }>;
};

/** POST /upload: signed-in users can upload one image of up to 10 MB. */
export function uploadRoutes({ getSession, store }: UploadDeps) {
	const app = new Hono();

	app.post("/upload", async (c) => {
		const session = await getSession(c.req.raw.headers);
		if (!session) {
			return c.json({ error: "Sign in to upload files" }, 401);
		}

		let body: FormData;
		try {
			body = await c.req.formData();
		} catch {
			return c.json({ error: "Expected a multipart form upload" }, 400);
		}

		const file = body.get("file");
		if (!(file instanceof File)) {
			return c.json({ error: "No file uploaded" }, 400);
		}
		if (!ALLOWED_TYPES.includes(file.type)) {
			return c.json({ error: "Only image files are allowed" }, 400);
		}
		if (file.size > MAX_BYTES) {
			return c.json({ error: "File too large (max 10MB)" }, 400);
		}

		try {
			const buffer = Buffer.from(await file.arrayBuffer());
			const { url, filename } = await store(buffer, file.name, file.type);
			return c.json({
				success: true,
				file: {
					url,
					filename,
					originalName: file.name,
					size: file.size,
					mimetype: file.type,
				},
			});
		} catch (error) {
			console.error("Upload error:", error);
			return c.json({ error: "Upload failed" }, 500);
		}
	});

	return app;
}
