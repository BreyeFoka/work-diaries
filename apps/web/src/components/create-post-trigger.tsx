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
            className="mb-4"
        >
            <div
                onClick={() => router.push("/create")}
                className="group relative cursor-pointer overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:border-slate-300 hover:shadow-md"
            >
                <div className="flex gap-4 items-center">
                    {/* Avatar */}
                    <div className="shrink-0">
                        {user?.image ? (
                            <img
                                src={user.image}
                                alt={user.name}
                                className="h-10 w-10 rounded-full object-cover ring-2 ring-slate-200"
                            />
                        ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-slate-100 to-slate-200 font-semibold text-slate-700 text-sm ring-2 ring-slate-200">
                                {user?.name?.charAt(0).toUpperCase() || "U"}
                            </div>
                        )}
                    </div>

                    {/* Input-like Trigger */}
                    <div className="flex-1">
                        <div className="flex w-full items-center rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-500 transition-colors group-hover:border-slate-300 group-hover:bg-slate-100">
                            <span className="text-sm font-medium">What are you building today?</span>
                        </div>
                    </div>

                    {/* Action Icons */}
                    <div className="hidden sm:flex items-center gap-2 text-slate-400">
                        <div className="rounded-lg p-2 transition-colors hover:bg-slate-100 hover:text-slate-700">
                            <Image className="w-5 h-5" />
                        </div>
                        <div className="rounded-lg p-2 transition-colors hover:bg-slate-100 hover:text-slate-700">
                            <PenLine className="w-5 h-5" />
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
