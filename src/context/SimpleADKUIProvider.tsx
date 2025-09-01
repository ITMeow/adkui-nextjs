/**
 * Simplified ADKUI Provider
 * 
 * This is the new, simplified provider that works directly with the built-in MCP server.
 * Users only need to add this provider and use hooks - no complex setup required.
 */

'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';

import type { 
  ToolDefinition,
  InternalTool
} from '../types';

import { ToolRegistrationError } from '../types';

interface ADKUIContextValue {
  initialized: boolean;
  tools: Map<string, ToolDefinition>;
  registerTool: (name: string, description: string, parameters: any, executor: Function) => Promise<boolean>;
  unregisterTool: (name: string) => Promise<boolean>;
  executeTool: (name: string, args: any) => Promise<any>;
  getStats: () => { initialized: boolean; totalTools: number; registeredTools: string[]; serverUrl: string };
}

const ADKUIContext = createContext<ADKUIContextValue | null>(null);

interface ADKUIProviderProps {
  children: ReactNode;
  /**
   * MCP server endpoint (defaults to /api/mcp in the current Next.js app)
   */
  mcpEndpoint?: string;
  /**
   * Enable debug logging
   */
  debug?: boolean;
}

/**
 * Simplified ADKUI Provider - Just wrap your app and start using hooks!
 * 
 * @example
 * ```tsx
 * // app/layout.tsx
 * import { ADKUIProvider } from 'adkui-nextjs';
 * 
 * export default function Layout({ children }) {
 *   return (
 *     <html>
 *       <body>
 *         <ADKUIProvider>
 *           {children}
 *         </ADKUIProvider>
 *       </body>
 *     </html>
 *   );
 * }
 * ```
 */
