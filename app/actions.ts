"use server";

import { z } from "zod/v4";
import { getAdminClient } from "@/lib/supabase/admin";

const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8 MB
const ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/heic",
  "image/heif",
  "image/webp",
];

const orderSchema = z.object({
  customer_name: z.string().min(1),
  phone: z.string().regex(/^(?:\+212|0)[5-7]\d{8}$/),
  city_id: z.uuid(),
  address: z.string().min(1),
  school_name: z.string().min(1),
  school_level: z.string().min(1),
  notes: z.string().optional(),
});

export async function createOrder(
  formData: FormData
): Promise<{ ok: true; ref: number } | { ok: false; error: string }> {
  const raw = {
    customer_name: formData.get("customer_name"),
    phone: (formData.get("phone") as string)?.replace(/\s+/g, ""),
    city_id: formData.get("city_id"),
    address: formData.get("address"),
    school_name: formData.get("school_name"),
    school_level: formData.get("school_level"),
    notes: formData.get("notes") || undefined,
  };

  const parsed = orderSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "required" };
  }

  const file = formData.get("list_image") as File | null;
  if (!file || file.size === 0) {
    return { ok: false, error: "required" };
  }
  if (file.size > MAX_FILE_SIZE) {
    return { ok: false, error: "fileTooLarge" };
  }
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return { ok: false, error: "invalidFileType" };
  }

  const { data: city, error: cityError } = await getAdminClient()
    .from("cities")
    .select("id, delivery_fee")
    .eq("id", parsed.data.city_id)
    .eq("active", true)
    .single();

  if (cityError || !city) {
    return { ok: false, error: "errorGeneric" };
  }

  const ext = file.name.split(".").pop() || "jpg";
  const filePath = `${city.id}/${crypto.randomUUID()}.${ext}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const { error: uploadError } = await getAdminClient().storage
    .from("supply-lists")
    .upload(filePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return { ok: false, error: "errorGeneric" };
  }

  const { data: order, error: insertError } = await getAdminClient()
    .from("orders")
    .insert({
      customer_name: parsed.data.customer_name,
      phone: parsed.data.phone,
      city_id: parsed.data.city_id,
      delivery_fee: city.delivery_fee,
      address: parsed.data.address,
      school_name: parsed.data.school_name,
      school_level: parsed.data.school_level,
      list_image_path: filePath,
      notes: parsed.data.notes || null,
    })
    .select("ref")
    .single();

  if (insertError || !order) {
    await getAdminClient().storage.from("supply-lists").remove([filePath]);
    return { ok: false, error: "errorGeneric" };
  }

  return { ok: true, ref: order.ref };
}
