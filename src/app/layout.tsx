import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { CanvasLayer } from '@/components/layout/CanvasLayer';
import { ThemeEngine } from '@/components/layout/ThemeEngine';
import { HUD } from '@/components/layout/HUD';
import { TestApiBootstrap } from '@/components/TestApiBootstrap';
import { WhisperPanel } from '@/components/modules/WhisperPanel';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'G.O.D. PROTOCOL',
  description: 'Geometric Operations Daemon',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-void text-text-main overflow-x-hidden`}>
        <ThemeEngine>
          <TestApiBootstrap />
          
          {/* 1. VISUALS (The Background Layer) */}
          <div className="fixed inset-0 z-0 pointer-events-auto">
            <CanvasLayer />
          </div>

          {/* 2. THE HUD (Cockpit Layer) */}
          {/* Sits above canvas, manages its own pointer events */}
          <HUD />

          {/* 2.5 Ephemeral P2P Chat */}
          <WhisperPanel />

          {/* 3. CONTENT (The Glass Layer) */}
          {/* Layout stays ghost-like; pages opt-in to pointer events where needed */}
          <div className="relative z-10 pointer-events-none h-full">
            {children}
          </div>

        </ThemeEngine>
      </body>
    </html>
  );
}
