import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const CredentialSchema = new Schema(
  {
    label: { type: String, default: "" },
    username: { type: String, default: "" },
    password: { type: String, default: "" },
  },
  { _id: true, timestamps: false },
);

const LinkSchema = new Schema(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
    ownerId: { type: String, required: true, index: true },
    url: { type: String, default: "", trim: true },
    title: { type: String, default: "Untitled" },
    favicon: { type: String, default: "" },
    tags: { type: [String], default: [] },
    notes: { type: String, default: "" },
    credentials: { type: [CredentialSchema], default: [] },
  },
  { timestamps: true },
);

LinkSchema.index({ workspaceId: 1, createdAt: -1 });
LinkSchema.index({ title: "text", tags: "text", notes: "text" });

export type LinkDoc = InferSchemaType<typeof LinkSchema> & { _id: mongoose.Types.ObjectId };

export const Link: Model<LinkDoc> =
  (mongoose.models.Link as Model<LinkDoc>) ||
  mongoose.model<LinkDoc>("Link", LinkSchema);
