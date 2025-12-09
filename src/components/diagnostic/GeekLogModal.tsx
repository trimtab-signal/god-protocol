'use client';

import { useDiagnosticStore } from '@/lib/store/diagnosticStore';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

/**
 * THE GEEK LOG - Full Diagnostic Readout
 * 
 * Console-style modal displaying all system vital signs:
 * - Performance Kernel (FPS, WebGL, draw calls)
 * - Network Gossip Protocol (Mesh, peers, latency)
 * - Geometry State (Node health, quorum, jitterbug)
 */
export function GeekLogModal() {
  const { 
    isModalOpen, 
    toggleModal, 
    fps, 
    glStatus, 
    meshStatus,
    peerCount, 
    avgLatencyMs, 
    packetsPerSecond, 
    lastJitterbug,
    activeDrawCalls,
    memoryUsageMB,
    nodeHealth,
    quorumStatus,
    lastJitterbugTimestamp,
  } = useDiagnosticStore();

  const DiagnosticRow = ({ 
    label, 
    value, 
    colorClass = 'text-cyan-400' 
  }: { 
    label: string; 
    value: string | number; 
    colorClass?: string;
  }) => (
    <div className="flex justify-between py-1.5 border-b border-gray-800/50">
      <span className="text-gray-500 font-mono text-xs">{label}</span>
      <span className={`font-mono text-xs font-bold ${colorClass}`}>{value}</span>
    </div>
  );

  const formatTimestamp = (timestamp: number) => {
    if (!timestamp || timestamp === 0) return 'N/A';
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  return (
    <AnimatePresence>
      {isModalOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 backdrop-blur-sm z-dialog pointer-events-auto"
            onClick={() => toggleModal(false)}
          />

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.9, y: 50, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 50, opacity: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="fixed inset-4 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 w-full sm:w-[600px] max-h-[90vh] overflow-y-auto bg-gray-950 border-2 border-cyan-500/50 shadow-[0_0_40px_rgba(6,182,212,0.3)] rounded-lg z-dialog pointer-events-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 bg-gray-950 border-b border-cyan-500/50 p-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-cyan-400 font-mono tracking-wider">
                SYSTEM DIAGNOSTIC READOUT
              </h2>
              <button
                onClick={() => toggleModal(false)}
                className="p-1 hover:bg-gray-800 rounded text-gray-400 hover:text-cyan-400 transition-colors"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 space-y-6">
              
              {/* SECTION 1: PERFORMANCE KERNEL */}
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 pb-1 border-b border-gray-800">
                  :: PERFORMANCE KERNEL
                </p>
                <div className="space-y-0">
                  <DiagnosticRow 
                    label="FPS (Frames/Sec)" 
                    value={`${fps.toFixed(1)}`} 
                    colorClass={fps >= 50 ? 'text-green-400' : fps >= 30 ? 'text-yellow-400' : 'text-red-400'} 
                  />
                  <DiagnosticRow 
                    label="GL Context Status" 
                    value={glStatus} 
                    colorClass={glStatus === 'Active' ? 'text-green-400' : glStatus === 'Lost' ? 'text-red-400' : 'text-yellow-400'} 
                  />
                  <DiagnosticRow 
                    label="Active Draw Calls" 
                    value={activeDrawCalls} 
                  />
                  <DiagnosticRow 
                    label="Memory Usage" 
                    value={`${memoryUsageMB.toFixed(1)} MB`} 
                    colorClass={memoryUsageMB > 500 ? 'text-yellow-400' : 'text-cyan-400'} 
                  />
                </div>
              </div>

              {/* SECTION 2: NETWORK GOSSIP PROTOCOL */}
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 pb-1 border-b border-gray-800">
                  :: NETWORK GOSSIP PROTOCOL
                </p>
                <div className="space-y-0">
                  <DiagnosticRow 
                    label="Mesh Status" 
                    value={meshStatus} 
                    colorClass={meshStatus === 'Online' ? 'text-green-400' : meshStatus === 'Degraded' ? 'text-yellow-400' : 'text-red-400'} 
                  />
                  <DiagnosticRow 
                    label="Active Peers (K₄)" 
                    value={peerCount} 
                    colorClass={peerCount === 3 ? 'text-cyan-400' : peerCount > 0 ? 'text-yellow-400' : 'text-red-400'} 
                  />
                  <DiagnosticRow 
                    label="Avg Latency" 
                    value={`${avgLatencyMs.toFixed(0)} ms`} 
                    colorClass={avgLatencyMs > 500 ? 'text-red-400' : avgLatencyMs > 200 ? 'text-yellow-400' : 'text-green-400'} 
                  />
                  <DiagnosticRow 
                    label="Packets / Sec" 
                    value={packetsPerSecond.toFixed(2)} 
                  />
                  <DiagnosticRow 
                    label="Last Jitterbug" 
                    value={lastJitterbug} 
                  />
                </div>
              </div>

              {/* SECTION 3: GEOMETRY STATE */}
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 pb-1 border-b border-gray-800">
                  :: GEOMETRY STATE
                </p>
                <div className="space-y-0">
                  <DiagnosticRow 
                    label="Vertex 0" 
                    value={nodeHealth.vertex0} 
                    colorClass={nodeHealth.vertex0 === 'Healthy' ? 'text-green-400' : nodeHealth.vertex0 === 'Degraded' ? 'text-yellow-400' : 'text-red-400'} 
                  />
                  <DiagnosticRow 
                    label="Vertex 1" 
                    value={nodeHealth.vertex1} 
                    colorClass={nodeHealth.vertex1 === 'Healthy' ? 'text-green-400' : nodeHealth.vertex1 === 'Degraded' ? 'text-yellow-400' : 'text-red-400'} 
                  />
                  <DiagnosticRow 
                    label="Vertex 2" 
                    value={nodeHealth.vertex2} 
                    colorClass={nodeHealth.vertex2 === 'Healthy' ? 'text-green-400' : nodeHealth.vertex2 === 'Degraded' ? 'text-yellow-400' : 'text-red-400'} 
                  />
                  <DiagnosticRow 
                    label="Vertex 3" 
                    value={nodeHealth.vertex3} 
                    colorClass={nodeHealth.vertex3 === 'Healthy' ? 'text-green-400' : nodeHealth.vertex3 === 'Degraded' ? 'text-yellow-400' : 'text-red-400'} 
                  />
                  <DiagnosticRow 
                    label="Quorum Status" 
                    value={quorumStatus} 
                    colorClass={quorumStatus === 'Active' ? 'text-green-400' : quorumStatus === 'Insufficient' ? 'text-yellow-400' : 'text-gray-500'} 
                  />
                  <DiagnosticRow 
                    label="Last Jitterbug Time" 
                    value={formatTimestamp(lastJitterbugTimestamp)} 
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 bg-gray-950 border-t border-cyan-500/50 p-4">
              <button
                onClick={() => toggleModal(false)}
                className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 rounded text-white font-bold text-sm transition-colors"
              >
                CLOSE READOUT
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}





