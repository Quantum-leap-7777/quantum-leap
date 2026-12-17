"use client";

import { createContext, useContext } from "react";
import type { Locale } from "./locales";
import type { ChromeMessages } from "./slices";

const MessagesContext = createContext<{ locale: Locale; messages: ChromeMessages } | null>(
  null,
);

export function MessagesProvider({
  locale,
  messages,
  children,
}: {
  locale: Locale;
  messages: ChromeMessages;
  children: React.ReactNode;
}) {
  return (
    <MessagesContext.Provider value={{ locale, messages }}>
      {children}
    </MessagesContext.Provider>
  );
}

export function useMessages(): { locale: Locale; messages: ChromeMessages } {
  const value = useContext(MessagesContext);
  if (!value) {
    throw new Error("useMessages must be used inside MessagesProvider");
  }
  return value;
}
