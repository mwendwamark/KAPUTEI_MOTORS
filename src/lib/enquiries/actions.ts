"use server";

import { createPublicClient } from "@/lib/supabase/public";
import {
  validateEnquiryInput,
  type EnquiryFieldErrors,
} from "./validation";

export type EnquiryState = {
  status: "idle" | "success" | "rate_limited" | "error";
  fieldErrors?: EnquiryFieldErrors;
  formError?: string;
};

const GENERIC_ERROR =
  "We could not send your request. Please try again or call us.";
const VALIDATION_ERROR = "Check the highlighted fields and try again.";

export async function submitEnquiry(
  _previousState: EnquiryState,
  formData: FormData,
): Promise<EnquiryState> {
  const honeypot = formData.get("website");

  if (typeof honeypot === "string" && honeypot.trim() !== "") {
    return { status: "success" };
  }

  const renderedAt = Number(formData.get("rendered_at"));

  if (
    Number.isFinite(renderedAt) &&
    renderedAt > 0 &&
    Date.now() - renderedAt < 3_000
  ) {
    return { status: "success" };
  }

  const parsed = validateEnquiryInput({
    vehicle_id: formData.get("vehicle_id"),
    name: formData.get("name"),
    phone: formData.get("phone"),
    preferred_date: formData.get("preferred_date"),
    message: formData.get("message"),
    consent: formData.get("consent"),
  });

  if (!parsed.ok) {
    return {
      status: "error",
      fieldErrors: parsed.fieldErrors,
      formError: VALIDATION_ERROR,
    };
  }

  try {
    const supabase = createPublicClient();

    const { data: vehicle, error: vehicleError } = await supabase
      .from("vehicles")
      .select("id")
      .eq("id", parsed.data.vehicleId)
      .in("status", ["available", "reserved"])
      .maybeSingle<{ id: string }>();

    if (vehicleError || !vehicle) {
      return { status: "error", formError: GENERIC_ERROR };
    }

    const rpc = supabase.rpc as unknown as (
      fn: string,
      args: Record<string, unknown>,
    ) => Promise<{ data: unknown; error: { code?: string; message?: string } | null }>;

    const { data, error } = await rpc("submit_enquiry", {
      p_vehicle_id: parsed.data.vehicleId,
      p_type: "viewing",
      p_name: parsed.data.name,
      p_phone: parsed.data.phone,
      p_email: null,
      p_message: parsed.data.message,
      p_preferred_date: parsed.data.preferredDate,
      p_preferred_time: null,
      p_consent: true,
    });

    if (error) {
      return { status: "error", formError: GENERIC_ERROR };
    }

    if (data === "ok") {
      return { status: "success" };
    }

    if (data === "rate_limited") {
      return {
        status: "rate_limited",
        formError:
          "You have sent several requests. Please call us instead.",
      };
    }

    return { status: "error", formError: GENERIC_ERROR };
  } catch {
    return { status: "error", formError: GENERIC_ERROR };
  }
}
