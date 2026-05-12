import NextLink from "next/link";
import { notFound } from "next/navigation";
import { Header, Footer } from "@/components/Header";
import { connectDB } from "@/lib/db";
import { Workspace } from "@/models/Workspace";
import { Link as LinkModel } from "@/models/Link";
import { requireUserId } from "@/lib/session";
import { createLink } from "@/lib/actions/links";
import { LinkRow, type LinkData } from "@/components/LinkRow";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string; new?: string }>;
};

export default async function WorkspacePage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { q, new: newId } = await searchParams;
  const userId = await requireUserId();
  await connectDB();
  const ws = await Workspace.findOne({ ownerId: userId, slug }).lean();
  if (!ws) notFound();

  const filter: Record<string, unknown> = {
    workspaceId: ws._id,
    ownerId: userId,
  };
  if (q) filter.$text = { $search: q };

  const docs = await LinkModel.find(filter).sort({ createdAt: -1 }).limit(200).lean();
  const links: LinkData[] = docs.map((d) => ({
    _id: String(d._id),
    title: d.title ?? "",
    url: d.url ?? "",
    notes: d.notes ?? "",
    favicon: d.favicon ?? "",
    credentials: (d.credentials ?? []).map((c) => ({
      _id: String(c._id),
      label: c.label ?? "",
      username: c.username ?? "",
      password: c.password ?? "",
    })),
  }));

  return (
    <>
      <Header />
      <main className="flex-1 w-[82vw] mx-auto py-10">
        <div className="flex items-center justify-between gap-4 flex-wrap mb-6">
          <div className="flex items-center gap-3">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: ws.color || "#4a7c59" }}
            />
            <h1 className="font-serif font-bold text-3xl text-ink">{ws.name}</h1>
          </div>
          <div className="flex gap-2">
            <NextLink
              href={`/w/${slug}/settings`}
              className="rounded-full bg-cream-2 border border-line px-4 py-2 text-sm font-semibold text-ink hover:bg-cream-3 flex items-center gap-1.5"
            >
              <span aria-hidden>⚙</span>
              Settings
            </NextLink>
            <form action={createLink.bind(null, slug)}>
              <button className="rounded-full bg-terra text-white px-4 py-2 text-sm font-semibold hover:bg-terra-hover flex items-center gap-1.5">
                <span aria-hidden>+</span>
                Add link
              </button>
            </form>
          </div>
        </div>

        <form className="flex gap-2 mb-8" action={`/w/${slug}`}>
          <input
            name="q"
            defaultValue={q ?? ""}
            placeholder={`Search within ${ws.name}…`}
            className="flex-1 rounded-full bg-cream-2 border border-line px-5 py-2.5 outline-none focus:border-terra focus:ring-2 focus:ring-terra/20 placeholder:text-muted"
          />
          <button className="rounded-full bg-cream-2 border border-line px-5 py-2.5 text-sm font-semibold text-ink hover:bg-cream-3">
            Search
          </button>
        </form>

        {links.length === 0 ? (
          <p className="text-muted">No links yet — click “+ Add link”.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-5">
            {links.map((l) => (
              <LinkRow key={l._id} slug={slug} link={l} isNew={l._id === newId} />
            ))}
          </ul>
        )}
      </main>
      <Footer />
    </>
  );
}
