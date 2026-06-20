"use server";

import { z } from "zod/v4";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/dal";
import { getAdminClient } from "@/lib/supabase/admin";

const statusSchema = z.enum(["new", "preparing", "ready", "delivered"]);

export async function setStatus(
  orderId: string,
  status: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireAdmin();

  const parsed = statusSchema.safeParse(status);
  if (!parsed.success) return { ok: false, error: "errorGeneric" };

  const { error } = await getAdminClient()
    .from("orders")
    .update({ status: parsed.data })
    .eq("id", orderId);

  if (error) return { ok: false, error: "errorGeneric" };

  revalidatePath("/admin");
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true };
}

export async function setSuppliesAmount(
  orderId: string,
  amount: number
): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireAdmin();

  const parsed = z.number().min(0).safeParse(amount);
  if (!parsed.success) return { ok: false, error: "errorGeneric" };

  const { error } = await getAdminClient()
    .from("orders")
    .update({ supplies_amount: parsed.data })
    .eq("id", orderId);

  if (error) return { ok: false, error: "errorGeneric" };

  revalidatePath("/admin");
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true };
}

export async function getSignedImageUrl(
  imagePath: string
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  await requireAdmin();

  const { data, error } = await getAdminClient()
    .storage.from("supply-lists")
    .createSignedUrl(imagePath, 300);

  if (error || !data?.signedUrl) return { ok: false, error: "errorGeneric" };

  return { ok: true, url: data.signedUrl };
}
