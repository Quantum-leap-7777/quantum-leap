"use client";

import { createContext, useContext } from "react";
import type { Locale } from "./locales";
import type { Messages } from "./messages/en";

const MessagesContext = createContext<{ locale: Locale; messages: Messages } | null>(
  null,
);

export function MessagesProvider({
  locale,
  messages,
  children,
}: {
  locale: Locale;
  messages: Messages;
  children: React.ReactNode;
}) {
  return (
    <MessagesContext.Provider value={{ locale, messages }}>
      {children}
    </MessagesContext.Provider>
  );
}

export function useMessages(): { locale: Locale; messages: Messages } {
  const value = useContext(MessagesContext);
  if (!value) {
    throw new Error("useMessages must be used inside MessagesProvider");
  }
  return value;
}
