/**
 * ADKUI API Route Generator
 * Provides a simple way for users to create MCP endpoints in their Next.js app
 */

// Import Next.js types conditionally for builds
let NextRequest: any;
let NextResponse: any;

try {
  const nextServer = require('next/server');
  NextRequest = nextServer.NextRequest;
  NextResponse = nextServer.NextResponse;
} catch (e) {
  // Fallback for build environments without Next.js
  NextRequest = class NextRequest {} as any;
  NextResponse = { json: () => ({}) } as any;
}
import { handleMCPRequest, handleHealthCheck } from './mcp-handler';

/**
 * Create ADKUI MCP API route handlers
 * 
 * Usage in user's app/api/mcp/route.ts:
 * ```
 * import { createADKUIHandler } from 'adkui-nextjs/server';
 * export const { GET, POST } = createADKUIHandler();
 * ```
 */
export function createADKUIHandler() {
  return {
    /**
     * Handle POST requests - MCP protocol
     */
    async POST(request: any): Promise<any> {
      return handleMCPRequest(request);
    },

    /**
     * Handle GET requests - Health check
     */
    async GET(request: any): Promise<any> {
      return handleHealthCheck();
    }
  };
}

/**
 * Alternative: Direct exports for users who prefer this style
 * 
 * Usage in user's app/api/mcp/route.ts:
 * ```
 * export { GET, POST } from 'adkui-nextjs/server';
 * ```
 */
export async function GET(request: any): Promise<any> {
  return handleHealthCheck();
}

export async function POST(request: any): Promise<any> {
  return handleMCPRequest(request);
}