import { describe, expect, it } from "bun:test";

import { MAX_BYTES, uploadRoutes } from "../src/upload";

type Stored = { name: string; type: string; bytes: number };

function makeApp({ signedIn = true, failStore = false } = {}) {
	const stored: Stored[] = [];
	const app = uploadRoutes({
		getSession: async () => (signedIn ? { user: { id: "u1" } } : null),
		store: async (buffer, name, type) => {
			if (failStore)
				throw new Error("R2 credentials rejected for bucket secret-bucket");
			stored.push({ name, type, bytes: buffer.length });
			return { url: `https://files.example/${name}`, filename: `abc-${name}` };
		},
	});
	return { app, stored };
}

function upload(app: ReturnType<typeof makeApp>["app"], file?: File) {
	const form = new FormData();
	if (file) form.append("file", file);
	return app.request("http://localhost/upload", { method: "POST", body: form });
}

const png = (size = 128, name = "photo.png") =>
	new File([new Uint8Array(size)], name, { type: "image/png" });

describe("POST /upload", () => {
	it("refuses anyone who isn't signed in and stores nothing", async () => {
		const { app, stored } = makeApp({ signedIn: false });
		const res = await upload(app, png());
		expect(res.status).toBe(401);
		expect(stored).toHaveLength(0);
	});

	it("stores an image for a signed-in user", async () => {
		const { app, stored } = makeApp();
		const res = await upload(app, png(256));
		expect(res.status).toBe(200);
		const body = await res.json();
		expect(body.file).toMatchObject({
			url: "https://files.example/photo.png",
			size: 256,
			mimetype: "image/png",
		});
		expect(stored).toEqual([
			{ name: "photo.png", type: "image/png", bytes: 256 },
		]);
	});

	it("rejects files that aren't images", async () => {
		const { app, stored } = makeApp();
		const res = await upload(
			app,
			new File(["<script>alert(1)</script>"], "x.html", { type: "text/html" }),
		);
		expect(res.status).toBe(400);
		expect(stored).toHaveLength(0);
	});

	it("rejects files over 10 MB", async () => {
		const { app } = makeApp();
		const res = await upload(app, png(MAX_BYTES + 1));
		expect(res.status).toBe(400);
		expect((await res.json()).error).toContain("10MB");
	});

	it("asks for a file when the form has none", async () => {
		const { app } = makeApp();
		const res = await upload(app);
		expect(res.status).toBe(400);
	});

	it("rejects a body that isn't a form", async () => {
		const { app } = makeApp();
		const res = await app.request("http://localhost/upload", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: "{}",
		});
		expect(res.status).toBe(400);
	});

	it("doesn't leak storage errors to the client", async () => {
		const { app } = makeApp({ failStore: true });
		const originalError = console.error;
		console.error = () => {};
		const res = await upload(app, png());
		console.error = originalError;
		expect(res.status).toBe(500);
		expect(await res.text()).not.toContain("secret-bucket");
	});
});
