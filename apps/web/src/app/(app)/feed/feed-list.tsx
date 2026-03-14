"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useInView } from "react-intersection-observer";
import { RefinedPostCard as PostCard } from "@/components/refined-post-card";
import { client } from "@/utils/orpc";

export default function FeedList() {
    const { ref, inView } = useInView();

    const {
        data,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        status,
    } = useInfiniteQuery({
        queryKey: ["posts", "feed"],
        queryFn: async ({ pageParam = 0 }) => {
            return await client.posts.list({
                limit: 10,
                offset: pageParam,
                visibility: "public",
            });
        },
        initialPageParam: 0,
        getNextPageParam: (lastPage, allPages) => {
            if (lastPage.length < 10) return undefined;
            return allPages.length * 10;
        },
    });

    useEffect(() => {
        if (inView && hasNextPage) {
            fetchNextPage();
        }
    }, [inView, fetchNextPage, hasNextPage]);

    if (status === "pending") {
        return (
            <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                    <div
                        key={i}
                        className="animate-pulse rounded-xl border border-gray-800 bg-gray-900 p-4 shadow-sm sm:p-6"
                    >
                        <div className="mb-4 flex items-center space-x-3">
                            <div className="h-10 w-10 shrink-0 rounded-full bg-gray-800" />
                            <div className="min-w-0 flex-1">
                                <div className="mb-2 h-4 w-1/3 rounded bg-gray-800" />
                                <div className="h-3 w-1/4 rounded bg-gray-800" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <div className="h-4 rounded bg-gray-800" />
                            <div className="h-4 w-4/5 rounded bg-gray-800" />
                            <div className="mt-3 h-48 rounded-lg bg-gray-800 sm:h-64" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (status === "error") {
        return <div className="text-red-500">Error loading feed</div>;
    }

    return (
        <div className="space-y-4">
            {data?.pages.map((group, i) => (
                <div key={i} className="space-y-4">
                    {group.map((post) => (
                        <PostCard key={post.id} post={post} />
                    ))}
                </div>
            ))}

            <div ref={ref} className="h-4 w-full flex justify-center p-4">
                {isFetchingNextPage && <Loader2 className="animate-spin" />}
            </div>

            {!hasNextPage && data && data.pages[0].length > 0 && (
                <p className="text-center text-gray-500 pt-4">You've reached the end</p>
            )}
        </div>
    );
}
