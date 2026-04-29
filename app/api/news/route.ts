import { NextResponse } from "next/server";
import { getSearch, meta } from "@/lib/yahoo";

export const revalidate = 300;

export async function GET() {
  try {
    const ticker = process.env.NEXT_PUBLIC_DEFAULT_TICKER ?? "PLTR";
    const result = await getSearch(ticker);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const news = (result.news ?? []).slice(0, 10).map((n: any) => ({
      title: n.title,
      link: n.link,
      publisher: n.publisher,
      providerPublishTime: typeof n.providerPublishTime === "number"
        ? n.providerPublishTime
        : Math.floor(new Date(n.providerPublishTime as string).getTime() / 1000),
      thumbnail: (n as { thumbnail?: { resolutions?: { url?: string }[] } }).thumbnail?.resolutions?.[0]?.url,
    }));
    return NextResponse.json({ data: news, meta: meta() });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
