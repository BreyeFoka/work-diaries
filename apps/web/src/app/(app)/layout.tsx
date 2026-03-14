import { DesktopNavigation } from "@/components/desktop-navigation";
import { MobileNavigation } from "@/components/mobile-navigation";

export default function AppLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<div className="min-h-screen bg-gray-950">
			<DesktopNavigation />
			<main className="container mx-auto max-w-3xl px-3 pt-20 pb-20 sm:px-4 md:px-6 md:pb-8">
				{children}
			</main>
			<MobileNavigation />
		</div>
	);
}
