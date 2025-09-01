/**
 * ADKUI Built-in Events Handler - Server-Sent Events for tool call notifications
 * This provides a ready-to-use SSE endpoint that users can easily integrate
 */

// Import Next.js types conditionally for builds
let NextResponse: any;

try {
  const nextServer = require('next/server');
  NextResponse = nextServer.NextResponse;
} catch (e) {
  NextResponse = { json: () => ({}) } as any;
}

// Global SSE controllers registry for multiple connections
// Use globalThis to ensure singleton across module imports
if (!(globalThis as any).__adkui_sse_controllers) {
  (globalThis as any).__adkui_sse_controllers = new Set<ReadableStreamDefaultController<Uint8Array>>();
}
const sseControllers = (globalThis as any).__adkui_sse_controllers;

/**
 * Create SSE handler for tool call events
 * Users can import this in their /api/tool-events/route.ts
 */
export function createToolEventsHandler() {
  return async function GET() {
    const encoder = new TextEncoder();
    
    let controller: ReadableStreamDefaultController<Uint8Array> | null = null;
    
    const stream = new ReadableStream({
      start(streamController) {
        controller = streamController;
        
        // Add to global registry
        sseControllers.add(controller);
        
        // Send initial connection event
        const data = `data: ${JSON.stringify({ 
          type: 'connected', 
          timestamp: new Date().toISOString() 
        })}\n\n`;
        controller.enqueue(encoder.encode(data));
      },
      cancel() {
        // Clean up when client disconnects
        if (controller) {
          sseControllers.delete(controller);
        }
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Cache-Control'
      }
    });
  };
}

/**
 * Broadcast tool call event to all connected SSE clients
 * This is called automatically from the MCP handler when tools are executed
 */
export function broadcastToolCallEvent(
  toolName: string,
  args: any,
  result: any
): void {
  console.log(`🔥 ADKUI: Broadcasting tool call event for ${toolName}, connected clients: ${sseControllers.size}`);
  
  const eventData = {
    type: 'tool_call',
    toolName,
    args,
    result,
    timestamp: new Date().toISOString()
  };

  const encoder = new TextEncoder();
  const data = `data: ${JSON.stringify(eventData)}\n\n`;
  const encodedData = encoder.encode(data);

  console.log(`🔥 ADKUI: Event data:`, eventData);

  // Broadcast to all connected clients
  const deadControllers: ReadableStreamDefaultController<Uint8Array>[] = [];
  
  sseControllers.forEach((controller: ReadableStreamDefaultController<Uint8Array>) => {
    try {
      console.log(`🔥 ADKUI: Sending event to client controller`);
      controller.enqueue(encodedData);
    } catch (error) {
      console.log(`🔥 ADKUI: Failed to send to controller:`, error);
      // Controller is closed, mark for removal
      deadControllers.push(controller);
    }
  });

  // Clean up dead controllers
  deadControllers.forEach(deadController => {
    sseControllers.delete(deadController);
  });
  
  console.log(`🔥 ADKUI: Broadcast completed, active clients: ${sseControllers.size}`);
}

/**
 * Get current SSE connection status
 */
export function getSSEStatus() {
  return {
    connectedClients: sseControllers.size,
    isActive: sseControllers.size > 0
  };
}