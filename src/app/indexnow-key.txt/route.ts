import { getIndexNowKey } from "@/lib/seo/site";

export const dynamic = "force-static";

export function GET() {
  const key = getIndexNowKey();
  return new Response(key, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
