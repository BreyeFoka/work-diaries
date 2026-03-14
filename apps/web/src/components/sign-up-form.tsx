import { useForm } from "@tanstack/react-form";
import { Code2, Lock, Mail, User, ArrowRight, Github } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import z from "zod";
import { authClient } from "@/lib/auth-client";
import Loader from "./loader";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { motion } from "framer-motion";

function GoogleIcon() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4">
			<path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.7 3.9-5.5 3.9-3.3 0-6.1-2.8-6.1-6.3s2.8-6.3 6.1-6.3c1.9 0 3.2.8 4 1.5l2.7-2.6C17.1 2.8 14.8 2 12 2 6.9 2 2.8 6.4 2.8 11.7S6.9 21.5 12 21.5c7 0 9.3-5 9.3-7.5 0-.5-.1-.9-.1-1.3H12z" />
		</svg>
	);
}

export default function SignUpForm({
	onSwitchToSignIn,
}: {
	onSwitchToSignIn: () => void;
}) {
	const router = useRouter();
	const { isPending } = authClient.useSession();

	const signInWithSocial = async (provider: "github" | "google") => {
		await authClient.signIn.social(
			{
				provider,
				callbackURL: "/feed",
			},
			{
				onError: (error) => {
					toast.error(error.error.message || error.error.statusText);
				},
			},
		);
	};

	const form = useForm({
		defaultValues: {
			name: "",
			email: "",
			password: "",
		},
		onSubmit: async ({ value }) => {
			await authClient.signUp.email(
				{
					email: value.email,
					password: value.password,
					name: value.name,
				},
				{
					onSuccess: () => {
						router.push("/feed");
						toast.success("Welcome aboard!");
					},
					onError: (error) => {
						toast.error(error.error.message || error.error.statusText);
					},
				},
			);
		},
		validators: {
			onSubmit: z.object({
				name: z.string().min(2, "Name must be at least 2 characters"),
				email: z.string().email("Invalid email address"),
				password: z.string().min(8, "Password must be at least 8 characters"),
			}),
		},
	});

	if (isPending) {
		return <Loader />;
	}

	return (
		<div className="flex min-h-screen bg-background text-foreground overflow-hidden relative transition-colors duration-300">
			{/* Background Blobs */}
			<div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
				<div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] animate-pulse" />
				<div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/20 rounded-full blur-[120px] animate-pulse delay-1000" />
			</div>

			{/* Left Side - Branding */}
			<motion.div
				initial={{ x: -50, opacity: 0 }}
				animate={{ x: 0, opacity: 1 }}
				transition={{ duration: 0.6, ease: "easeOut" }}
				className="hidden lg:flex lg:w-1/2 relative z-10 p-12 flex-col justify-between border-r border-border bg-card/10 backdrop-blur-3xl"
			>
				<div>
					<Link href="/" className="flex items-center gap-3 group">
						<div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-purple-600 shadow-lg group-hover:shadow-primary/50 transition-all duration-300">
							<Code2 className="h-6 w-6 text-primary-foreground" />
						</div>
						<span className="font-bold text-2xl tracking-tight">Work Diaries</span>
					</Link>
				</div>

				<div className="space-y-8 max-w-lg">
					<h2 className="font-bold text-5xl leading-tight">
						Join the <br />
						<span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">
							coding revolution
						</span>
					</h2>
					<p className="text-muted-foreground text-lg leading-relaxed">
						Create your profile, share your daily wins, and learn from
						developers around the globe.
					</p>

					<div className="grid grid-cols-2 gap-4 pt-4">
						<div className="p-4 rounded-2xl bg-card/50 border border-border">
							<div className="font-bold text-2xl mb-1">10k+</div>
							<div className="text-xs text-muted-foreground">Code Snippets Shared</div>
						</div>
						<div className="p-4 rounded-2xl bg-card/50 border border-border">
							<div className="font-bold text-2xl mb-1">5k+</div>
							<div className="text-xs text-muted-foreground">Active Developers</div>
						</div>
					</div>
				</div>

				<div className="text-muted-foreground text-sm font-medium">
					© 2025 Work Diaries. Made with ❤️ by developers.
				</div>
			</motion.div>

			{/* Right Side - Form */}
			<div className="flex-1 flex items-center justify-center p-6 relative z-10">
				<motion.div
					initial={{ y: 20, opacity: 0 }}
					animate={{ y: 0, opacity: 1 }}
					exit={{ y: -20, opacity: 0 }}
					transition={{ duration: 0.5, delay: 0.2 }}
					className="w-full max-w-md p-8 rounded-3xl bg-card/40 border border-border backdrop-blur-xl shadow-2xl"
				>
					{/* Mobile Logo */}
					<div className="lg:hidden text-center mb-8">
						<Link href="/" className="inline-flex items-center gap-3">
							<div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
								<Code2 className="h-5 w-5 text-primary-foreground" />
							</div>
							<span className="font-bold text-xl">Work Diaries</span>
						</Link>
					</div>

					<div className="mb-8">
						<h1 className="font-bold text-3xl mb-2">Create account</h1>
						<p className="text-muted-foreground">Join our community of developers today</p>
					</div>

					<div className="mb-6 grid grid-cols-1 gap-3">
						<Button
							type="button"
							variant="outline"
							onClick={() => signInWithSocial("github")}
							className="h-11"
						>
							<Github className="mr-2 h-4 w-4" />
							Sign up with GitHub
						</Button>
						<Button
							type="button"
							variant="outline"
							onClick={() => signInWithSocial("google")}
							className="h-11"
						>
							<GoogleIcon />
							<span className="ml-2">Sign up with Google</span>
						</Button>
					</div>

					<div className="mb-6 flex items-center gap-3 text-muted-foreground text-xs">
						<div className="h-px flex-1 bg-border" />
						<span>OR CREATE WITH EMAIL</span>
						<div className="h-px flex-1 bg-border" />
					</div>

					<form
						onSubmit={(e) => {
							e.preventDefault();
							e.stopPropagation();
							form.handleSubmit();
						}}
						className="space-y-5"
					>
						<div>
							<form.Field name="name">
								{(field) => (
									<div className="space-y-2">
										<Label htmlFor={field.name} className="text-foreground font-medium">
											Full Name
										</Label>
										<div className="relative group">
											<div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
												<User className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
											</div>
											<Input
												id={field.name}
												name={field.name}
												placeholder="John Doe"
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												className="pl-10 h-12 bg-background/50 border-input text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:ring-primary/20 rounded-xl transition-all"
											/>
										</div>
										{field.state.meta.errors.map((error) => (
											<p key={error?.message} className="text-red-500 text-xs mt-1">
												{error?.message}
											</p>
										))}
									</div>
								)}
							</form.Field>
						</div>

						<div>
							<form.Field name="email">
								{(field) => (
									<div className="space-y-2">
										<Label htmlFor={field.name} className="text-foreground font-medium">
											Email
										</Label>
										<div className="relative group">
											<div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
												<Mail className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
											</div>
											<Input
												id={field.name}
												name={field.name}
												type="email"
												placeholder="name@example.com"
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												className="pl-10 h-12 bg-background/50 border-input text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:ring-primary/20 rounded-xl transition-all"
											/>
										</div>
										{field.state.meta.errors.map((error) => (
											<p key={error?.message} className="text-red-500 text-xs mt-1">
												{error?.message}
											</p>
										))}
									</div>
								)}
							</form.Field>
						</div>

						<div>
							<form.Field name="password">
								{(field) => (
									<div className="space-y-2">
										<Label htmlFor={field.name} className="text-foreground font-medium">
											Password
										</Label>
										<div className="relative group">
											<div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
												<Lock className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
											</div>
											<Input
												id={field.name}
												name={field.name}
												type="password"
												placeholder="••••••••"
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												className="pl-10 h-12 bg-background/50 border-input text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:ring-primary/20 rounded-xl transition-all"
											/>
										</div>
										{field.state.meta.errors.map((error) => (
											<p key={error?.message} className="text-red-500 text-xs mt-1">
												{error?.message}
											</p>
										))}
									</div>
								)}
							</form.Field>
						</div>

						<form.Subscribe>
							{(state) => (
								<Button
									type="submit"
									className="w-full h-12 text-base font-semibold bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-primary-foreground rounded-xl shadow-lg shadow-primary/25 transition-all active:scale-[0.98]"
									disabled={!state.canSubmit || state.isSubmitting}
								>
									{state.isSubmitting ? (
										<span className="flex items-center gap-2">
											<Loader /> Creating account...
										</span>
									) : (
										<span className="flex items-center gap-2">
											Get Started <ArrowRight className="w-4 h-4" />
										</span>
									)}
								</Button>
							)}
						</form.Subscribe>
					</form>

					<div className="mt-8 pt-6 border-t border-border text-center">
						<p className="text-muted-foreground">
							Already have an account?{" "}
							<button
								type="button"
								onClick={onSwitchToSignIn}
								className="text-foreground font-semibold hover:text-primary transition-colors inline-flex items-center gap-1 group"
							>
								Sign in
								<ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
							</button>
						</p>
					</div>
				</motion.div>
			</div>
		</div>
	);
}
