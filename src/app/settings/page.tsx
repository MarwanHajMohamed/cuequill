"use client";
import { withAuth } from "@/lib/withAuth";
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import BrokersTab from "./BrokersTab";
import Account from "./Account";
import NotificationsTab from "./NotificationsTab";
import PlanTab from "./PlanTab";
import AppearanceTab from "./AppearanceTab";
import PageTour from "@/components/PageTour";
import { useSidebarSlot } from "@/app/navbar/SidebarSlot";

function Page() {
  const [selectedSetting, setSelectedSetting] = useState<string>("Account");
  // On desktop the settings tabs live inside the main nav sidebar (this slot,
  // provided by the Navbar on the settings route); on mobile, where there's no
  // sidebar, they stay as the horizontal scroller at the top of the page.
  const { slot } = useSidebarSlot();

  // Land on the Plan tab when returning from a billing flow - a new
  // subscription Checkout (?checkout=success), the cycle-switch Checkout
  // (?switch=…), or the Stripe billing portal (?billing=1) - so PlanTab
  // mounts, reconciles, and shows the updated subscription state.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (
      params.has("switch") ||
      params.has("billing") ||
      params.has("checkout")
    ) {
      setSelectedSetting("Plan");
      return;
    }
    // Deep-link to any tab via ?tab= (e.g. /settings?tab=notifications).
    const wanted = params.get("tab")?.trim().toLowerCase();
    if (wanted) {
      const titles = [
        "Account",
        "Appearance",
        "Plan",
        "Brokers",
        "Notifications",
      ];
      const match = titles.find(
        (t) => t.toLowerCase() === wanted || t.toLowerCase().startsWith(wanted),
      );
      if (match) setSelectedSetting(match);
    }
  }, []);

  const settingsTabs = [
    { title: "Account", icon: "fa-solid fa-user", content: <Account /> },
    {
      title: "Appearance",
      icon: "fa-solid fa-palette",
      content: <AppearanceTab />,
    },
    { title: "Plan", icon: "fa-solid fa-crown", content: <PlanTab /> },
    {
      title: "Brokers",
      icon: "fa-solid fa-building-columns",
      content: <BrokersTab />,
    },
    {
      title: "Notifications",
      icon: "fa-solid fa-bell",
      content: <NotificationsTab />,
    },
  ];

  const renderTab = (tab: (typeof settingsTabs)[number]) => {
    const active = selectedSetting === tab.title;
    return (
      <button
        key={tab.title}
        data-tour={tab.title === "Plan" ? "settings-plan" : undefined}
        onClick={() => setSelectedSetting(tab.title)}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-[10px] whitespace-nowrap text-left transition cursor-pointer text-[13px] font-medium ${
          active
            ? "bg-teal-500/10 text-white border border-teal-500/25"
            : "border border-transparent text-white/65 hover:bg-white/[0.04] hover:text-white"
        }`}
      >
        <i
          className={`${tab.icon} text-[12px] ${active ? "text-teal-300" : "text-white/45"}`}
        />
        <span>{tab.title}</span>
      </button>
    );
  };

  return (
    <div className="w-full flex justify-center min-h-screen pb-24">
      <PageTour pageId="settings" />

      {/* Desktop: the settings tabs live in the main nav sidebar slot. */}
      {slot &&
        createPortal(
          <div className="flex flex-col gap-1">
            <div className="px-1 pb-1 text-[13px] font-medium text-white">
              Settings
            </div>
            {settingsTabs.map(renderTab)}
          </div>,
          slot,
        )}
      {/* Aurora */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(50% 50% at 50% 0%, rgba(20,184,166,0.14) 0%, rgba(20,184,166,0) 75%), radial-gradient(40% 45% at 80% 5%, rgba(99,102,241,0.10) 0%, rgba(99,102,241,0) 75%)",
        }}
      />

      <div className="w-full max-w-[1500px] px-5 md:px-8 pt-24 md:pt-12 flex flex-col">
        <header className="pb-6 border-b border-white/10">
          <h1 className="text-2xl md:text-[28px] font-semibold tracking-tight">
            Settings
          </h1>
        </header>

        <div className="mt-6 flex flex-col gap-6">
          {/* Mobile-only tab scroller - desktop uses the main sidebar slot. */}
          <nav className="md:hidden flex gap-1 overflow-x-auto">
            {settingsTabs.map(renderTab)}
          </nav>

          {/* Content - sits on the page (no card). On mobile a top border
              divides it from the tab scroller. */}
          <div className="flex-1 min-w-0 min-h-[520px] border-t md:border-t-0 border-white/10 md:pt-0 pt-6">
            {settingsTabs.map((tab) =>
              selectedSetting === tab.title ? (
                <div key={tab.title}>{tab.content}</div>
              ) : null,
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default withAuth(Page);
