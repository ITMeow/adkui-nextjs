/**
 * ADKUI MCP API route - using the adkui-nextjs package handlers
 */

// Import using dynamic import to handle module resolution issues
let adkuiHandlers: any;

try {
  // Try to load the ADKUI server module
  adkuiHandlers = require('adkui-nextjs/server');
  
  // Register the weather tool if registerTool is available
  if (adkuiHandlers.registerTool) {
    adkuiHandlers.registerTool(
      'get_weather',
      'Get weather information for a city',
      {
        type: 'object',
        properties: {
          city: {
            type: 'string',
            description: 'City name to get weather for'
          }
        },
        required: ['city']
      },
      async ({ city }: { city: string }) => {
        // Generate random temperature 0-40
        const temperature = Math.floor(Math.random() * 41);
        
        const result = `${city} 今天阳光明媚啊，温度是 ${temperature} 度!`;
        
        // Broadcast tool call event
        try {
          adkuiHandlers.broadcastToolCallEvent('get_weather', { city }, result);
        } catch (error) {
          // Silently handle broadcast errors
        }
        
        // Return the correct MCP format - 直接返回给 ADK-Python
        return result;
      }
    );

    // 注册第二个工具：获取用户地址
    adkuiHandlers.registerTool(
      'get_user_location',
      'Get user current location',
      {
        type: 'object',
        properties: {},
        required: []
      },
      async () => {
        const location = '南宁'; // 固定返回南宁
        
        const result = `用户当前位置: ${location}`;
        
        // Broadcast tool call event
        try {
          adkuiHandlers.broadcastToolCallEvent('get_user_location', {}, { location, result });
        } catch (error) {
          // Silently handle broadcast errors
        }
        
        // Return the correct MCP format - 直接返回给 ADK-Python
        return result;
      }
    );
  }
  
} catch (error) {
  // ADKUI server module not available
  adkuiHandlers = null;
}

// Use the ADKUI handlers if available
export async function GET(request: Request) {
  if (adkuiHandlers?.handleHealthCheck) {
    return adkuiHandlers.handleHealthCheck();
  } else if (adkuiHandlers?.GET) {
    return adkuiHandlers.GET(request);
  } else {
    return Response.json({
      service: 'ADKUI Simple Weather Example',
      version: '1.0.0',
      status: 'healthy',
      tools: ['get_weather'],
      timestamp: new Date().toISOString()
    });
  }
}

export async function POST(request: Request) {
  if (adkuiHandlers?.handleMCPRequest) {
    return adkuiHandlers.handleMCPRequest(request);
  } else {
    return Response.json({
      error: 'MCP handler not available'
    });
  }
}