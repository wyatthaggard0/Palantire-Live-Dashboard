"use client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { formatTimestamp } from "@/lib/format";
import type { ApiResponse, NewsItem } from "@/lib/types";
import { ExternalLink } from "lucide-react";
import Image from "next/image";

export default function NewsFeed() {
  const { data: res } = useQuery<ApiResponse<NewsItem[]>>({
    queryKey: ["news"],
    queryFn: () => fetch("/api/news").then((r) => r.json()),
    staleTime: 300000,
    refetchInterval: 300000,
  });

  const news = res?.data ?? [];

  return (
    <Card>
      <CardHeader><CardTitle>Latest News</CardTitle></CardHeader>
      {!res ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="animate-pulse flex gap-3">
              <div className="w-16 h-12 rounded bg-[#1e1e2e] shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3 rounded bg-[#1e1e2e] w-full" />
                <div className="h-3 rounded bg-[#1e1e2e] w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {news.map((item, i) => (
            <a
              key={i}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex gap-3 group hover:bg-[#0d0d14] rounded-lg p-2 -mx-2 transition-colors"
            >
              {item.thumbnail && (
                <div className="relative w-16 h-12 rounded overflow-hidden shrink-0 bg-[#1e1e2e]">
                  <Image src={item.thumbnail} alt="" fill className="object-cover" unoptimized />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-200 group-hover:text-white line-clamp-2 leading-snug font-medium">
                  {item.title}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-slate-500">{item.publisher}</span>
                  <span className="text-xs text-slate-600">·</span>
                  <span className="text-xs text-slate-500">{formatTimestamp(item.providerPublishTime)}</span>
                  <ExternalLink size={10} className="text-slate-600 group-hover:text-slate-400 ml-auto shrink-0" />
                </div>
              </div>
            </a>
          ))}
        </div>
      )}
    </Card>
  );
}
