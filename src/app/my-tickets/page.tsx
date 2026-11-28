import { redirect } from "next/navigation";

/** Merged into /tickets (Upcoming / Past tabs) */
export default async function MyTicketsRedirect({
  searchParams,
}: {
  searchParams: Promise<{ booked?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.booked === "1" ? "?tab=upcoming&booked=1" : "?tab=upcoming";
  redirect(`/tickets${q}`);
}
