'use client';

import { useEffect, ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import { DndContext, DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { GeekLogModal } from '@/components/diagnostic/GeekLogModal';
import { DevMenu } from '@/components/interface/DevMenu';
import { TutorialGuide } from '@/components/interface/TutorialGuide';
import { TrimtabButton } from '@/components/interface/TrimtabButton';
import { HzDisplay } from '@/components/interface/HzDisplay';
import { PhenixStatus } from '@/components/phenix/PhenixStatus';
import { SOSButton } from '@/components/phenix/SOSButton';
import { NavOverlay } from '@/components/interface/NavOverlay';
import { useNetworkStatus } from '@/lib/hooks/useNetworkStatus';
import { useDiagnosticSync } from '@/lib/hooks/useDiagnosticSync';
import { useUIElementsStore } from '@/lib/store/uiElementsStore';
import { useSceneStore } from '@/lib/store/sceneStore';
import { useUserStore } from '@/lib/store/userStore';
import { CanvasKeyProvider } from '@/components/layout/CanvasKeyProvider';
import { ViewportInitializer } from '@/components/layout/ViewportInitializer';
import { ThemeEngine } from '@/components/layout/ThemeEngine';
import { IdleManager } from '@/components/layout/IdleManager';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

// Lazy load CanvasLayer (client-side only)
const CanvasLayer = dynamic(
  () => import('@/components/layout/CanvasLayer').then(mod => ({ default: mod.CanvasLayer })),
  { ssr: false }
);

/**
 * LAYOUT CLIENT - The Flow Orchestrator
 * 
 * THE RITUAL SEQUENCE:
 * A. Attunement (/) → GatewayOrb → charge 0-100%
 * B. Genesis → userId generated (silent)
 * C. Formation (/genesis/formation) → Peer gathering
 * D. Vow (/genesis/vow) → 3-of-4 multisig
 * E. Home (/home) → Tetrahedron navigation
 * 
 * FLOW ENFORCEMENT:
 * - No userId → Redirect to /
 * - Not onboarded → Block app pages
 */
export function LayoutClient({ children }: { children: ReactNode }) {
  useKeyboardShortcuts();
  const pathname = usePathname();
  const router = useRouter();
  const {
    isInside,
    enterMesh,
    isTransitioning,
    setOrbVisible,
    setViewMode,
    exitMesh,
    setOrbActivated,
    setOrbHovered,
    resetPressure,
  } = useSceneStore();
  const { userId, hasOnboarded, hasSelectedClass } = useUserStore();
  
  // Route classifications
  const isGateway = pathname === '/';
  const isGenesisFlow = pathname.startsWith('/genesis');
  const isAppPage = pathname.startsWith('/dashboard') || 
                    pathname.startsWith('/workbench') || 
                    pathname.startsWith('/modules') || 
                    pathname.startsWith('/settings') ||
                    pathname.startsWith('/phenix') ||
                    pathname.startsWith('/customize') ||
                    pathname.startsWith('/status') ||
                    pathname.startsWith('/docs') ||
                    pathname.startsWith('/governance') ||
                    pathname.startsWith('/world') ||
                    pathname === '/home';

  const { isOnline } = useNetworkStatus();
  const { getPosition, setPosition } = useUIElementsStore();
  const { reset: resetUser } = useUserStore();
  
  // Sync diagnostic data
  useDiagnosticSync();
  
  // ═══════════════════════════════════════════════════════════════════
  // FLOW ENFORCEMENT
  // ═══════════════════════════════════════════════════════════════════
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const isDebugMode = new URLSearchParams(window.location.search).has('debug');
    if (isDebugMode) return;
    
    // Rule 1: If on app page but not onboarded, redirect to gateway
    if (isAppPage && !hasOnboarded && !userId) {
      router.push('/');
      return;
    }
    
    // Rule 2: If on app page, ensure we're "inside" the mesh
    if (isAppPage && !isInside) {
      enterMesh();
      return;
    }
    
    // Rule 3: If onboarded and on gateway, redirect to home
    if (isGateway && hasOnboarded && userId) {
      router.push('/home');
      return;
    }
    
  }, [pathname, router, isInside, enterMesh, hasOnboarded, userId, isAppPage, isGateway]);

  // Orb visibility and scene reset rules:
  // - On gateway: show orb, reset view to orb, exit mesh, clear activation/hover/pressure.
  // - On genesis routes: hide orb and force starfield-only (no mesh/tetra/viewMode).
  // - On other routes: hide orb (handled by isGateway check).
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isGateway) {
      setOrbVisible(true);
      setViewMode(null);
      setOrbActivated(false);
      setOrbHovered(false);
      resetPressure();
      exitMesh();
    } else if (isGenesisFlow) {
      setOrbVisible(false);
      setViewMode(null);
      setOrbActivated(false);
      setOrbHovered(false);
      resetPressure();
      exitMesh();
    } else {
      setOrbVisible(false);
    }
  }, [isGateway, isGenesisFlow, setOrbVisible, setViewMode, setOrbActivated, setOrbHovered, resetPressure, exitMesh]);

  // Disable back navigation during onboarding (gateway + genesis)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!isGateway && !isGenesisFlow) return;
    const blockPop = (event: PopStateEvent) => {
      event.preventDefault();
      router.replace(window.location.pathname);
    };
    window.history.pushState(null, '', window.location.href);
    window.addEventListener('popstate', blockPop);
    return () => {
      window.removeEventListener('popstate', blockPop);
    };
  }, [isGateway, isGenesisFlow, router]);

  // Handler to reset onboarding and return to landing
  const handleResetToLanding = () => {
    resetUser();
    setOrbVisible(true);
    setViewMode(null);
    setOrbActivated(false);
    setOrbHovered(false);
    resetPressure();
    exitMesh();
    router.replace('/');
  };

  // Ensure mesh state and lobby view for app routes (except play mode /view/*)
  useEffect(() => {
    const isPlayMode = pathname.startsWith('/view/');
    if (!isGateway && !isGenesisFlow && !isPlayMode) {
      if (!isInside && hasOnboarded) {
        enterMesh();
      }
      // Force main lobby view (level 1) unless explicitly in play mode
      setViewMode(null);
      setFractalLevel(1);
    }
  }, [pathname, isGateway, isGenesisFlow, hasOnboarded, isInside, enterMesh, setViewMode, setFractalLevel]);
  
  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const handleUIDragEnd = (event: DragEndEvent) => {
    const { active, delta } = event;
    const id = active.id as 'fps-counter' | 'home-button';
    
    if (delta && (delta.x !== 0 || delta.y !== 0)) {
      const currentPos = getPosition(id);
      const newPosition = {
        x: currentPos.x + delta.x,
        y: currentPos.y + delta.y,
      };
      
      const padding = 8;
      const width = id === 'fps-counter' ? 80 : 40;
      const height = id === 'fps-counter' ? 40 : 40;
      
      const clampedX = Math.max(padding, Math.min(newPosition.x, window.innerWidth - width - padding));
      const clampedY = Math.max(padding, Math.min(newPosition.y, window.innerHeight - height - padding));
      
      setPosition(id, { x: clampedX, y: clampedY });
    }
  };

  // ═══════════════════════════════════════════════════════════════════
  // VISIBILITY RULES
  // ═══════════════════════════════════════════════════════════════════
  const showCanvas = true; // Always show
  const canvasPointer = isGenesisFlow ? 'pointer-events-none' : 'pointer-events-auto';
  
  // Corner controls: visible on app pages only
  const showCornerControls = isInside && !isGateway && !isGenesisFlow;
  
  return (
    <ErrorBoundary>
      <ThemeEngine>
        <IdleManager />
        <ViewportInitializer />
        
        <CanvasKeyProvider>
        <DndContext sensors={sensors} onDragEnd={handleUIDragEnd}>
          {/* 1. THE UNIVERSE (Always Present) - High z-index to ensure visibility */}
          <div className={`fixed inset-0 z-10 ${canvasPointer} ${showCanvas ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            {showCanvas && <CanvasLayer />}
          </div>

          {/* 2. GENESIS FLOW PAGES - Above canvas but transparent */}
          {(isGateway || isGenesisFlow) && (
            <div className="fixed inset-0 z-[9990] pointer-events-auto">
              <div
                style={{ position: 'fixed', top: 12, left: 12, zIndex: 2147483647, pointerEvents: 'auto' }}
              >
                <button
                  onClick={handleResetToLanding}
                  className="px-4 py-2 rounded-md bg-cyan-400 text-black font-mono text-xs tracking-widest border border-black shadow-lg hover:bg-cyan-300"
                >
                  RESET / LANDING
                </button>
              </div>
              <div className="pointer-events-auto">
                {children}
              </div>
            </div>
          )}

          {/* 3. PERSISTENT CONTROLS - Always on top (z-50) */}
          {showCornerControls && (
            <>
              <TrimtabButton target="/home" className="fixed top-3 left-3 z-[50]" />
              <PhenixStatus />
              <DevMenu />
              <SOSButton />
              <NavOverlay />
            </>
          )}

          {/* 4. APP CONTENT */}
          {/* World pages - transparent overlay */}
          {!isGateway && !isGenesisFlow && isInside && pathname.startsWith('/world/') && (
            <div className="fixed inset-0 z-20 pointer-events-none">
              <div className="pointer-events-auto">
                {children}
              </div>
            </div>
          )}
          
          {/* Other app pages - solid background */}
          {!isGateway && !isGenesisFlow && isInside && pathname !== '/home' && !pathname.startsWith('/world/') && (
            <div className="fixed inset-0 z-30 overflow-auto bg-void">
              {children}
            </div>
          )}
          
          {/* Home page - on top of canvas */}
          {!isGateway && !isGenesisFlow && isInside && pathname === '/home' && (
            <div className="relative z-20 pointer-events-none">
              <div className="pointer-events-auto">
                {children}
              </div>
            </div>
          )}

          {/* 5. HZ DISPLAY */}
          {isInside && <HzDisplay />}

          {/* 6. TUTORIAL GUIDE */}
          {isInside && hasSelectedClass && <TutorialGuide />}

          {/* 7. GEEK LOG */}
          <GeekLogModal />

          {/* 8. OFFLINE BANNER */}
          {!isOnline && (
            <div className="fixed top-0 left-0 right-0 z-notification p-3 bg-red-600 text-center">
              <p className="text-sm font-bold text-white">
                ⚠️ You're offline. Some features may not work.
              </p>
            </div>
          )}
        </DndContext>
      </CanvasKeyProvider>
      </ThemeEngine>
    </ErrorBoundary>
  );
}
