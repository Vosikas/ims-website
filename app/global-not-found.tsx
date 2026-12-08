import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 | IMS",
};

const linkClassName =
  "inline-flex h-11 items-center rounded-lg bg-gold px-5 font-semibold text-navy transition-colors hover:bg-gold-soft";

// Outside both languages, so it says it in both, in the system's own fonts.
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center gap-3 bg-navy-deep px-6 text-center font-[system-ui] text-white">
        <p className="font-[Georgia,serif] text-6xl text-gold">404</p>
        <h1 lang="el" className="text-2xl font-semibold">
          Η σελίδα δεν βρέθηκε
        </h1>
        <p className="text-xl text-white/80">Page not found</p>
        <p className="mt-6 flex gap-3">
          <Link href="/el" lang="el" className={linkClassName}>
            Αρχική
          </Link>
          <Link href="/en" className={linkClassName}>
            Home
          </Link>
        </p>
      </body>
    </html>
  );
}
