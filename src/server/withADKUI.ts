/**
 * withADKUI - Next.js server-side integration
 * 
 * Provides automatic API route generation for ADKUI tool execution
 * and integrates with Next.js configuration.
 */

// Import Next.js types conditionally
type NextConfig = any;
import type { ADKUIServerConfig } from '../types';

interface ADKUIConfig extends Partial<ADKUIServerConfig> {
  /** Whether to generate API routes automatically */
  generateRoutes?: boolean;
  /** Custom route prefix */
  routePrefix?: string;
}

/**
 * Next.js configuration wrapper that adds ADKUI functionality.
 * 
 * @param adkuiConfig - ADKUI configuration
 * @returns Function that wraps Next.js config
 * 
 * @example
 * ```javascript
 * // next.config.js
 * const { withADKUI } = require('adkui-nextjs/server');
 * 
 * module.exports = withADKUI({
 *   mcpServer: 'http://localhost:8000',
 *   autoRegister: true
 * })({
 *   // Your existing Next.js config
 *   experimental: {
 *     appDir: true
 *   }
 * });
 * ```
 */
export function withADKUI(adkuiConfig: ADKUIConfig = {}) {
  return function (nextConfig: NextConfig = {}): NextConfig {
    const config = {
      generateRoutes: true,
      routePrefix: '/api/adkui',
      ...adkuiConfig
    };
    
    return {
      ...nextConfig,
      
      // Add ADKUI environment variables
      env: {
        ...nextConfig.env,
        ADKUI_MCP_SERVER: config.mcpServer || 'http://localhost:8000',
        ADKUI_AUTO_REGISTER: String(config.autoRegister !== false),
        ADKUI_DEBUG: String(config.debug || false)
      },
      
      // Extend webpack config if needed
      webpack: (webpackConfig: any, context: any) => {
        // Apply existing webpack config
        if (nextConfig.webpack) {
          webpackConfig = nextConfig.webpack(webpackConfig, context);
        }
        
        // Add ADKUI-specific webpack modifications if needed
        return webpackConfig;
      },
      
      // Add custom headers for CORS if needed
      async headers() {
        const existingHeaders = nextConfig.headers ? await nextConfig.headers() : [];
        
        return [
          ...existingHeaders,
          {
            source: `${config.routePrefix}/execute/:path*`,
            headers: [
              {
                key: 'Access-Control-Allow-Origin',
                value: config.mcpServer || 'http://localhost:8000'
              },
              {
                key: 'Access-Control-Allow-Methods', 
                value: 'POST, OPTIONS'
              },
              {
                key: 'Access-Control-Allow-Headers',
                value: 'Content-Type, Authorization'
              }
            ]
          }
        ];
      },
      
      // Add rewrites for API routes if needed
      async rewrites() {
        const existingRewrites = nextConfig.rewrites ? await nextConfig.rewrites() : [];
        
        const adkuiRewrites = config.generateRoutes ? [
          {
            source: `${config.routePrefix}/execute/:tool`,
            destination: `/api/adkui/execute/[tool]`
          }
        ] : [];
        
        if (Array.isArray(existingRewrites)) {
          return [...existingRewrites, ...adkuiRewrites];
        } else {
          return {
            ...existingRewrites,
            afterFiles: [
              ...(existingRewrites.afterFiles || []),
              ...adkuiRewrites
            ]
          };
        }
      }
    };
  };
}

/**
 * Generate API route handler for ADKUI tool execution.
 * Use this in your API routes to handle tool execution requests from the MCP server.
 * 
 * @param toolName - Name of the tool
 * @param handler - Tool execution function
 * @returns Next.js API route handler
 * 
 * @example
 * ```typescript
 * // pages/api/adkui/execute/get_weather.ts
 * // or app/api/adkui/execute/get_weather/route.ts
 * 
 * import { createToolHandler } from 'adkui-nextjs/server';
 * 
 * export default createToolHandler('get_weather', async (args) => {
 *   const weather = await fetchWeather(args.city);
 *   return { temperature: weather.temp, condition: weather.condition };
 * });
 * ```
 */
export function createToolHandler(
  toolName: string,
  handler: (args: any) => Promise<any> | any
) {
  return async function (req: any, res: any) {
    // Handle OPTIONS requests for CORS
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.status(200).end();
      return;
    }
    
    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method not allowed' });
      return;
    }
    
    try {
      const { name, arguments: args } = req.body;
      
      if (name !== toolName) {
        res.status(400).json({ 
          success: false,
          error: `Tool name mismatch: expected ${toolName}, got ${name}` 
        });
        return;
      }
      
      // Execute tool handler
      const result = await handler(args);
      
      res.status(200).json({
        success: true,
        result,
        ui_updated: true
      });
      
    } catch (error) {
      console.error(`ADKUI tool execution error [${toolName}]:`, error);
      
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  };
}

/**
 * App Router version of createToolHandler for Next.js 13+ app directory.
 * 
 * @param toolName - Name of the tool
 * @param handler - Tool execution function
 * @returns App Router route handlers
 * 
 * @example
 * ```typescript
 * // app/api/adkui/execute/get_weather/route.ts
 * 
 * import { createAppRouteHandler } from 'adkui-nextjs/server';
 * 
 * const { POST } = createAppRouteHandler('get_weather', async (args) => {
 *   const weather = await fetchWeather(args.city);
 *   return { temperature: weather.temp, condition: weather.condition };
 * });
 * 
 * export { POST };
 * ```
 */
export function createAppRouteHandler(
  toolName: string,
  handler: (args: any) => Promise<any> | any
) {
  const POST = async (request: Request) => {
    try {
      const { name, arguments: args } = await request.json();
      
      if (name !== toolName) {
        return Response.json(
          { success: false, error: `Tool name mismatch: expected ${toolName}, got ${name}` },
          { status: 400 }
        );
      }
      
      // Execute tool handler
      const result = await handler(args);
      
      return Response.json({
        success: true,
        result,
        ui_updated: true
      });
      
    } catch (error) {
      console.error(`ADKUI tool execution error [${toolName}]:`, error);
      
      return Response.json(
        {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 500 }
      );
    }
  };
  
  const OPTIONS = () => {
    return new Response(null, {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization'
      }
    });
  };
  
  return { POST, OPTIONS };
}