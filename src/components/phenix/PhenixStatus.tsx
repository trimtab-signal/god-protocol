'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { phenixBridge } from '@/lib/meshtastic/serial';
import { usePhenixStore } from '@/lib/store/phenixStore';
import type { ConnectionStatus, MeshMessage } from '@/lib/meshtastic/types';
import { useResponsive } from '@/lib/hooks/useResponsive';

/**
 * PHENIX STATUS INDICATOR
 * 
 * Fixed position: Top right corner
 * - Desktop: Full status panel
 * - Mobile: Compact button that expands
 */
export function PhenixStatus() {
  const responsive = useResponsive();
  const { 
    connectionStatus, 
    deviceStatus, 
    nodes, 
    messages,
    unreadCount,
    setConnectionStatus,
    setDeviceStatus,
    addNode,
    addMessage,
    markMessagesRead,
  } = usePhenixStore();
  
  const [showMessages, setShowMessages] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Subscribe to Phenix bridge events
  useEffect(() => {
    const unsubStatus = phenixBridge.onStatus((status: ConnectionStatus) => {
      setConnectionStatus(status);
    });
    
    const unsubNodes = phenixBridge.onNodes((nodeList) => {
      nodeList.forEach(node => addNode(node));
    });
    
    const unsubMessages = phenixBridge.onMessage((message: MeshMessage) => {
      addMessage(message);
    });
    
    const statusInterval = setInterval(() => {
      if (connectionStatus === 'connected') {
        const status = phenixBridge.getDeviceStatus();
        setDeviceStatus(status);
      }
    }, 5000);
    
    return () => {
      unsubStatus();
      unsubNodes();
      unsubMessages();
      clearInterval(statusInterval);
    };
  }, [connectionStatus, setConnectionStatus, setDeviceStatus, addNode, addMessage]);
  
  const handleConnect = async () => {
    if (!phenixBridge.isSupported()) {
      alert('WebSerial not supported. Use Chrome or Edge.');
      return;
    }
    
    setIsConnecting(true);
    
    try {
      await phenixBridge.connect();
    } catch (error) {
      console.error('[PhenixStatus] Connection failed:', error);
    } finally {
      setIsConnecting(false);
    }
  };
  
  const handleDisconnect = async () => {
    await phenixBridge.disconnect();
    setIsExpanded(false);
  };
  
  const handleToggleMessages = () => {
    setShowMessages(!showMessages);
    if (!showMessages) {
      markMessagesRead();
    }
  };
  
  const getBatteryIcon = (level: number) => {
    if (level > 75) return '🔋';
    if (level > 50) return '🔋';
    if (level > 25) return '🪫';
    return '⚠️';
  };
  
  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return 'bg-success';
      case 'connecting': return 'bg-warning';
      case 'error': return 'bg-alert';
      default: return 'bg-text-dim';
    }
  };
  
  // TOP RIGHT CORNER - Clean positioning (z-50 ensures above all content)
  const positionClass = 'fixed top-3 right-3 z-[50]';
  
  // DISCONNECTED: Uniform 40x40 button, Semantic Classes
  if (connectionStatus === 'disconnected') {
    return (
      <div className={positionClass}>
        <button
          onClick={handleConnect}
          disabled={isConnecting}
          className="w-10 h-10 bg-glass backdrop-blur-glass-xl border-2 border-primary/50 rounded-lg text-primary hover:bg-glass-heavy hover:border-primary/70 transition-all duration-normal flex items-center justify-center disabled:opacity-50"
          title={isConnecting ? 'Connecting...' : 'Connect Phenix'}
        >
          <span className="text-lg">📡</span>
        </button>
      </div>
    );
  }
  
  // CONNECTED: Uniform 40x40 button with expandable panel, Semantic Classes
  if (responsive.isMobile) {
    return (
      <div className={positionClass}>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-10 h-10 bg-glass backdrop-blur-glass-xl border-2 border-primary/50 rounded-lg flex items-center justify-center relative hover:bg-glass-heavy hover:border-primary/70 transition-all duration-normal"
        >
          <div className={`w-2 h-2 rounded-full ${getStatusColor()}`} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-alert rounded-full text-[8px] text-void flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </button>
        
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute top-full right-0 mt-2 p-3 min-w-[150px] bg-glass backdrop-blur-glass-xl border-2 border-primary/50 rounded-lg"
            >
              <div className="text-[10px] text-primary space-y-1">
                <div>{getBatteryIcon(deviceStatus.battery)} {deviceStatus.battery}%</div>
                <div>📶 {nodes.length} nodes</div>
              </div>
              <button onClick={handleDisconnect} className="mt-2 w-full py-1 bg-alert/20 text-alert text-[10px] rounded border border-alert/30">
                Disconnect
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }
  
  // DESKTOP: Uniform 40x40 button with expandable panel, Semantic Classes
  return (
    <div className={positionClass}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-10 h-10 bg-glass backdrop-blur-glass-xl border-2 border-primary/50 rounded-lg flex items-center justify-center relative hover:bg-glass-heavy hover:border-primary/70 transition-all duration-normal"
        title="Phenix Status"
      >
        <div className="relative">
          <div className={`w-3 h-3 rounded-full ${getStatusColor()}`} />
          {connectionStatus === 'connected' && (
            <div className={`absolute inset-0 w-3 h-3 rounded-full ${getStatusColor()} animate-ping`} />
          )}
        </div>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-alert rounded-full text-[8px] text-void flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>
      
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="absolute top-full right-0 mt-2 p-3 min-w-[160px] bg-glass backdrop-blur-glass-xl border-2 border-primary/50 rounded-lg"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-primary font-bold">PHENIX</span>
              <button onClick={handleDisconnect} className="text-text-dim hover:text-alert text-xs">✕</button>
            </div>
            
            <div className="flex items-center gap-3 text-[10px] text-text-muted">
              <span>{getBatteryIcon(deviceStatus.battery)} {deviceStatus.battery}%</span>
              <span>📶 {nodes.length}</span>
            </div>
            
            {unreadCount > 0 && (
              <button
                onClick={handleToggleMessages}
                className="mt-2 w-full py-1 px-2 bg-primary/20 border border-primary/30 rounded text-[10px] text-primary font-bold hover:bg-primary/30 transition-all duration-normal flex items-center justify-between"
              >
                <span>💬 {unreadCount} new</span>
                <span>→</span>
              </button>
            )}
            
            <AnimatePresence>
              {showMessages && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="mt-2 border-t border-border-base pt-2 overflow-hidden"
                >
                  <div className="max-h-24 overflow-y-auto space-y-1">
                    {messages.slice(0, 3).map((msg) => (
                      <div key={msg.id} className="p-1.5 bg-glass-light backdrop-blur-glass-md rounded text-[10px]">
                        <div className="text-text-dim">{msg.from}</div>
                        <div className="text-text-main truncate">{msg.text}</div>
                      </div>
                    ))}
                    {messages.length === 0 && (
                      <div className="text-[10px] text-text-dim text-center py-1">No messages</div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}




