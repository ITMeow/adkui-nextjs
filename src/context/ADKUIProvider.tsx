/**
 * ADKUIProvider - React Context Provider for ADKUI functionality
 * 
 * Manages tool registration, communication with ADKUI MCP server,
 * and provides context for ADKUI hooks.
 */

import React, { 
  createContext, 
  useEffect, 
  useState, 
  useRef, 
  useCallback,
  ReactNode 
} from 'react';
import axios, { AxiosInstance } from 'axios';
import type {
  ADKUIContextValue,
  ADKUIServerConfig,
  UseADKUIToolOptions,
  RegisteredTool,
  ToolExecutionResult,
  RegistrationRequest,
  RegistrationResponse,
  ToolExecutionRequest,
  ToolExecutionResponse
} from '../types';
import {
  ToolRegistrationError,
  ToolExecutionError
} from '../types';

// Default configuration
const DEFAULT_CONFIG: Required<ADKUIServerConfig> = {
  mcpServer: 'http://localhost:8000',
  autoRegister: true,
  registrationEndpoint: '/register',
  executionEndpoint: '/api/adkui/execute',
  debug: false
};

// Create context
export const ADKUIContext = createContext<ADKUIContextValue | null>(null);

interface ADKUIProviderProps {
  children: ReactNode;
  config?: Partial<ADKUIServerConfig>;
}

/**
 * ADKUI Provider component that manages tool registration and execution.
 * 
 * @example
 * ```tsx
 * // app/layout.tsx or _app.tsx
 * export default function RootLayout({ children }) {
 *   return (
 *     <ADKUIProvider config={{ mcpServer: 'http://localhost:8000' }}>
 *       {children}
 *     </ADKUIProvider>
 *   );
 * }
 * ```
 */
