"use client";

import { Heart, Home, Plus, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import UserMenu from "./user-menu";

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
];

export function DesktopNavigation() {
	const pathname = usePathname();
	const { data: session } = authClient.useSession();
	const navigation = session ? authenticatedNavigation : publicNavigation;

		return (
			<div className="fixed top-0 right-0 left-0 z-50 hidden border-gray-800 border-b bg-gray-950/90 backdrop-blur-lg md:flex">
				<div className="container mx-auto max-w-7xl px-6">
					<div className="flex h-14 items-center justify-between">
					{/* Logo */}
					<Link
						href="/feed"
						as="/feed"
						className="flex items-center gap-2.5 transition-opacity hover:opacity-80"
					>
						<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/80">
							<span className="font-bold text-[11px] text-primary-foreground">
								WD
							</span>
						</div>
						<span className="font-semibold text-foreground text-lg tracking-tight">
							Work Diaries
						</span>
					</Link>

					{/* Navigation Links */}
					<nav className="flex items-center space-x-0.5">
						{navigation.map((item) => {
							const isActive = pathname === item.href;
							return (
								<Link
									key={item.name}
									href={item.href as any}
									className={cn(
										"flex items-center gap-2 rounded-lg px-3.5 py-2 font-medium text-sm transition-all duration-150",
										isActive
											? "bg-primary text-primary-foreground shadow-sm"
											: "text-muted-foreground hover:bg-accent hover:text-foreground",
									)}
								>
									<item.icon className="h-4 w-4" />
									{item.name}
								</Link>
							);
						})}
					</nav>

					{/* User Actions */}
					<div className="flex items-center gap-3">
						<UserMenu />
					</div>
				</div>
			</div>
		</div>
	);
}
