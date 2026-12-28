"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { runWithViewTransition } from "@/lib/viewTransition";

/**
 * NotesBackHandler
 * When the user presses the browser Back button while on /engineering-notes,
 * immediately redirect them to the home page ("/").
 */
export default function NotesBackHandler() {
  const router = useRouter();

  useEffect(() => {
    const onPopState = () => {
      // Replace current history entry with home to avoid leaving a stale history chain
      runWithViewTransition(() => router.replace("/"), ["nav-back"]);
    };

    window.addEventListener("popstate", onPopState);

    return () => {
      window.removeEventListener("popstate", onPopState);
    };
  }, [router]);

  return null;
}
