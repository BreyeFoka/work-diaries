"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { motion } from "framer-motion";
import { Image, PenLine } from "lucide-react";

export function CreatePostTrigger() {
    const router = useRouter();
    const { data: session } = authClient.useSession();
    const user = session?.user;

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-8"
        >
            <div
                onClick={() => router.push("/create")}
                className="group relative cursor-pointer overflow-hidden rounded-2xl border border-white/5 bg-white/[0.03] p-4 transition-all hover:bg-white/[0.05] hover:border-white/10 hover:shadow-lg hover:shadow-primary/5"
            >
                <div className="flex gap-4 items-center">
                    {/* Avatar */}
                    <div className="shrink-0">
                        {user?.image ? (
                            <img
                                src={user.image}
                                alt={user.name}
                                className="h-10 w-10 rounded-full object-cover ring-2 ring-white/10"
                            />
                        ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-primary/10 font-semibold text-primary text-sm ring-2 ring-white/10">
                                {user?.name?.charAt(0).toUpperCase() || "U"}
                            </div>
                        )}
                    </div>

                    {/* Input-like Trigger */}
                    <div className="flex-1">
                        <div className="flex w-full items-center rounded-xl bg-white/5 px-4 py-2.5 text-gray-400 border border-transparent transition-colors group-hover:bg-white/10 group-hover:border-white/5">
                            <span className="text-sm font-medium">What's your code story today?</span>
                        </div>
                    </div>

                    {/* Action Icons */}
                    <div className="hidden sm:flex items-center gap-2 text-gray-500">
                        <div className="p-2 rounded-lg hover:bg-white/10 hover:text-primary transition-colors">
                            <Image className="w-5 h-5" />
                        </div>
                        <div className="p-2 rounded-lg hover:bg-white/10 hover:text-primary transition-colors">
                            <PenLine className="w-5 h-5" />
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
