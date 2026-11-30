"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { MessageCircle } from "lucide-react";

const ChatWidget = dynamic(
  () => import("@/components/chat/chat-widget").then((module) => module.ChatWidget),
  { ssr: false }
);

/** Load the chat runtime only after a visitor asks to use it. */
export function ChatLoader() {
  const [loaded, setLoaded] = React.useState(false);

  if (loaded) return <ChatWidget initiallyOpen />;

  return (
    <button
      type="button"
      onClick={() => setLoaded(true)}
      aria-label="Ask about Purnima"
      className="fixed bottom-5 right-5 z-50 inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-4 text-background shadow-lg shadow-black/10 transition-colors hover:bg-accent hover:text-accent-foreground"
    >
      <MessageCircle className="size-5" />
      <span className="text-sm font-medium">Ask about me</span>
    </button>
  );
}