export function ADKUIProvider({ 
  children, 
  mcpEndpoint = '/api/mcp',
  debug = false 
}: ADKUIProviderProps) {
  const [initialized, setInitialized] = useState(false);
  const [tools, setTools] = useState<Map<string, InternalTool>>(new Map());
  
  // Store tool executors in a global registry for server-side access
  const registerToolExecutor = useCallback((name: string, executor: Function) => {
    // Store in global registry for server-side MCP handler
    if (typeof window !== 'undefined') {
      // @ts-ignore - Add to window for server access
      window.__adkui_tools = window.__adkui_tools || new Map();
      // @ts-ignore
      window.__adkui_tools.set(name, executor);
    }
  }, []);

  // Register a tool (simplified interface)
  const registerTool = useCallback(async (
    name: string,
    description: string, 
    parameters: any,
    executorOrType: string | Function
  ): Promise<boolean> => {
    try {
      let toolType;
      let executor;
      let isBuiltIn = false;
      
      if (typeof executorOrType === 'string') {
        // Built-in tool
        toolType = executorOrType;
        executor = null;
        isBuiltIn = true;
      } else if (typeof executorOrType === 'function') {
        // Custom tool
        executor = executorOrType;
        registerToolExecutor(name, executor);
        isBuiltIn = false;
      } else {
        throw new Error('Invalid executor or tool type');
      }
      
      // Register with MCP server via internal API
      const response = await fetch(mcpEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'register_tool',
          name,
          description,
          parameters,
          toolType, // For built-in tools
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      
      if (result.success) {
        // Add to local state
        const toolDefinition: InternalTool = {
          name,
          description,
          parameters,
          execute: (executor as any) || (() => console.warn(`Built-in tool ${name} - no local executor`))
        };
        
        setTools(prev => new Map(prev.set(name, toolDefinition)));
        
        if (debug) {
          console.log(`✅ ADKUI tool registered: ${name} ${isBuiltIn ? '(built-in)' : '(custom)'}`);
        }
        
        return true;
      }
      
      return false;
    } catch (error) {
      console.error(`❌ Failed to register ADKUI tool: ${name}`, error);
      
      if (debug) {
        console.error(`Failed to register ADKUI tool [${name}]:`, new ToolRegistrationError(name, error instanceof Error ? error.message : String(error)));
      }
      
      return false;
    }
  }, [mcpEndpoint, debug, registerToolExecutor]);

  // Unregister a tool
  const unregisterTool = useCallback(async (name: string): Promise<boolean> => {
    try {
      // Remove from global registry
      if (typeof window !== 'undefined') {
        // @ts-ignore
        window.__adkui_tools?.delete(name);
      }
      
      // Remove from local state
      setTools(prev => {
        const next = new Map(prev);
        next.delete(name);
        return next;
      });
      
      if (debug) {
        console.log(`🗑️ ADKUI tool unregistered: ${name}`);
      }
      
      return true;
    } catch (error) {
      console.error(`❌ Failed to unregister ADKUI tool: ${name}`, error);
      return false;
    }
  }, [debug]);

  // Execute a tool locally (for testing)
  const executeTool = useCallback(async (name: string, args: any): Promise<any> => {
    const tool = tools.get(name);
    if (!tool) {
      throw new Error(`Tool '${name}' not found`);
    }
    
    try {
      return await tool.execute(args);
    } catch (error) {
      console.error(`❌ ADKUI tool execution failed: ${name}`, error);
      throw error;
    }
  }, [tools]);

  // Get statistics
  const getStats = useCallback(() => {
    return {
      initialized,
      totalTools: tools.size,
      registeredTools: Array.from(tools.keys()),
      serverUrl: mcpEndpoint
    };
  }, [initialized, tools, mcpEndpoint]);

  // Initialize ADKUI
  useEffect(() => {
    const initialize = async () => {
      try {
        if (debug) {
          console.log('🚀 Initializing ADKUI...');
        }
        
        // Test connection to MCP endpoint
        const response = await fetch(mcpEndpoint);
        if (response.ok) {
          setInitialized(true);
          
          if (debug) {
            console.log('✅ ADKUI initialized successfully');
          }
        } else {
          throw new Error(`MCP endpoint not available: ${response.status}`);
        }
        
      } catch (error) {
        console.warn('⚠️ ADKUI MCP endpoint not available, continuing in offline mode');
        // Set initialized to true anyway for development
        setInitialized(true);
      }
    };
    
    initialize();
  }, [mcpEndpoint, debug]);

  const contextValue: ADKUIContextValue = {
    initialized,
    tools,
    registerTool,
    unregisterTool,
    executeTool,
    getStats
  };

  return (
    <ADKUIContext.Provider value={contextValue}>
      {children}
    </ADKUIContext.Provider>
  );
}

/**
 * Hook to access ADKUI context
 */
export function useADKUI(): ADKUIContextValue {
  const context = useContext(ADKUIContext);
  if (!context) {
    throw new Error('useADKUI must be used within ADKUIProvider');
  }
  return context;
}

/**
 * Simplified hook for defining tools - this is what users will use!
 * 
 * @example
 * ```tsx
 * // Built-in tool (no execute function needed)
 * useADKUITool('get_weather', createBuiltInTool('weather_tool'));
 * 
 * // Custom tool with client-side logic
 * useADKUITool('custom_tool', {
 *   description: 'A custom tool',
 *   parameters: { type: 'object', properties: { name: { type: 'string' } } },
 *   execute: async ({ name }) => {
 *     // Your custom logic here
 *     return { message: `Hello ${name}!` };
 *   }
 * });
 * ```
 */
export function useADKUITool(name: string, options: {
  description: string;
  parameters: any;
  toolType?: string; // For built-in tools
  execute?: (args: any) => Promise<any> | any; // Optional for built-in tools
}) {
  const { registerTool, initialized } = useADKUI();
  
  useEffect(() => {
    if (initialized) {
      if (options.toolType && !options.execute) {
        // Built-in tool - register with toolType
        registerTool(name, options.description, options.parameters, options.toolType as any);
      } else if (options.execute) {
        // Custom tool - register with execute function  
        registerTool(name, options.description, options.parameters, options.execute as any);
      } else {
        console.warn(`Tool ${name}: Either provide toolType (for built-in) or execute function (for custom)`);
      }
    }
  }, [name, initialized, registerTool, options.description, options.execute, options.toolType]);

  // Return the execution function for local testing (only for custom tools)
  return useCallback(async (args: any) => {
    if (!options.execute) {
      console.warn(`Tool ${name}: No local execute function available (built-in tool)`);
      return null;
    }
    try {
      return await options.execute(args);
    } catch (error) {
      console.error(`Tool execution error [${name}]:`, error);
      throw error;
    }
  }, [name, options]);
}

/**
 * Hook to get ADKUI statistics
 */
export function useADKUIStats() {
  const { getStats } = useADKUI();
  return getStats();
}