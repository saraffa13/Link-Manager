import NextLink from "next/link";

export function Header() {
  return (
    <header className="border-b border-line bg-cream/80 backdrop-blur sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-6">
        <NextLink href="/" className="flex items-center gap-2 text-terra">
          <LinkIcon />
          <span className="font-serif font-bold text-xl">Link</span>
        </NextLink>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line mt-auto">
      <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between text-sm text-muted">
        <span>© {new Date().getFullYear()} Link Manager. Precision data organization.</span>
        <nav className="flex gap-6">
          <span>Privacy</span>
          <span>Terms</span>
          <span>API</span>
          <span>Security</span>
        </nav>
      </div>
    </footer>
  );
}

function LinkIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.72-1.71" />
    </svg>
  );
}
