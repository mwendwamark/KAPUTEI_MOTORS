"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { DeleteVehicleState } from "@/lib/admin/types";

const GENERAL_ERROR = "We could not delete this vehicle. Please try again.";
const idSchema = z.string().uuid();

export async function deleteVehicle(
  _previousState: DeleteVehicleState,
  formData: FormData,
): Promise<DeleteVehicleState> {
  const parsedId = idSchema.safeParse(formData.get("id"));

  if (!parsedId.success) {
    return { ok: false, error: GENERAL_ERROR };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: GENERAL_ERROR };
  }

  const { data: isAdmin, error: adminError } = await supabase.rpc("is_admin");

  if (adminError || isAdmin !== true) {
    return { ok: false, error: GENERAL_ERROR };
  }

  const vehicleId = parsedId.data;

  const { data: images, error: imagesError } = await supabase
    .from("vehicle_images")
    .select("storage_path")
    .eq("vehicle_id", vehicleId)
    .returns<{ storage_path: string }[]>();

  if (imagesError) {
    return { ok: false, error: GENERAL_ERROR };
  }

  const storagePaths = (images ?? [])
    .map((image) => image.storage_path)
    .filter((path) => typeof path === "string" && path.length > 0);

  if (storagePaths.length > 0) {
    const { error: removeError } = await supabase.storage
      .from("vehicle-images")
      .remove(storagePaths);

    if (removeError) {
      return { ok: false, error: GENERAL_ERROR };
    }
  }

  const { data: deleted, error: deleteError } = await supabase
    .from("vehicles")
    .delete()
    .eq("id", vehicleId)
    .select("id")
    .maybeSingle();

  if (deleteError || !deleted) {
    return { ok: false, error: GENERAL_ERROR };
  }

  revalidatePath("/admin/vehicles");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/cars");
  revalidatePath("/cars/[slug]", "page");

  return { ok: true, error: null };
}
