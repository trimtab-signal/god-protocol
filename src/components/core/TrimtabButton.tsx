'use client';

import { useRouter } from 'next/navigation';
import { useHaptics } from '@/lib/hooks/useHaptics';
import { useSceneStore } from '@/lib/store/sceneStore';
import { Zap } from 'lucide-react';

export function TrimtabButton() {
  const router = useRouter();
  const { trigger } = useHaptics();
  const { setFractalLevel, enterMesh, setViewMode } = useSceneStore();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    trigger('light');
    setViewMode(null);
    enterMesh();
    setFractalLevel(1);
    router.push('/');
  };

  return (
    <button
      onClick={handleClick}
      className="
        group relative flex items-center justify-center
        w-10 h-10 md:w-11 md:h-11
        bg-surface backdrop-blur-md
        border border-border-base rounded-full
        shadow-lg transition-all duration-300
        hover:border-primary hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:scale-105
        active:scale-95
        pointer-events-auto cursor-pointer z-50
      "
      aria-label="Navigate"
    >
      <Zap className="w-5 h-5 text-primary transition-transform duration-300 group-hover:rotate-6" />
    </button>
  );
}

