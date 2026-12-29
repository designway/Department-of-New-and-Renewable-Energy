import { param, type SearchParams } from "@/lib/search";
import { ReviewQueue } from "./review-queue";

export const metadata = { title: "Review Queue" };

export default async function ReviewQueuePage({ searchParams }: { searchParams: SearchParams }) {
  return <ReviewQueue q={param((await searchParams).q)} />;
}
