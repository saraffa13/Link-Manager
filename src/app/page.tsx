import NextLink from "next/link";
import { Header, Footer } from "@/components/Header";
import { connectDB } from "@/lib/db";
import { Workspace } from "@/models/Workspace";
import { Link as LinkModel } from "@/models/Link";
import { requireUserId } from "@/lib/session";
import { createWorkspace } from "@/lib/actions/workspaces";

export default async function HomePage() {
  const userId = await requireUserId();
  await connectDB();
  const workspaces = await Workspace.find({ ownerId: userId }).sort({ createdAt: -1 }).lean();
  const counts = await LinkModel.aggregate<{ _id: unknown; n: number }>([
    { $match: { ownerId: userId } },
    { $group: { _id: "$workspaceId", n: { $sum: 1 } } },
  ]);
  const countByWs = new Map(counts.map((c) => [String(c._id), c.n]));

  return (
    <>
      <Header />
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-12">
        <div className="flex items-end justify-between gap-6 flex-wrap mb-6">
          <div>
            <h1 className="text-4xl font-bold text-ink mb-1">Your workspaces</h1>
            <p className="text-muted">Manage and organize your distinct collections of links.</p>
          </div>
          <form action={createWorkspace} className="flex items-center gap-3">
            <input
              name="name"
              required
              placeholder="New workspace name…"
              className="rounded-full bg-cream-2 border border-line px-5 py-2.5 w-72 outline-none focus:border-terra focus:ring-2 focus:ring-terra/20 placeholder:text-muted"
            />
            <button className="rounded-full bg-terra text-white px-5 py-2.5 font-semibold hover:bg-terra-hover flex items-center gap-1.5">
              <span aria-hidden>+</span>
              Create
            </button>
          </form>
        </div>

        <div className="border-t border-line mb-8" />

        {workspaces.length === 0 ? (
          <p className="text-muted">No workspaces yet — create one above.</p>
        ) : (
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {workspaces.map((w) => {
              const n = countByWs.get(String(w._id)) ?? 0;
              return (
                <li key={String(w._id)}>
                  <NextLink
                    href={`/w/${w.slug}`}
                    className="block rounded-xl bg-cream-2/50 border border-line p-6 hover:bg-cream-2 hover:border-terra/30 transition shadow-soft"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: w.color || "#4a7c59" }}
                      />
                      <h3 className="font-serif font-bold text-xl text-ink">{w.name}</h3>
                    </div>
                    <div className="font-mono text-sm text-muted">
                      {n} link{n === 1 ? "" : "s"}
                    </div>
                  </NextLink>
                </li>
              );
            })}
          </ul>
        )}
      </main>
      <Footer />
    </>
  );
}
