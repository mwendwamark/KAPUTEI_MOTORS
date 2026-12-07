import { z } from "zod";
import { trackVehicleEvent } from "@/lib/public/vehicles";

const bodySchema = z.object({
  vehicle_id: z.uuid(),
  event: z.enum(["view", "call_click", "whatsapp_click", "share_click"]),
  source: z.string().trim().min(1).max(40),
  device: z.string().trim().min(1).max(40),
});

const BOT_PATTERN = /bot|crawl|spider|headless|lighthouse|pagespeed/i;

export async function POST(request: Request) {
  const userAgent = request.headers.get("user-agent") ?? "";

  if (BOT_PATTERN.test(userAgent)) {
    return new Response(null, { status: 204 });
  }

  try {
    const parsed = bodySchema.safeParse(await request.json());

    if (!parsed.success) {
      return new Response(null, { status: 204 });
    }

    await trackVehicleEvent({
      vehicleId: parsed.data.vehicle_id,
      event: parsed.data.event,
      source: parsed.data.source,
      device: parsed.data.device,
    });
  } catch {
    // Tracking is best effort and always responds with no content.
  }

  return new Response(null, { status: 204 });
}
