"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useHaptics } from "@/lib/hooks/useHaptics";
import { useSceneStore } from "@/lib/store/sceneStore";
import { useAppStore } from "@/lib/store/appStore";
import { useUserStore } from "@/lib/store/userStore";
import { useWorldStore } from "@/lib/store/worldStore";

type Tab = "NAV" | "STATE" | "SYSTEM";

export function DevMenu() {
  // Dev-only visibility
  if (process.env.NODE_ENV !== "development") return null;

  const router = useRouter();
  const pathname = usePathname();
  const { trigger } = useHaptics();

  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("NAV");
  const [unlockAll, setUnlockAll] = useState(false);

  const {
    setFractalLevel,
    enterMesh,
    setViewMode,
    isOrbActivated,
    setOrbActivated,
    setControlMode,
  } = useSceneStore();
  const { tutorialEnabled, toggleTutorial } = useAppStore();
  const { userId, userName, userClass, hasOnboarded, setUserClass, completeOnboarding, reset: resetUser } =
    useUserStore();
  const { worlds, updateNode } = useWorldStore();

  // Keyboard: Ctrl + `
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === "`") setIsOpen((v) => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const navButtons = useMemo(
    () => [
      { label: "HOME / ORB", path: "/" },
      { label: "ATTUNEMENT", path: "/genesis/attunement" },
      { label: "FORMATION (QR)", path: "/genesis/formation" },
      { label: "VOW", path: "/genesis/vow" },
      { label: "VOID (LOBBY)", path: "/genesis/void" },
      { label: "DASHBOARD", path: "/dashboard" },
      { label: "PROFILE (ME)", path: "/profile/me" },
    ],
    []
  );

  const handleHome = () => {
    setViewMode(null);
    setFractalLevel(1);
    enterMesh();
    router.push("/");
  };

  const handleDashboard = () => {
    setViewMode(null);
    setFractalLevel(1);
    enterMesh();
    router.push("/dashboard");
  };

  const handleLevel = (lvl: 1 | 2 | 3) => {
    setViewMode(null);
    setFractalLevel(lvl);
    enterMesh();
  };

  const handleSetName = () => {
    const name = prompt("Enter new name", userName || "");
    if (name) {
      const setName = useUserStore.getState().setUserName;
      if (setName) setName(name);
    }
  };

  const handleReset = () => {
    if (confirm("Nuke all local storage and reload?")) {
      localStorage.clear();
      sessionStorage.clear();
      window.location.href = "/";
    }
  };

  const handleUnlockAll = () => {
    Object.values(worlds).forEach((w) => {
      w.nodes.forEach((n, idx) => {
        updateNode(w.id, idx, { isUnlocked: true, type: n.type === "LOCKED" ? "MODULE" : n.type });
      });
    });
    setUnlockAll(true);
    alert("All orbs unlocked locally.");
  };

  return (
    <div className="flex flex-col items-end gap-2 pointer-events-auto">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            className="fixed bottom-4 right-4 w-80 bg-black/95 border border-red-900/50 text-red-100 font-mono text-[10px] rounded-lg shadow-2xl z-[9999] overflow-hidden"
          >
            <div className="flex justify-between items-center p-2 bg-red-900/20 border-b border-red-900/30">
              <span className="font-bold tracking-widest">GOD_MODE_V1</span>
              <button onClick={() => setIsOpen(false)} className="hover:text-white">
                ✕
              </button>
            </div>

            <div className="flex border-b border-red-900/30">
              {["NAV", "STATE", "SYSTEM"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as Tab)}
                  className={`flex-1 py-2 text-center hover:bg-red-900/10 ${
                    activeTab === tab ? "bg-red-900/30 text-white" : "text-red-500"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="p-4 max-h-96 overflow-y-auto space-y-4">
              {activeTab === "NAV" && (
                <div className="flex flex-col gap-3">
                  <div className="grid grid-cols-2 gap-2">
                    {navButtons.map((n) => (
                      <NavButton key={n.path} label={n.label} path={n.path} current={pathname} />
                    ))}
                  </div>
                  <div className="space-y-2">
                    <Section title="LEVEL JUMPS">
                      <div className="grid grid-cols-3 gap-2">
                        {[1, 2, 3].map((lvl) => (
                          <ActionBtn key={lvl} label={`Level ${lvl}`} onClick={() => handleLevel(lvl as 1 | 2 | 3)} />
                        ))}
                      </div>
                    </Section>
                    <Section title="SHORTCUTS">
                      <div className="grid grid-cols-2 gap-2">
                        <ActionBtn label="Lobby" onClick={handleHome} />
                        <ActionBtn label="Dashboard" onClick={handleDashboard} />
                        <ActionBtn label="Welcome" onClick={() => router.push("/welcome")} />
                        <ActionBtn label="Help / Docs" onClick={() => router.push("/help")} />
                        <ActionBtn label="Settings" onClick={() => router.push("/settings")} />
                        <ActionBtn label="Profile" onClick={() => router.push("/profile/me")} />
                      </div>
                    </Section>
                  </div>
                </div>
              )}

              {activeTab === "STATE" && (
                <div className="space-y-4">
                  <Section title="USER">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="col-span-2 break-all bg-black p-1 rounded border border-red-900/30">
                        ID: {userId || "NULL"} · {userName || "Anon"} · {userClass || "CLASS?"}
                      </div>
                      <Toggle
                        label="Onboarded"
                        value={hasOnboarded}
                        onToggle={() => (hasOnboarded ? resetUser() : completeOnboarding())}
                      />
                      <ActionBtn label="Set Name" onClick={handleSetName} />
                      <ActionBtn label="Class: OPERATOR" onClick={() => setUserClass("OPERATOR")} />
                      <ActionBtn label="Class: ARTIFICER" onClick={() => setUserClass("ARTIFICER")} />
                      <ActionBtn label="Class: ARCHITECT" onClick={() => setUserClass("ARCHITECT")} />
                    </div>
                  </Section>

                  <Section title="SCENE">
                    <Toggle
                      label="Orb Activated"
                      value={isOrbActivated}
                      onToggle={() => setOrbActivated(!isOrbActivated)}
                    />
                    <div className="flex gap-2 mt-2">
                      <ActionBtn label="Guided" onClick={() => setControlMode("SCENE")} />
                      <ActionBtn label="Manual" onClick={() => setControlMode("INTERFACE")} />
                    </div>
                  </Section>

                  <Section title="WORLD">
                    <Toggle
                      label="Tutorial Enabled"
                      value={tutorialEnabled}
                      onToggle={() => toggleTutorial(!tutorialEnabled)}
                    />
                    <Toggle label="Unlock All Orbs" value={unlockAll} onToggle={handleUnlockAll} />
                  </Section>
                </div>
              )}

              {activeTab === "SYSTEM" && (
                <div className="space-y-4">
                  <button
                    onClick={handleReset}
                    className="w-full py-3 bg-red-900/50 hover:bg-red-600 text-white font-bold rounded border border-red-500/50"
                  >
                    ☢️ NUCLEAR RESET
                  </button>
                  <p className="text-center text-red-500/50">Clears LocalStorage & Reloads</p>
                  <div className="h-px bg-red-900/30 my-2" />
                  <ActionBtn label="Test Haptic (Heavy)" onClick={() => trigger("heavy")} />
                  <ActionBtn label="Test Haptic (Success)" onClick={() => trigger("success")} />
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trigger button (keep location/icon) */}
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-surface/80 border border-border-base text-text-main text-xl hover:bg-surface-dim hover:border-primary/60 flex items-center justify-center shadow-lg"
        title="Dev Menu (Ctrl + `)"
      >
        ⚙️
      </button>
    </div>
  );
}

function NavButton({ label, path, current }: { label: string; path: string; current: string }) {
  const router = useRouter();
  const isActive = current === path;
  return (
    <button
      onClick={() => router.push(path)}
      className={`p-2 rounded text-[10px] border transition-all ${
        isActive
          ? "bg-red-500 text-black border-red-500 font-bold"
          : "bg-transparent text-red-400 border-red-900/50 hover:border-red-500"
      }`}
    >
      {label}
    </button>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-red-500 font-bold border-b border-red-900/30 pb-1">{title}</h3>
      {children}
    </div>
  );
}

function Toggle({ label, value, onToggle }: { label: string; value: boolean; onToggle: () => void }) {
  return (
    <div className="flex justify-between items-center bg-red-900/10 p-2 rounded">
      <span>{label}</span>
      <button
        onClick={onToggle}
        className={`w-8 h-4 rounded-full relative transition-colors ${value ? "bg-red-500" : "bg-gray-800"}`}
      >
        <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${value ? "left-4" : "left-1"}`} />
      </button>
    </div>
  );
}

function ActionBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full py-1 bg-red-900/20 hover:bg-red-900/40 border border-red-900/50 rounded"
    >
      {label}
    </button>
  );
}