export function ADKUIProvider({ children, config = {} }: ADKUIProviderProps) {
  const [initialized, setInitialized] = useState(false);
  const [tools, setTools] = useState<Map<string, RegisteredTool>>(new Map());
  
  // Merge config with defaults
  const finalConfig: Required<ADKUIServerConfig> = { ...DEFAULT_CONFIG, ...config };
  
  // HTTP client for API calls
  const httpClientRef = useRef<AxiosInstance>();
  const initializationRef = useRef(false);
  
  // Get or create HTTP client
  const getHttpClient = useCallback(() => {
    if (!httpClientRef.current) {
      httpClientRef.current = axios.create({
        baseURL: finalConfig.mcpServer,
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }
    return httpClientRef.current;
  }, [finalConfig.mcpServer]);
  
  // Generate callback URL for tool execution
  const generateCallbackUrl = useCallback((toolName: string) => {
    if (typeof window !== 'undefined') {
      const baseUrl = `${window.location.protocol}//${window.location.host}`;
      return `${baseUrl}${finalConfig.executionEndpoint}/${toolName}`;
    }
    return `http://localhost:3000${finalConfig.executionEndpoint}/${toolName}`;
  }, [finalConfig.executionEndpoint]);
  
  // Register a tool with the MCP server
  const registerTool = useCallback(async (
    name: string, 
    options: UseADKUIToolOptions
  ): Promise<boolean> => {
    try {
      const callbackUrl = generateCallbackUrl(name);
      
      // Prepare registration request
      const registrationRequest: RegistrationRequest = {
        tools: [{
          name,
          description: options.description,
          inputSchema: options.parameters,
          callback_url: callbackUrl,
          ui_component: options.uiComponent,
          category: options.category
        }],
        client_info: {
          name: 'ADKUI Next.js Client',
          version: '2.0.0',
          url: typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'
        }
      };
      
      const httpClient = getHttpClient();
      const response = await httpClient.post<RegistrationResponse>(
        finalConfig.registrationEndpoint,
        registrationRequest
      );
      
      if (response.data.success && response.data.registered_tools.includes(name)) {
        // Add to local registry
        const registeredTool: RegisteredTool = {
          definition: {
            name,
            description: options.description,
            parameters: options.parameters,
            uiComponent: options.uiComponent,
            category: options.category
          },
          callback: options.execute || (() => console.warn(`Tool ${name} has no execute function`)),
          callbackUrl,
          registeredAt: new Date(),
          executionCount: 0
        };
        
        setTools(prev => new Map(prev.set(name, registeredTool)));
        
        if (finalConfig.debug) {
          console.log(`✅ ADKUI tool registered: ${name}`, registeredTool);
        }
        
        return true;
      } else {
        throw new ToolRegistrationError(name, 'Server registration failed', response.data);
      }
      
    } catch (error) {
      console.error(`❌ Failed to register ADKUI tool: ${name}`, error);
      throw new ToolRegistrationError(name, error instanceof Error ? error.message : 'Unknown error', error);
    }
  }, [finalConfig, generateCallbackUrl, getHttpClient]);
  
  // Unregister a tool
  const unregisterTool = useCallback(async (name: string): Promise<boolean> => {
    try {
      // TODO: Add unregistration API call when MCP server supports it
      
      // Remove from local registry
      setTools(prev => {
        const next = new Map(prev);
        next.delete(name);
        return next;
      });
      
      if (finalConfig.debug) {
        console.log(`🗑️ ADKUI tool unregistered: ${name}`);
      }
      
      return true;
    } catch (error) {
      console.error(`❌ Failed to unregister ADKUI tool: ${name}`, error);
      return false;
    }
  }, [finalConfig.debug]);
  
  // Execute a tool locally
  const executeTool = useCallback(async (
    name: string, 
    args: any
  ): Promise<ToolExecutionResult> => {
    const tool = tools.get(name);
    if (!tool) {
      throw new ToolExecutionError(name, 'Tool not found');
    }
    
    try {
      const startTime = Date.now();
      
      // Execute tool callback
      const result = await tool.callback(args, {
        name,
        arguments: args,
        timestamp: new Date(),
        requestId: `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      });
      
      const duration = Date.now() - startTime;
      
      // Update tool stats
      setTools(prev => {
        const next = new Map(prev);
        const updatedTool = { ...tool };
        updatedTool.lastExecuted = new Date();
        updatedTool.executionCount += 1;
        next.set(name, updatedTool);
        return next;
      });
      
      if (finalConfig.debug) {
        console.log(`🔧 ADKUI tool executed: ${name} (${duration}ms)`, { args, result });
      }
      
      return {
        success: true,
        result,
        uiUpdated: true, // Assume UI was updated since this is a frontend tool
        metadata: {
          duration,
          executedAt: new Date().toISOString()
        }
      };
      
    } catch (error) {
      console.error(`❌ ADKUI tool execution failed: ${name}`, error);
      throw new ToolExecutionError(name, error instanceof Error ? error.message : 'Unknown error', error);
    }
  }, [tools, finalConfig.debug]);
  
  // Get statistics
  const getStats = useCallback(() => {
    return {
      totalTools: tools.size,
      registeredTools: Array.from(tools.keys()),
      serverUrl: finalConfig.mcpServer,
      initialized
    };
  }, [tools, finalConfig.mcpServer, initialized]);
  
  // Initialize ADKUI
  useEffect(() => {
    if (initializationRef.current) {
      return;
    }
    initializationRef.current = true;
    
    const initialize = async () => {
      try {
        if (finalConfig.debug) {
          console.log('🚀 Initializing ADKUI...', finalConfig);
        }
        
        // Test connection to MCP server
        const httpClient = getHttpClient();
        await httpClient.get('/health');
        
        setInitialized(true);
        
        if (finalConfig.debug) {
          console.log('✅ ADKUI initialized successfully');
        }
        
      } catch (error) {
        console.error('❌ ADKUI initialization failed:', error);
        // Set initialized to true anyway to allow development without server
        setInitialized(true);
      }
    };
    
    initialize();
  }, [finalConfig, getHttpClient]);
  
  // Context value
  const contextValue: ADKUIContextValue = {
    initialized,
    config: finalConfig,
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
 * Higher-order component for adding ADKUI functionality to an app.
 * Alternative to manually wrapping with ADKUIProvider.
 * 
 * @param config - ADKUI configuration
 * @returns HOC function
 * 
 * @example
 * ```tsx
 * // app/layout.tsx
 * import { withADKUI } from 'adkui-nextjs';
 * 
 * function RootLayout({ children }) {
 *   return <html><body>{children}</body></html>;
 * }
 * 
 * export default withADKUI()(RootLayout);
 * ```
 */
export function withADKUI(config?: Partial<ADKUIServerConfig>) {
  return function <P extends object>(Component: React.ComponentType<P>) {
    return function WithADKUIComponent(props: P) {
      return (
        <ADKUIProvider config={config}>
          <Component {...props} />
        </ADKUIProvider>
      );
    };
  };
}