import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function resolveMediaUrl(url?: string | null): string {
	if (!url) {
		return "";
	}

	const apiBase = process.env.NEXT_PUBLIC_SERVER_URL?.replace(/\/$/, "") || "";

	if (url.startsWith("/")) {
		return apiBase ? `${apiBase}${url}` : url;
	}

	if (!apiBase) {
		return url;
	}

	try {
		const parsed = new URL(url);
		if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") {
			return `${apiBase}${parsed.pathname}${parsed.search}${parsed.hash}`;
		}
	} catch {
		if (url.startsWith("r2/") || url.startsWith("uploads/")) {
			return `${apiBase}/${url}`;
		}
	}

	return url;
}
