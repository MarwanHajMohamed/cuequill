"use client";

import React, { createContext, useContext, useState } from "react";

// Bridges a route's page and the desktop nav sidebar. On certain routes (the
// trades list, settings) the Navbar collapses to a lone Dashboard link and
// renders a container (the "slot") beneath it; the page portals its own
// secondary navigation/controls into that slot, so they live inside the main
// sidebar instead of a separate panel - while the page keeps owning its state.
// `setSlot` comes straight from useState, so it's referentially stable and safe
// to pass as a ref callback (React invokes it once on mount and once with null
// on unmount, not on every render).
type SidebarSlotValue = {
  slot: HTMLElement | null;
  setSlot: (el: HTMLElement | null) => void;
};

const SidebarSlotContext = createContext<SidebarSlotValue>({
  slot: null,
  setSlot: () => {},
});

export function SidebarSlotProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  return (
    <SidebarSlotContext.Provider value={{ slot, setSlot }}>
      {children}
    </SidebarSlotContext.Provider>
  );
}

export const useSidebarSlot = () => useContext(SidebarSlotContext);
