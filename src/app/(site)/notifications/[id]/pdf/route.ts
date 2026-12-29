import { notificationPdf } from "@/lib/documents";
import { notifications } from "@/lib/mock-data";
import { makePdf } from "@/lib/pdf";

/** The notification as a PDF with its own address, so that other websites can link to it. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const notification = notifications.find((n) => n.id === id);
  if (!notification) return new Response("Not found", { status: 404 });
  return new Response(makePdf(notificationPdf(notification)), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${id}.pdf"` },
  });
}
