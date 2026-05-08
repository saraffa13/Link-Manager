import NextLink from "next/link";
import { notFound } from "next/navigation";
import { Header, Footer } from "@/components/Header";
import { connectDB } from "@/lib/db";
import { Workspace } from "@/models/Workspace";
import { requireUserId } from "@/lib/session";
import { renameWorkspace, deleteWorkspace } from "@/lib/actions/workspaces";

export default async function WorkspaceSettings({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const userId = await requireUserId();
  await connectDB();
  const ws = await Workspace.findOne({ ownerId: userId, slug }).lean();
  if (!ws) notFound();

  return (
    <>
      <Header />
      <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-12">
        <NextLink href={`/w/${slug}`} className="inline-flex items-center gap-1.5 text-sm text-terra hover:text-terra-hover mb-3">
          <span aria-hidden>←</span> Back to workspace
        </NextLink>

        <h1 className="font-serif font-bold text-4xl text-ink mb-1">Workspace settings</h1>
        <p className="text-muted mb-10">
          Manage the details and lifecycle of &ldquo;{ws.name}&rdquo;.
        </p>

        <section className="rounded-2xl border border-line bg-cream/60 p-7 mb-8 shadow-soft">
          <h2 className="font-serif font-bold text-xl text-ink mb-1">Rename workspace</h2>
          <p className="text-sm text-muted mb-5">
            Update the name to better reflect the purpose of this collection.
          </p>
          <form action={renameWorkspace.bind(null, slug)} className="space-y-2">
            <label className="block text-xs font-semibold tracking-wide text-muted uppercase">
              Workspace name
            </label>
            <div className="flex gap-3">
              <input
                name="name"
                defaultValue={ws.name}
                required
                className="flex-1 rounded-xl bg-cream-2 border border-line px-4 py-2.5 outline-none focus:border-terra focus:ring-2 focus:ring-terra/20"
              />
              <button className="rounded-full bg-terra text-white px-5 py-2.5 font-semibold hover:bg-terra-hover">
                Save Changes
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-danger-line bg-danger-bg/60 p-7">
          <h2 className="font-serif font-bold text-xl text-danger mb-1 flex items-center gap-2">
            <span aria-hidden>⚠</span> Delete workspace
          </h2>
          <p className="text-sm text-ink-2 mb-5">
            Permanently remove this workspace and all contained links. This action is not reversible.
            Please proceed with caution.
          </p>
          <div className="flex justify-end">
            <form action={deleteWorkspace.bind(null, slug)}>
              <button className="rounded-full bg-danger text-white px-5 py-2.5 font-semibold hover:bg-danger-hover">
                Delete permanently
              </button>
            </form>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
