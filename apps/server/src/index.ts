import "dotenv/config";
import { createContext } from "@Work-diaries/api/context";
import { appRouter } from "@Work-diaries/api/routers/index";
import { auth } from "@Work-diaries/auth";
import fs from "node:fs";
import path from "node:path";
import { OpenAPIHandler } from "@orpc/openapi/fetch";
import { OpenAPIReferencePlugin } from "@orpc/openapi/plugins";
import { onError } from "@orpc/server";
import { RPCHandler } from "@orpc/server/fetch";
import { ZodToJsonSchemaConverter } from "@orpc/zod/zod4";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";

const app = new Hono();

const allowedOrigins = [
	process.env.CORS_ORIGIN,
	process.env.WEB_URL,
	process.env.NEXT_PUBLIC_WEB_URL,
	"http://localhost:3001",
]
	.filter(Boolean)
	.map((origin) => origin!.replace(/\/$/, ""));

const uniqueAllowedOrigins = [...new Set(allowedOrigins)];

app.use(logger());
app.use(
	"/*",
	cors({
		origin: (origin) => {
			if (!origin) {
				return uniqueAllowedOrigins[0] || "http://localhost:3001";
			}
			const normalized = origin.replace(/\/$/, "");
			return uniqueAllowedOrigins.includes(normalized)
				? origin
				: uniqueAllowedOrigins[0] || "http://localhost:3001";
		},
		allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
		allowHeaders: ["Content-Type", "Authorization"],
		credentials: true,
	}),
);

// Configure uploads directory - use project root
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
	fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve uploaded files statically
app.use("/uploads/*", async (c) => {
	const filePath = path.join(uploadsDir, c.req.path.replace("/uploads/", ""));
	try {
		const file = await fs.promises.readFile(filePath);
		const ext = path.extname(filePath).toLowerCase();
		const mimeTypes: Record<string, string> = {
			".jpg": "image/jpeg",
			".jpeg": "image/jpeg",
			".png": "image/png",
			".gif": "image/gif",
			".webp": "image/webp",
		};

		return c.newResponse(file, {
			headers: {
				"Content-Type": mimeTypes[ext] || "application/octet-stream",
			},
		});
	} catch (_error) {
		return c.json({ error: "File not found" }, 404);
	}
});

// Proxy R2 files for private buckets or when R2_PUBLIC_URL is not set
app.get("/r2/*", async (c) => {
	const encodedKey = c.req.path.replace(/^\/r2\//, "");
	if (!encodedKey) {
		return c.json({ error: "Missing file key" }, 400);
	}

	const key = decodeURIComponent(encodedKey);
	const { getR2Client, isR2Configured } = await import("./lib/r2.js");
	const { GetObjectCommand } = await import("@aws-sdk/client-s3");

	if (!isR2Configured()) {
		return c.json(
			{ error: "R2 storage is not configured on the server" },
			503,
		);
	}

	try {
		const command = new GetObjectCommand({
			Bucket: process.env.R2_BUCKET_NAME,
			Key: key,
		});

		const response = await getR2Client().send(command);
		const byteArray = await response.Body?.transformToByteArray();

		if (!byteArray) {
			return c.json({ error: "File not found" }, 404);
		}

		return c.newResponse(Buffer.from(byteArray), {
			headers: {
				"Content-Type": response.ContentType || "application/octet-stream",
				"Cache-Control": "public, max-age=31536000, immutable",
			},
		});
	} catch (error) {
		console.error("Error serving R2 file:", error);
		if (error instanceof Error) {
			return c.json({ error: error.message }, 404);
		}
		return c.json({ error: "File not found" }, 404);
	}
});

// File upload endpoint
app.post("/upload", async (c) => {
	try {
		const body = await c.req.formData();
		const file = body.get("file") as File;

		if (!file) {
			return c.json({ error: "No file uploaded" }, 400);
		}

		// Validate file type (only images)
		const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];

		if (!allowedTypes.includes(file.type)) {
			return c.json({ error: "Only image files are allowed" }, 400);
		}

		// Validate file size (10MB limit)
		if (file.size > 10 * 1024 * 1024) {
			return c.json({ error: "File too large (max 10MB)" }, 400);
		}

		// Convert file to buffer
		const arrayBuffer = await file.arrayBuffer();
		const buffer = Buffer.from(arrayBuffer);

		// Upload to R2
		const { uploadToR2, generateUniqueFileName } = await import("./lib/r2.js");
		const filename = generateUniqueFileName(file.name);
		const fileUrl = await uploadToR2(buffer, filename, file.type);

		return c.json({
			success: true,
			file: {
				url: fileUrl,
				filename: filename,
				originalName: file.name,
				size: file.size,
				mimetype: file.type,
			},
		});
	} catch (error) {
		console.error("Upload error:", error);
		if (error instanceof Error) {
			return c.json({ error: error.message }, 500);
		}
		return c.json({ error: "Upload failed" }, 500);
	}
});

app.on(["POST", "GET"], "/api/auth/*", (c) => auth.handler(c.req.raw));

export const apiHandler = new OpenAPIHandler(appRouter, {
	plugins: [
		new OpenAPIReferencePlugin({
			schemaConverters: [new ZodToJsonSchemaConverter()],
		}),
	],
	interceptors: [
		onError((error) => {
			console.error(error);
		}),
	],
});

export const rpcHandler = new RPCHandler(appRouter, {
	interceptors: [
		onError((error) => {
			console.error(error);
		}),
	],
});

app.use("/*", async (c, next) => {
	const context = await createContext({ context: c });

	const rpcResult = await rpcHandler.handle(c.req.raw, {
		prefix: "/rpc",
		context: context,
	});

	if (rpcResult.matched) {
		return c.newResponse(rpcResult.response.body, rpcResult.response);
	}

	const apiResult = await apiHandler.handle(c.req.raw, {
		prefix: "/api-reference",
		context: context,
	});

	if (apiResult.matched) {
		return c.newResponse(apiResult.response.body, apiResult.response);
	}

	await next();
});

app.get("/", (c) => {
	return c.text("OK");
});

import { serve } from "@hono/node-server";

serve(
	{
		fetch: app.fetch,
		port: 3000,
	},
	(info) => {
		console.log(`Server is running on http://localhost:${info.port}`);
	},
);
