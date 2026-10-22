"use client";

import { BarChart3, Edit, Eye, Heart, MessageSquare, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { RefinedPostCard as PostCard } from "@/components/refined-post-card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { client } from "@/utils/orpc";

interface Post {
    id: string;
    title: string;
    content: string | null;
    postType: string;
    viewCount: number;
    reactionCount: number;
    commentCount: number;
    createdAt: Date;
    author: {
        id: string;
        name: string;
        image: string | null;
    };
    images?: Array<{
        id: string;
        url: string;
        thumbnailUrl: string | null;
        alt: string | null;
    }>;
    tags?: Array<{
        tag: {
            id: string;
            name: string;
            slug: string;
        };
    }>;
}

interface UserStats {
    totalPosts: number;
    totalReactions: number;
    totalComments: number;
    totalViews: number;
}

const emptyStats: UserStats = {
    totalPosts: 0,
    totalReactions: 0,
    totalComments: 0,
    totalViews: 0,
};

export default function ProfilePage() {
    const { data: session, isPending } = authClient.useSession();
    const [posts, setPosts] = useState<Post[]>([]);
    const [loadingPosts, setLoadingPosts] = useState(true);

    useEffect(() => {
        const loadPosts = async () => {
            if (!session?.user.id) {
                setPosts([]);
                setLoadingPosts(false);
                return;
            }

            setLoadingPosts(true);
            try {
                const allPosts = await client.posts.list({
                    limit: 100,
                    offset: 0,
                    visibility: "public",
                }) as Post[];

                const ownPosts = allPosts.filter((post) => post.author.id === session.user.id);
                setPosts(ownPosts);
            } catch (_error) {
                setPosts([]);
            } finally {
                setLoadingPosts(false);
            }
        };

        void loadPosts();
    }, [session?.user.id]);

    const stats = useMemo<UserStats>(() => {
        if (posts.length === 0) {
            return emptyStats;
        }

        return {
            totalPosts: posts.length,
            totalReactions: posts.reduce((sum, post) => sum + (post.reactionCount || 0), 0),
            totalComments: posts.reduce((sum, post) => sum + (post.commentCount || 0), 0),
            totalViews: posts.reduce((sum, post) => sum + (post.viewCount || 0), 0),
        };
    }, [posts]);

    if (isPending) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,rgba(96,165,250,0.08),transparent_26%),#050816] text-white">
                <div className="text-center">
                    <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                    <p className="text-sm text-white/60">Loading your profile...</p>
                </div>
            </div>
        );
    }

    if (!session) {
        return null;
    }

    const initials = session.user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    const handle = session.user.name.toLowerCase().replace(/\s+/g, "");

    return (
        <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,rgba(168,85,247,0.12),transparent_24%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.1),transparent_26%),#050816] pb-20 text-white md:pb-8">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                <section className="overflow-hidden rounded-4xl border border-white/10 bg-white/4 p-5 backdrop-blur-xl sm:p-7">
                    <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-white/70 text-xs uppercase tracking-[0.16em]">
                        <Sparkles className="h-3.5 w-3.5" />
                        Profile Overview
                    </div>

                    <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                        <div className="flex items-start gap-4">
                            <Avatar className="h-20 w-20 border border-white/15">
                                <AvatarImage src={session.user.image || undefined} />
                                <AvatarFallback className="bg-white/8 text-white">{initials}</AvatarFallback>
                            </Avatar>
                            <div className="space-y-1">
                                <h1 className="font-semibold text-3xl tracking-tight">{session.user.name}</h1>
                                <p className="text-sm text-white/55">@{handle}</p>
                                <p className="max-w-xl text-sm leading-6 text-white/65">
                                    Building in public, collecting weird bugs, and turning fixes into reusable lessons.
                                </p>
                            </div>
                        </div>

                        <Button variant="outline" className="rounded-full border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white">
                            <Edit className="mr-2 h-4 w-4" />
                            Edit profile
                        </Button>
                    </div>

                    <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center">
                            <p className="font-semibold text-2xl text-cyan-200">{stats.totalPosts}</p>
                            <p className="mt-1 text-xs text-white/55 uppercase tracking-[0.14em]">Posts</p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center">
                            <p className="font-semibold text-2xl text-rose-200">{stats.totalReactions}</p>
                            <p className="mt-1 text-xs text-white/55 uppercase tracking-[0.14em]">Reactions</p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center">
                            <p className="font-semibold text-2xl text-indigo-200">{stats.totalComments}</p>
                            <p className="mt-1 text-xs text-white/55 uppercase tracking-[0.14em]">Comments</p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center">
                            <p className="font-semibold text-2xl text-emerald-200">{stats.totalViews}</p>
                            <p className="mt-1 text-xs text-white/55 uppercase tracking-[0.14em]">Views</p>
                        </div>
                    </div>
                </section>

                <section className="max-w-3xl space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="inline-flex items-center gap-2 text-sm text-white/70">
                            <BarChart3 className="h-4 w-4" />
                            Recent posts
                        </div>
                        <Link href="/create">
                            <Button className="rounded-full bg-white text-slate-950 hover:bg-white/90">Create post</Button>
                        </Link>
                    </div>

                    {loadingPosts ? (
                        <div className="space-y-4">
                            {[...Array(3)].map((_, i) => (
                                <div key={`profile-loading-${i}`} className="animate-pulse rounded-3xl border border-white/10 bg-white/4 p-6">
                                    <div className="mb-4 flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-white/12" />
                                        <div className="flex-1 space-y-2">
                                            <div className="h-4 w-1/3 rounded bg-white/12" />
                                            <div className="h-3 w-1/4 rounded bg-white/12" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="h-4 rounded bg-white/12" />
                                        <div className="h-4 w-3/4 rounded bg-white/12" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : posts.length === 0 ? (
                        <div className="rounded-3xl border border-white/10 bg-white/4 px-6 py-12 text-center">
                            <p className="font-semibold text-xl">No posts yet</p>
                            <p className="mt-2 text-sm text-white/60">Share your first lesson, bug fix, or build log.</p>
                            <Link href="/create" className="mt-5 inline-flex">
                                <Button className="rounded-full bg-white text-slate-950 hover:bg-white/90">Create your first post</Button>
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {posts.map((post) => (
                                <PostCard key={post.id} post={post} />
                            ))}
                        </div>
                    )}
                </section>

                <section className="max-w-3xl rounded-3xl border border-white/10 bg-white/4 p-5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                            <p className="mb-1 inline-flex items-center gap-2 text-sm text-white/75">
                                <Heart className="h-4 w-4 text-rose-200" />
                                Engagement
                            </p>
                            <p className="text-xs text-white/50">Your reactions and comments are growing steadily.</p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                            <p className="mb-1 inline-flex items-center gap-2 text-sm text-white/75">
                                <MessageSquare className="h-4 w-4 text-indigo-200" />
                                Discussion quality
                            </p>
                            <p className="text-xs text-white/50">Keep sharing detailed context to attract better feedback.</p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                            <p className="mb-1 inline-flex items-center gap-2 text-sm text-white/75">
                                <Eye className="h-4 w-4 text-emerald-200" />
                                Reach
                            </p>
                            <p className="text-xs text-white/50">Posts with tags and screenshots usually perform best.</p>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}