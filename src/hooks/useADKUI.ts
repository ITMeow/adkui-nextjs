/**
 * useADKUI - Core hook for ADKUI functionality
 * 
 * Provides low-level access to the ADKUI context and tool management functions.
 * Most users should use useADKUITool instead.
 */

import { useContext } from 'react';
import { ADKUIContext } from '../context/ADKUIProvider';
import type { ADKUIContextValue } from '../types';

/**
 * Access the ADKUI context.
 * Must be used within an ADKUIProvider.
 * 
 * @returns ADKUI context value with tool management functions
 * @throws Error if used outside ADKUIProvider
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { initialized, registerTool, tools } = useADKUI();
 *   
 *   if (!initialized) {
 *     return <div>Initializing ADKUI...</div>;
 *   }
 *   
 *   return (
 *     <div>
 *       <p>Registered tools: {tools.size}</p>
 *       <button onClick={() => registerTool('test', testOptions)}>
 *         Register Test Tool
 *       </button>
 *     </div>
 *   );
 * }
 * ```
 */
export function useADKUI(): ADKUIContextValue {
  const context = useContext(ADKUIContext);
  
  if (!context) {
    throw new Error(
      'useADKUI must be used within an ADKUIProvider. ' +
      'Make sure your component is wrapped with <ADKUIProvider>.'
    );
  }
  
  return context;
}

/**
 * Hook for checking ADKUI initialization status.
 * Useful for conditional rendering while ADKUI is setting up.
 * 
 * @returns True if ADKUI is fully initialized
 * 
 * @example
 * ```tsx
 * function App() {
 *   const initialized = useADKUIInitialized();
 *   
 *   if (!initialized) {
 *     return <LoadingSpinner />;
 *   }
 *   
 *   return <MainApp />;
 * }
 * ```
 */
export function useADKUIInitialized(): boolean {
  const { initialized } = useADKUI();
  return initialized;
}

/**
 * Hook for getting ADKUI statistics and debugging info.
 * 
 * @returns Statistics object with tool counts and server info
 * 
 * @example
 * ```tsx
 * function DebugPanel() {
 *   const stats = useADKUIStats();
 *   
 *   return (
 *     <div>
 *       <h3>ADKUI Status</h3>
 *       <p>Total tools: {stats.totalTools}</p>
 *       <p>Server: {stats.serverUrl}</p>
 *       <p>Initialized: {stats.initialized ? '✅' : '❌'}</p>
 *       <ul>
 *         {stats.registeredTools.map(name => (
 *           <li key={name}>{name}</li>
 *         ))}
 *       </ul>
 *     </div>
 *   );
 * }
 * ```
 */
export function useADKUIStats() {
  const { getStats } = useADKUI();
  return getStats();
}

/**
 * Hook for accessing the raw tool registry.
 * Advanced usage - most users should use useADKUITool instead.
 * 
 * @returns Map of registered tools
 */
export function useADKUITools() {
  const { tools } = useADKUI();
  return tools;
}