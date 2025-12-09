'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { useWhisperStore } from '@/lib/store/whisperStore';
import { useUserStore } from '@/lib/store/userStore';

export function WhisperPanel() {
  const { messages, sendMessage, clearHistory, isOpen, togglePanel, unreadCount } = useWhisperStore();
  const { userId, hasOnboarded } = useUserStore();
  const pathname = usePathname();
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  // Hide during onboarding (genesis pages) or before onboarding is complete
  const isOnboarding = pathname?.startsWith('/genesis') ?? false;
  const shouldShow = !isOnboarding && hasOnboarded;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
    setInput('');
  };

  // Don't render anything during onboarding
  if (!shouldShow) {
    return null;
  }

  return (
    <>
      <button
        onClick={() => togglePanel()}
        className="fixed bottom-6 right-6 z-[70] px-4 py-3 bg-cyan-900/80 hover:bg-cyan-500 text-cyan-100 rounded-full shadow-[0_0_20px_rgba(6,182,212,0.3)] backdrop-blur-md transition-all flex items-center gap-2 border border-cyan-500/30"
        title="Open Whisper (ephemeral P2P)"
        aria-label="Open Whisper chat"
      >
        <span className="font-bold tracking-wide">COMM</span>
        {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-pulse" />}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            className="fixed right-0 top-0 h-screen w-full max-w-md bg-black/90 border-l border-cyan-500/30 backdrop-blur-xl z-[69] flex flex-col shadow-2xl"
          >
            <div className="p-4 border-b border-cyan-500/20 flex justify-between items-center bg-cyan-950/30">
              <div>
                <h2 className="font-black text-cyan-400 tracking-widest text-lg">WHISPER LINK</h2>
                <p className="text-[10px] text-cyan-600 font-mono uppercase">Secure • Ephemeral • P2P</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={clearHistory}
                  className="px-3 py-1 text-[10px] bg-red-900/20 text-red-400 border border-red-900/50 rounded hover:bg-red-900/40"
                  title="Burn history for everyone"
                >
                  BURN
                </button>
                <button onClick={() => togglePanel(false)} className="text-cyan-500 hover:text-white px-2">
                  ✕
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-sm custom-scrollbar">
              {messages.length === 0 && (
                <div className="text-center text-cyan-900 mt-20 italic">
                  Signal established.
                  <br />
                  Channel is silent.
                </div>
              )}

              {messages.map((msg) => {
                const isMe = msg.senderId === userId;
                return (
                  <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className={`text-[10px] font-bold ${isMe ? 'text-cyan-400' : 'text-purple-400'}`}>
                        {msg.senderName}
                      </span>
                      <span className="text-[9px] text-gray-600">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div
                      className={`max-w-[85%] p-3 rounded-lg border ${
                        isMe
                          ? 'bg-cyan-900/20 border-cyan-500/30 text-cyan-50 rounded-tr-none'
                          : 'bg-purple-900/10 border-purple-500/30 text-purple-50 rounded-tl-none'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            <form onSubmit={handleSubmit} className="p-4 border-t border-cyan-500/20 bg-black">
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Transmit..."
                  className="flex-1 bg-cyan-950/30 border border-cyan-700/30 rounded px-4 py-3 text-cyan-100 placeholder-cyan-800/50 focus:outline-none focus:border-cyan-500/50 transition-colors font-mono"
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold px-4 rounded transition-colors"
                >
                  ➤
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

