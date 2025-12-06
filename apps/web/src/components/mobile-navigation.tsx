"use client";

import { Heart, Home, Plus, Search, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const publicNavigation = [
	{
		name: "Feed",
		href: "/feed",
		icon: Home,
	},
	{
		name: "Search",
		href: "/search",
		icon: Search,
	},
	{
		name: "Profile",
		href: "/login",
		icon: User,
	},
];

const authenticatedNavigation = [
	{
		name: "Feed",
		href: "/feed",
		icon: Home,
	},
	{
		name: "Search",
		href: "/search",
		icon: Search,
	},
	{
		name: "Create",
		href: "/create",
		icon: Plus,
	},
	{
		name: "Activity",
		href: "/activity",
		icon: Heart,
	},
	{
		name: "Profile",
		href: "/profile",
		icon: User,
	},
];

export function MobileNavigation() {
	const pathname = usePathname();
	const { data: session } = authClient.useSession();
	const navigation = session ? authenticatedNavigation : publicNavigation;

	return (
		<nav
			className="safe-area-inset-bottom fixed right-0 bottom-0 left-0 z-50 border-gray-800 border-t bg-gray-950/90 backdrop-blur-lg md:hidden"
			style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
		>
			<div className="grid grid-cols-5">
				{navigation.map((item) => {
					const isActive = pathname === item.href;
					return (
						<Link
							key={item.name}
							href={item.href as any}
							className={cn(
								"flex min-h-[58px] flex-col items-center justify-center gap-1 py-2 transition-all duration-150 active:scale-95",
								isActive
									? "text-primary"
									: "text-muted-foreground hover:text-foreground active:bg-accent",
							)}
						>
							<item.icon
								className={cn(
									"h-5 w-5 transition-transform",
									isActive && "scale-110",
								)}
							/>
							<span
								className={cn(
									"font-medium text-[10px]",
									isActive && "font-semibold",
								)}
							>
								{item.name}
							</span>
						</Link>
					);
				})}
			</div>
		</nav>
	);
}
