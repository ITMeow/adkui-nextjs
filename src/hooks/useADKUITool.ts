/**
 * useADKUITool - React Hook for defining and registering ADKUI tools
 * 
 * This hook provides a simple way to define frontend tools that can be called
 * by ADK agents through the ADKUI MCP server.
 */

import { useEffect, useRef, useCallback } from 'react';
import { useADKUI } from './useADKUI';
import type { 
  UseADKUIToolOptions, 
  ToolCallback, 
  ToolExecutionResult,
  JSONSchema 
} from '../types';

/**
 * Define and register a frontend tool that can be called by ADK agents.
 * 
 * @param name - Unique tool name
 * @param options - Tool configuration options
 * @returns Tool execution function
 * 
 * @example
 * ```tsx
 * function WeatherComponent() {
 *   const [weather, setWeather] = useState(null);
 *   
 *   const getWeather = useADKUITool('get_weather', {
 *     description: 'Get weather information for a city',
 *     parameters: {
 *       type: 'object',
 *       properties: {
 *         city: { type: 'string', description: 'City name' }
 *       },
 *       required: ['city']
 *     },
 *     execute: async ({ city }) => {
 *       const data = await fetchWeather(city);
 *       setWeather(data);
 *       return { temperature: data.temp, condition: data.condition };
 *     }
 *   });
 *   
 *   return weather && <div>Weather: {weather.temperature}°C</div>;
 * }
 * ```
 */
export function useADKUITool<TArgs = any, TResult = any>(
  name: string,
  options: UseADKUIToolOptions<TArgs, TResult>
): ToolCallback<TArgs, TResult> {
  const { registerTool, unregisterTool, executeTool, initialized } = useADKUI();
  
  // Use refs to track registration state
  const registeredRef = useRef(false);
  const optionsRef = useRef(options);
  
  // Update options ref when options change
  optionsRef.current = options;
  
  // Tool execution wrapper
  const executeWrapper = useCallback(async (args: TArgs) => {
    try {
      if (!optionsRef.current.execute) {
        throw new Error(`Tool ${name} has no execute function`);
      }
      const result = await optionsRef.current.execute(args);
      return result;
    } catch (error) {
      console.error(`ADKUI tool execution error [${name}]:`, error);
      throw error;
    }
  }, [name]);
  
  // Register tool when component mounts or dependencies change
  useEffect(() => {
    if (!initialized) {
      return;
    }
    
    const shouldRegister = options.autoRegister !== false; // Default to true
    
    if (shouldRegister && !registeredRef.current) {
      registerTool(name, options)
        .then(() => {
          registeredRef.current = true;
          if (options.debug !== false) {
            console.log(`🔧 ADKUI tool registered: ${name}`);
          }
        })
        .catch((error) => {
          console.error(`Failed to register ADKUI tool [${name}]:`, error);
        });
    }
    
    // Re-register if dependencies changed
    const deps = options.deps || [];
    const depsChanged = deps.length > 0; // Simple check for now
    
    if (shouldRegister && registeredRef.current && depsChanged) {
      // Unregister and re-register
      unregisterTool(name)
        .then(() => registerTool(name, options))
        .then(() => {
          if (options.debug !== false) {
            console.log(`🔄 ADKUI tool re-registered: ${name}`);
          }
        })
        .catch((error) => {
          console.error(`Failed to re-register ADKUI tool [${name}]:`, error);
        });
    }
    
  }, [name, initialized, registerTool, unregisterTool, ...(options.deps || [])]);
  
  // Unregister on unmount
  useEffect(() => {
    return () => {
      if (registeredRef.current) {
        unregisterTool(name).catch((error) => {
          console.warn(`Failed to unregister ADKUI tool [${name}]:`, error);
        });
      }
    };
  }, [name, unregisterTool]);
  
  return executeWrapper;
}

/**
 * Utility hook for creating tool parameter schemas with TypeScript inference.
 * 
 * @example
 * ```tsx
 * const weatherSchema = useToolSchema({
 *   type: 'object',
 *   properties: {
 *     city: { type: 'string', description: 'City name' },
 *     units: { type: 'string', enum: ['celsius', 'fahrenheit'], default: 'celsius' }
 *   },
 *   required: ['city']
 * });
 * 
 * const getWeather = useADKUITool('get_weather', {
 *   description: 'Get weather information',
 *   parameters: weatherSchema,
 *   execute: async ({ city, units = 'celsius' }) => {
 *     // TypeScript infers types from schema
 *     return await fetchWeather(city, units);
 *   }
 * });
 * ```
 */
export function useToolSchema<T extends JSONSchema>(schema: T): T {
  return schema;
}

/**
 * Hook for batch tool registration.
 * Useful for registering multiple related tools at once.
 * 
 * @param tools - Record of tool name to options
 * @returns Object with tool execution functions
 * 
 * @example
 * ```tsx
 * const tools = useADKUITools({
 *   get_weather: {
 *     description: 'Get weather',
 *     parameters: { type: 'object', properties: { city: { type: 'string' } } },
 *     execute: async ({ city }) => fetchWeather(city)
 *   },
 *   get_forecast: {
 *     description: 'Get forecast', 
 *     parameters: { type: 'object', properties: { city: { type: 'string' } } },
 *     execute: async ({ city }) => fetchForecast(city)
 *   }
 * });
 * 
 * // Use: tools.get_weather({ city: 'London' })
 * ```
 */
export function useADKUITools<T extends Record<string, UseADKUIToolOptions>>(
  tools: T
): { [K in keyof T]: ToolCallback } {
  const executors: Record<string, ToolCallback> = {};
  
  for (const [name, options] of Object.entries(tools)) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    executors[name] = useADKUITool(name, options);
  }
  
  return executors as { [K in keyof T]: ToolCallback };
}

/**
 * Hook for conditionally registering tools based on user permissions or app state.
 * 
 * @param name - Tool name
 * @param options - Tool options
 * @param condition - Condition for registration (when false, tool is unregistered)
 * @returns Tool execution function (only callable when condition is true)
 * 
 * @example
 * ```tsx
 * const deleteFile = useConditionalTool('delete_file', {
 *   description: 'Delete a file',
 *   parameters: { type: 'object', properties: { path: { type: 'string' } } },
 *   execute: async ({ path }) => await deleteFile(path)
 * }, user?.role === 'admin');
 * ```
 */
export function useConditionalTool<TArgs = any, TResult = any>(
  name: string,
  options: UseADKUIToolOptions<TArgs, TResult>,
  condition: boolean
): ToolCallback<TArgs, TResult> | null {
  const { registerTool, unregisterTool, initialized } = useADKUI();
  const registeredRef = useRef(false);
  
  const executeWrapper = useCallback(async (args: TArgs) => {
    if (!condition) {
      throw new Error(`Tool ${name} is not available (condition not met)`);
    }
    if (!options.execute) {
      throw new Error(`Tool ${name} has no execute function`);
    }
    return await options.execute(args);
  }, [name, condition, options.execute]);
  
  useEffect(() => {
    if (!initialized) return;
    
    if (condition && !registeredRef.current) {
      // Register tool
      registerTool(name, options)
        .then(() => {
          registeredRef.current = true;
        })
        .catch(console.error);
    } else if (!condition && registeredRef.current) {
      // Unregister tool
      unregisterTool(name)
        .then(() => {
          registeredRef.current = false;
        })
        .catch(console.error);
    }
  }, [name, condition, initialized, registerTool, unregisterTool]);
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (registeredRef.current) {
        unregisterTool(name).catch(console.error);
      }
    };
  }, [name, unregisterTool]);
  
  return condition ? executeWrapper : null;
}