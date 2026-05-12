"use client";

import { useState, useEffect, useRef } from "react";
import {
  updateLinkField,
  addCredential,
  updateCredential,
  removeCredential,
  deleteLink,
} from "@/lib/actions/links";

export type Credential = {
  _id: string;
  label: string;
  username: string;
  password: string;
};

export type LinkData = {
  _id: string;
  title: string;
  url: string;
  notes: string;
  favicon: string;
  credentials: Credential[];
};

export function LinkRow({
  slug,
  link,
  isNew = false,
}: {
  slug: string;
  link: LinkData;
  isNew?: boolean;
}) {
  const [title, setTitle] = useState(link.title);
  const [url, setUrl] = useState(link.url);
  const [notes, setNotes] = useState(link.notes);
  const [highlighted, setHighlighted] = useState(isNew);
  const ref = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (!isNew) return;
    setHighlighted(true);
    const onDocPointerDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setHighlighted(false);
      }
    };
    document.addEventListener("pointerdown", onDocPointerDown);
    return () => document.removeEventListener("pointerdown", onDocPointerDown);
  }, [isNew]);

  const saveField = async (field: "title" | "url" | "notes", value: string, prev: string) => {
    if (value === prev) return;
    if (field === "url" && prev) {
      const ok = window.confirm(
        `Change this link's URL?\n\nFrom: ${prev}\nTo: ${value || "(empty)"}`,
      );
      if (!ok) {
        setUrl(prev);
        return;
      }
    }
    try {
      await updateLinkField(slug, link._id, field, value);
    } catch (err) {
      console.error("updateLinkField failed", err);
    }
  };

  return (
    <li
      ref={ref}
      className={`rounded-xl border p-6 shadow-soft transition ${
        highlighted
          ? "bg-terra/8 border-terra ring-4 ring-terra/15 animate-pulse-soft"
          : "bg-cream-2/50 border-line"
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-1">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {link.favicon ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={link.favicon} alt="" className="h-4 w-4 rounded-sm shrink-0" />
          ) : (
            <span className="h-2 w-2 rounded-full bg-terra/60 shrink-0" />
          )}
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => saveField("title", title, link.title)}
            placeholder="Untitled"
            className="flex-1 min-w-0 font-serif font-bold text-xl text-ink bg-transparent outline-none border-b border-transparent focus:border-line py-0.5"
          />
        </div>
        <form
          action={deleteLink.bind(null, slug, link._id)}
          onSubmit={(e) => {
            if (!window.confirm(`Delete "${link.title || "Untitled"}"? This cannot be undone.`)) {
              e.preventDefault();
            }
          }}
        >
          <button className="text-sm text-danger hover:text-danger-hover">Delete</button>
        </form>
      </div>

      <div className="flex items-center gap-2 mb-2">
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onBlur={() => saveField("url", url, link.url)}
          placeholder="https://…"
          className="flex-1 min-w-0 font-mono text-xs text-muted bg-transparent outline-none border-b border-transparent focus:border-line py-0.5 truncate"
        />
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noreferrer noopener"
            className="text-xs font-semibold rounded-full bg-terra text-white px-3 py-1 hover:bg-terra-hover shrink-0"
          >
            Open ↗
          </a>
        )}
      </div>

      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        onBlur={() => saveField("notes", notes, link.notes)}
        placeholder="Add a note…"
        rows={1}
        className="w-full text-sm italic text-ink-2 bg-transparent outline-none resize-none placeholder:text-muted mb-3"
      />

      <div className="space-y-2">
        {link.credentials.map((c) => (
          <CredentialRow key={c._id} slug={slug} linkId={link._id} cred={c} />
        ))}
        <form action={addCredential.bind(null, slug, link._id)}>
          <button
            type="submit"
            className="w-full rounded-xl border border-dashed border-line text-sm text-muted hover:text-terra hover:border-terra/40 py-2.5 flex items-center justify-center gap-1.5"
          >
            <span aria-hidden>+</span>
            Add credentials
          </button>
        </form>
      </div>
    </li>
  );
}

function CredentialRow({
  slug,
  linkId,
  cred,
}: {
  slug: string;
  linkId: string;
  cred: Credential;
}) {
  const [label, setLabel] = useState(cred.label);
  const [username, setUsername] = useState(cred.username);
  const [password, setPassword] = useState(cred.password);

  const save = async (field: "label" | "username" | "password", value: string, prev: string) => {
    if (value === prev) return;
    try {
      await updateCredential(slug, linkId, cred._id, field, value);
    } catch (err) {
      console.error("updateCredential failed", err);
    }
  };

  return (
    <div className="rounded-xl bg-cream-3/60 border border-line/60 p-2 flex items-center gap-2">
      <input
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        onBlur={() => save("label", label, cred.label)}
        placeholder="label"
        className="w-20 shrink-0 text-xs font-semibold uppercase tracking-wide text-muted bg-transparent outline-none px-1 placeholder:text-muted/60 placeholder:normal-case placeholder:tracking-normal placeholder:font-normal"
      />
      <span className="h-5 w-px bg-line shrink-0" aria-hidden />
      <CopyableInput
        value={username}
        onChange={setUsername}
        onBlur={() => save("username", username, cred.username)}
        placeholder="username / email"
      />
      <span className="h-5 w-px bg-line shrink-0" aria-hidden />
      <CopyableInput
        value={password}
        onChange={setPassword}
        onBlur={() => save("password", password, cred.password)}
        placeholder="password"
      />
      <form
        action={removeCredential.bind(null, slug, linkId, cred._id)}
        onSubmit={(e) => {
          const name = cred.label || cred.username || "this credential";
          if (!window.confirm(`Remove ${name}?`)) {
            e.preventDefault();
          }
        }}
      >
        <button
          type="submit"
          className="text-muted hover:text-danger px-1"
          title="Remove"
          aria-label="Remove credential"
        >
          ×
        </button>
      </form>
    </div>
  );
}

function CopyableInput({
  value,
  onChange,
  onBlur,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  onBlur: () => void;
  placeholder: string;
}) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1000);
    } catch {
      /* ignore */
    }
  };
  return (
    <div className="flex items-center gap-1 min-w-0 flex-1">
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        className="flex-1 min-w-0 font-mono text-sm text-ink bg-transparent outline-none px-1 py-0.5 placeholder:text-muted"
      />
      <button
        type="button"
        onClick={copy}
        disabled={!value}
        className="text-muted hover:text-terra disabled:opacity-30 px-2 py-1 text-lg leading-none"
        title="Copy"
        aria-label="Copy"
      >
        {copied ? "✓" : "⧉"}
      </button>
    </div>
  );
}
