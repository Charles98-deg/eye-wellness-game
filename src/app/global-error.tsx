"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <main style={{ minHeight: "100vh", display: "grid", placeContent: "center", gap: "1rem", padding: "2rem", textAlign: "center", background: "#111b18", color: "#f4f0e6" }}>
          <span style={{ fontSize: "2rem" }}>✳</span>
          <h1 style={{ fontFamily: "Georgia, serif", fontWeight: 500 }}>A small pause.</h1>
          <p>Something unexpected happened. Your world is safe on this device.</p>
          <button onClick={() => reset()} style={{ justifySelf: "center", padding: "0.8rem 1.2rem", borderRadius: "999px", border: 0, cursor: "pointer" }}>Try again</button>
        </main>
      </body>
    </html>
  );
}
