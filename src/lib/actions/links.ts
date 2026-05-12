"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { Workspace } from "@/models/Workspace";
import { Link } from "@/models/Link";
import { requireUserId } from "@/lib/session";

export async function createLink(slug: string) {
  const userId = await requireUserId();
  await connectDB();
  const ws = await Workspace.findOne({ ownerId: userId, slug });
  if (!ws) throw new Error("Workspace not found");
  const created = await Link.create({
    workspaceId: ws._id,
    ownerId: userId,
    title: "Untitled",
    url: "",
    credentials: [],
  });
  revalidatePath(`/w/${slug}`);
  redirect(`/w/${slug}?new=${created._id.toString()}`);
}

const FieldSchema = z.object({
  field: z.enum(["title", "url", "notes"]),
  value: z.string().max(2000),
});

export async function updateLinkField(
  slug: string,
  id: string,
  field: "title" | "url" | "notes",
  value: string,
) {
  const userId = await requireUserId();
  const parsed = FieldSchema.parse({ field, value });
  await connectDB();
  await Link.updateOne(
    { _id: id, ownerId: userId },
    { $set: { [parsed.field]: parsed.value } },
  );
  revalidatePath(`/w/${slug}`);
}

export async function addCredential(slug: string, id: string) {
  const userId = await requireUserId();
  await connectDB();
  await Link.updateOne(
    { _id: id, ownerId: userId },
    { $push: { credentials: { username: "", password: "" } } },
  );
  revalidatePath(`/w/${slug}`);
}

const CredFieldSchema = z.object({
  field: z.enum(["label", "username", "password"]),
  value: z.string().max(500),
});

export async function updateCredential(
  slug: string,
  id: string,
  credId: string,
  field: "label" | "username" | "password",
  value: string,
) {
  const userId = await requireUserId();
  const parsed = CredFieldSchema.parse({ field, value });
  await connectDB();
  await Link.updateOne(
    { _id: id, ownerId: userId, "credentials._id": credId },
    { $set: { [`credentials.$.${parsed.field}`]: parsed.value } },
  );
  revalidatePath(`/w/${slug}`);
}

export async function removeCredential(slug: string, id: string, credId: string) {
  const userId = await requireUserId();
  await connectDB();
  await Link.updateOne(
    { _id: id, ownerId: userId },
    { $pull: { credentials: { _id: credId } } },
  );
  revalidatePath(`/w/${slug}`);
}

export async function deleteLink(slug: string, id: string) {
  const userId = await requireUserId();
  await connectDB();
  await Link.deleteOne({ _id: id, ownerId: userId });
  revalidatePath(`/w/${slug}`);
}
