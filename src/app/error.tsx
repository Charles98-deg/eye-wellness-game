"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function Error({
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
    <main className="loading" role="alert">
      <span className="brand-mark">✳</span>
      <h1>We lost our place for a moment.</h1>
      <p>Your world is safe on this device. Try again when you are ready.</p>
      <button className="primary-button" onClick={() => reset()}>
        Try again
      </button>
    </main>
  );
}
