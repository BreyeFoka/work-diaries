import { useForm } from "@tanstack/react-form";
import { Code2, Lock, Mail, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import z from "zod";
import { authClient } from "@/lib/auth-client";
import Loader from "./loader";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

export default function SignUpForm({
	onSwitchToSignIn,
}: {
	onSwitchToSignIn: () => void;
}) {
	const router = useRouter();
	const { isPending } = authClient.useSession();

	const form = useForm({
		defaultValues: {
			email: "",
			password: "",
			name: "",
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
						toast.success("Welcome to Work Diaries!");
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
				email: z.email("Invalid email address"),
				password: z.string().min(8, "Password must be at least 8 characters"),
			}),
		},
	});

	if (isPending) {
		return <Loader />;
	}

	return (
		<div className="flex min-h-screen bg-gray-950">
			{/* Left Side - Branding */}
			<div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary/20 via-purple-900/20 to-gray-900 p-12 flex-col justify-between">
				<div>
					<Link href="/" className="flex items-center gap-3">
						<div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary shadow-lg">
							<Code2 className="h-6 w-6 text-white" />
						</div>
						<span className="font-bold text-2xl text-white">Work Diaries</span>
					</Link>
				</div>

				<div className="space-y-6">
					<h2 className="font-bold text-4xl text-white leading-tight">
						Join thousands of
						<br />
						<span className="text-primary">developers worldwide</span>
					</h2>
					<p className="text-gray-400 text-lg">
						Start sharing your coding adventures, learn from others, and be part
						of a community that truly gets it.
					</p>
				</div>

				<div className="text-gray-500 text-sm">
					© 2025 Work Diaries. Made with ❤️ by developers, for developers.
				</div>
			</div>

			{/* Right Side - Form */}
			<div className="flex-1 flex items-center justify-center p-8">
				<div className="w-full max-w-md space-y-8">
					{/* Mobile Logo */}
					<div className="lg:hidden text-center">
						<Link href="/" className="inline-flex items-center gap-3 mb-8">
							<div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary shadow-lg">
								<Code2 className="h-6 w-6 text-white" />
							</div>
							<span className="font-bold text-2xl text-white">Work Diaries</span>
						</Link>
					</div>

					<div>
						<h1 className="font-bold text-3xl text-white">Create your account</h1>
						<p className="mt-2 text-gray-400">Start your developer journey today</p>
					</div>

					<form
						onSubmit={(e) => {
							e.preventDefault();
							e.stopPropagation();
							form.handleSubmit();
						}}
						className="space-y-6"
					>
						<div>
							<form.Field name="name">
								{(field) => (
									<div className="space-y-2">
										<Label htmlFor={field.name} className="text-gray-300">
											Full name
										</Label>
										<div className="relative">
											<User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
											<Input
												id={field.name}
												name={field.name}
												placeholder="John Doe"
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												className="pl-10 bg-gray-900 border-gray-800 text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary"
											/>
										</div>
										{field.state.meta.errors.map((error) => (
											<p key={error?.message} className="text-red-400 text-sm">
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
										<Label htmlFor={field.name} className="text-gray-300">
											Email address
										</Label>
										<div className="relative">
											<Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
											<Input
												id={field.name}
												name={field.name}
												type="email"
												placeholder="you@example.com"
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												className="pl-10 bg-gray-900 border-gray-800 text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary"
											/>
										</div>
										{field.state.meta.errors.map((error) => (
											<p key={error?.message} className="text-red-400 text-sm">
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
										<Label htmlFor={field.name} className="text-gray-300">
											Password
										</Label>
										<div className="relative">
											<Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
											<Input
												id={field.name}
												name={field.name}
												type="password"
												placeholder="••••••••"
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												className="pl-10 bg-gray-900 border-gray-800 text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary"
											/>
										</div>
										{field.state.meta.errors.map((error) => (
											<p key={error?.message} className="text-red-400 text-sm">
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
									className="w-full h-11"
									disabled={!state.canSubmit || state.isSubmitting}
								>
									{state.isSubmitting ? "Creating account..." : "Create account"}
								</Button>
							)}
						</form.Subscribe>
					</form>

					<div className="relative">
						<div className="absolute inset-0 flex items-center">
							<div className="w-full border-t border-gray-800" />
						</div>
						<div className="relative flex justify-center text-sm">
							<span className="bg-gray-950 px-2 text-gray-500">or</span>
						</div>
					</div>

					<div className="text-center">
						<button
							type="button"
							onClick={onSwitchToSignIn}
							className="text-gray-400 hover:text-primary transition-colors"
						>
							Already have an account?{" "}
							<span className="text-primary font-semibold">Sign in</span>
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
