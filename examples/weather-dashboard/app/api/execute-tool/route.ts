/**
 * Tool execution API - bridges MCP server to client-side ADKUI tools
 */

// Global tool executor registry (shared with client-side)
declare global {
  var __adkui_tool_executors: Map<string, Function> | undefined;
}

export async function POST(request: Request) {
  try {
    const { toolName, args } = await request.json();
    
    if (!toolName) {
      return Response.json(
        { success: false, error: 'Missing toolName' },
        { status: 400 }
      );
    }
    
    // Get executor from global registry
    const executor = globalThis.__adkui_tool_executors?.get(toolName);
    
    if (!executor) {
      return Response.json(
        { success: false, error: `Tool '${toolName}' not found or no executor available` },
        { status: 404 }
      );
    }
    
    try {
      const result = await executor(args);
      
      return Response.json({
        success: true,
        result,
        toolName,
        executedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error(`Tool execution error [${toolName}]:`, error);
      
      return Response.json(
        {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown execution error',
          toolName
        },
        { status: 500 }
      );
    }
    
  } catch (error) {
    console.error('Execute tool API error:', error);
    return Response.json(
      { success: false, error: 'Invalid request format' },
      { status: 400 }
    );
  }
}