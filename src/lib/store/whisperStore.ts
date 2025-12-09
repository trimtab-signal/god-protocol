import { create } from 'zustand';
import { totem } from '@/lib/sync/p2p-sync';
import type { WhisperMessage } from '@/lib/sync/schema';
import { useUserStore } from './userStore';

interface WhisperState {
  messages: WhisperMessage[];
  unreadCount: number;
  isOpen: boolean;
  sendMessage: (text: string) => void;
  clearHistory: () => void;
  togglePanel: (isOpen?: boolean) => void;
  _syncSubscription: () => void;
}

// RAM-only whisper state: no persistence middleware by design
export const useWhisperStore = create<WhisperState>((set, get) => {
  const chatArray = totem.getChatLog();

  // Sync incoming P2P messages
  chatArray.observe(() => {
    set((state) => {
      const newMessages = chatArray.toArray();
      const unread = state.isOpen ? 0 : state.unreadCount + 1;
      return { messages: newMessages, unreadCount: unread };
    });
  });

  return {
    messages: chatArray.toArray(),
    unreadCount: 0,
    isOpen: false,

    sendMessage: (text: string) => {
      const { userId, userName } = useUserStore.getState();
      if (!text.trim() || !userId) return;

      const msg: WhisperMessage = {
        id: crypto.randomUUID(),
        senderId: userId,
        senderName: userName || 'Unknown Operator',
        text: text.trim(),
        timestamp: Date.now(),
      };

      totem.getChatLog().push([msg]);
    },

    clearHistory: () => {
      const arr = totem.getChatLog();
      if (arr.length > 0) {
        arr.delete(0, arr.length);
      }
      set({ messages: [], unreadCount: 0 });
    },

    togglePanel: (force?: boolean) =>
      set((state) => ({
        isOpen: force ?? !state.isOpen,
        unreadCount: 0,
      })),

    _syncSubscription: () => undefined,
  };
});

