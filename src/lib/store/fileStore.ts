import { create } from 'zustand';
import { totem } from '@/lib/sync/p2p-sync';
import { useUserStore } from './userStore';
import type { FilePacket } from '@/lib/sync/schema';

// 64KB chunks to prevent choking the mesh
const CHUNK_SIZE = 64 * 1024; 

interface IncomingFile {
  id: string;
  name: string;
  size: number;
  type: string;
  receivedChunks: number;
  totalChunks: number;
  chunks: Map<number, Uint8Array>;
  isComplete: boolean;
}

interface FileState {
  activeTransfers: IncomingFile[];
  sendFile: (file: File) => Promise<void>;
  downloadFile: (fileId: string) => void;
  dismissTransfer: (fileId: string) => void;
}

export const useFileStore = create<FileState>((set, get) => {
  // Only initialize observer in browser context
  if (typeof window !== 'undefined') {
    const transferArray = totem.getFileTransfer();

    // LISTEN FOR INCOMING CHUNKS
    const observer = () => {
      const packets = transferArray.toArray();
      const localClientId = String(totem.doc.clientID);
      const { userId } = useUserStore.getState();

      packets.forEach(packet => {
        // Ignore own uploads
        if (packet.senderId === localClientId || packet.senderId === userId) return;

        set(state => {
          const existing = state.activeTransfers.find(t => t.id === packet.id) || {
            id: packet.id,
            name: packet.name,
            size: packet.size,
            type: packet.type,
            receivedChunks: 0,
            totalChunks: packet.totalChunks,
            chunks: new Map(),
            isComplete: false
          };

          if (!existing.chunks.has(packet.chunkIndex)) {
            existing.chunks.set(packet.chunkIndex, packet.data);
            existing.receivedChunks++;
          }

          if (existing.receivedChunks === existing.totalChunks) {
            existing.isComplete = true;
          }

          // Return new state array (replace the modified item)
          return {
            activeTransfers: [
              ...state.activeTransfers.filter(t => t.id !== packet.id),
              existing
            ]
          };
        });
      });
    };

    transferArray.observe(observer);
  }

  return {
    activeTransfers: [],

    sendFile: async (file: File) => {
      const { userId } = useUserStore.getState();
      const localClientId = String(totem.doc.clientID);
      const fileId = crypto.randomUUID();
      const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
      const buffer = await file.arrayBuffer();
      const transferArray = totem.getFileTransfer();

      // OPTIONAL: Clear old transfers to keep RAM clean
      if (transferArray.length > 50) transferArray.delete(0, transferArray.length);

      for (let i = 0; i < totalChunks; i++) {
        const start = i * CHUNK_SIZE;
        const end = Math.min(start + CHUNK_SIZE, file.size);
        const chunk = new Uint8Array(buffer.slice(start, end));

        const packet: FilePacket = {
          id: fileId,
          senderId: userId || localClientId,
          name: file.name,
          size: file.size,
          type: file.type,
          data: chunk,
          chunkIndex: i,
          totalChunks,
          timestamp: Date.now()
        };

        transferArray.push([packet]);

        // Small delay to prevent flooding WebRTC buffer
        await new Promise(r => setTimeout(r, 10));
      }
    },

    downloadFile: (fileId: string) => {
      const file = get().activeTransfers.find(f => f.id === fileId);
      if (!file || !file.isComplete) return;

      // Reassemble
      const sortedChunks = Array.from(file.chunks.entries())
        .sort((a, b) => a[0] - b[0])
        .map(entry => entry[1]);
      
      const blob = new Blob(sortedChunks, { type: file.type || 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      
      // Trigger Browser Download
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      a.click();
      URL.revokeObjectURL(url);
    },

    dismissTransfer: (fileId: string) => {
      set(state => ({
        activeTransfers: state.activeTransfers.filter(t => t.id !== fileId)
      }));
    }
  };
});