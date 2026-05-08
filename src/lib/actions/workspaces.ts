"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { Workspace } from "@/models/Workspace";
import { Link } from "@/models/Link";
import { requireUserId } from "@/lib/session";
import { slugify } from "@/lib/slug";

const NameSchema = z.object({ name: z.string().min(1).max(60), color: z.string().optional() });

export async function createWorkspace(formData: FormData) {
  const userId = await requireUserId();
  const parsed = NameSchema.parse({
    name: formData.get("name"),
    color: formData.get("color") || undefined,
  });
  await connectDB();
  const base = slugify(parsed.name);
  let slug = base;
  let n = 1;
  while (await Workspace.exists({ ownerId: userId, slug })) {
    n += 1;
    slug = `${base}-${n}`;
  }
  await Workspace.create({ ownerId: userId, name: parsed.name, slug, color: parsed.color });
  revalidatePath("/");
  redirect(`/w/${slug}`);
}

export async function renameWorkspace(slug: string, formData: FormData) {
  const userId = await requireUserId();
  const parsed = NameSchema.parse({ name: formData.get("name") });
  await connectDB();
  await Workspace.updateOne({ ownerId: userId, slug }, { $set: { name: parsed.name } });
  revalidatePath(`/w/${slug}`);
}

export async function deleteWorkspace(slug: string) {
  const userId = await requireUserId();
  await connectDB();
  const ws = await Workspace.findOne({ ownerId: userId, slug });
  if (!ws) return;
  await Link.deleteMany({ workspaceId: ws._id, ownerId: userId });
  await ws.deleteOne();
  revalidatePath("/");
  redirect("/");
}
