/**
 * ADKUI Tool Call Events Hook
 * 
 * Automatically listens for MCP tool call events and provides real-time updates
 * to React components. This eliminates the need for manual SSE setup.
 */

'use client';

import { useEffect, useCallback, useRef } from 'react';

export interface ToolCallEvent {
  type: 'tool_call';
  toolName: string;
  args: any;
  result: any;
  timestamp: string;
}

export interface ToolCallEventHandlers {
  onToolCall?: (event: ToolCallEvent) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Event) => void;
}

/**
 * Hook for listening to MCP tool call events in real-time
 * 
 * @param handlers - Event handlers for different SSE events
 * @param endpoint - SSE endpoint path (default: '/api/tool-events')
 * @returns Connection status and manual control functions
 */
export function useToolCallEvents(
  handlers: ToolCallEventHandlers = {},
  endpoint: string = '/api/tool-events'
) {
  const eventSourceRef = useRef<EventSource | null>(null);
  const handlersRef = useRef(handlers);

  // Update handlers ref when handlers change
  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  const connect = useCallback(() => {
    // Only run in browser environment
    if (typeof window === 'undefined') {
      return; // Skip on server-side rendering
    }
    
    if (eventSourceRef.current) {
      return; // Already connected
    }

    // Check if EventSource is available
    if (typeof EventSource === 'undefined') {
      console.warn('⚠️ ADKUI: EventSource not supported in this environment');
      return;
    }

    console.log('🔌 ADKUI: Connecting to tool events...');
    const eventSource = new EventSource(endpoint);
    eventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      console.log('✅ ADKUI: Tool events connected');
      handlersRef.current.onConnect?.();
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('📡 ADKUI: Received event:', data);

        if (data.type === 'connected') {
          // Initial connection event, ignore
          return;
        }

        if (data.type === 'tool_call') {
          handlersRef.current.onToolCall?.(data);
        }
      } catch (error) {
        console.warn('⚠️ ADKUI: Failed to parse SSE event:', error);
      }
    };

    eventSource.onerror = (error) => {
      console.warn('❌ ADKUI: Tool events connection error:', error);
      handlersRef.current.onError?.(error);
    };
  }, [endpoint]);

  const disconnect = useCallback(() => {
    // Only run in browser environment
    if (typeof window === 'undefined') {
      return;
    }
    
    if (eventSourceRef.current) {
      console.log('🔌 ADKUI: Disconnecting from tool events...');
      eventSourceRef.current.close();
      eventSourceRef.current = null;
      handlersRef.current.onDisconnect?.();
    }
  }, []);

  // Auto-connect on mount
  useEffect(() => {
    connect();
    return disconnect;
  }, [connect, disconnect]);

  return {
    isConnected: typeof window !== 'undefined' && eventSourceRef.current?.readyState === EventSource.OPEN,
    connect,
    disconnect
  };
}

/**
 * Simplified hook for a specific tool
 * 
 * @param toolName - Name of the tool to listen for
 * @param onCall - Callback when the specific tool is called
 * @param endpoint - SSE endpoint path (default: '/api/tool-events')
 */
export function useToolCallEvent(
  toolName: string,
  onCall: (args: any, result: any) => void,
  endpoint?: string
) {
  return useToolCallEvents({
    onToolCall: (event) => {
      if (event.toolName === toolName) {
        onCall(event.args, event.result);
      }
    }
  }, endpoint);
}