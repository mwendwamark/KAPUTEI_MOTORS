"use client";

import { useEffect } from "react";

type TrackedEvent = "view" | "call_click" | "whatsapp_click" | "share_click";

const TRACK_EVENTS: readonly TrackedEvent[] = [
  "view",
  "call_click",
  "whatsapp_click",
  "share_click",
];

function sourceFromReferrer(): string {
  if (!document.referrer) {
    return "direct";
  }

  let hostname = "";

  try {
    hostname = new URL(document.referrer).hostname.toLowerCase();
  } catch {
    return "other";
  }

  if (hostname.includes("google.")) {
    return "google";
  }

  if (hostname.includes("instagram.")) {
    return "instagram";
  }

  if (hostname.includes("facebook.")) {
    return "facebook";
  }

  if (hostname.includes("whatsapp.") || hostname === "wa.me") {
    return "whatsapp";
  }

  if (hostname.includes("tiktok.")) {
    return "tiktok";
  }

  return "other";
}

function deviceFromWidth(): string {
  return window.innerWidth < 768 ? "mobile" : "desktop";
}

function sendEvent(
  vehicleId: string,
  event: TrackedEvent,
  source: string,
  device: string,
) {
  const body = JSON.stringify({
    vehicle_id: vehicleId,
    event,
    source,
    device,
  });

  if (navigator.sendBeacon) {
    navigator.sendBeacon(
      "/api/track",
      new Blob([body], { type: "application/json" }),
    );
    return;
  }

  void fetch("/api/track", {
    method: "POST",
    body,
    headers: { "content-type": "application/json" },
    keepalive: true,
  }).catch(() => {});
}

export default function VehicleViewTracker({
  vehicleId,
}: {
  vehicleId: string;
}) {
  useEffect(() => {
    const source = sourceFromReferrer();
    const device = deviceFromWidth();
    const storageKey = `km:view:${vehicleId}`;
    let alreadyViewed = false;

    try {
      alreadyViewed = sessionStorage.getItem(storageKey) === "1";

      if (!alreadyViewed) {
        sessionStorage.setItem(storageKey, "1");
      }
    } catch {
      alreadyViewed = false;
    }

    if (!alreadyViewed) {
      sendEvent(vehicleId, "view", source, device);
    }

    const handleClick = (event: MouseEvent) => {
      const target = event.target;

      if (!(target instanceof Element)) {
        return;
      }

      const element = target.closest<HTMLElement>("[data-track-event]");
      const tracked = element?.dataset.trackEvent;

      if (
        tracked &&
        (TRACK_EVENTS as readonly string[]).includes(tracked) &&
        tracked !== "view"
      ) {
        sendEvent(vehicleId, tracked as TrackedEvent, source, device);
      }
    };

    document.addEventListener("click", handleClick);

    return () => document.removeEventListener("click", handleClick);
  }, [vehicleId]);

  return null;
}
