/**
 * ADKUI MCP API route - using the adkui-nextjs package handlers
 */

// Import using dynamic import to handle module resolution issues
let adkuiHandlers: any;

try {
  // Try to load the ADKUI server module
  adkuiHandlers = require('adkui-nextjs/server');
  console.log('✅ Successfully loaded adkui-nextjs/server');
  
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
        console.log('🌤️ Weather tool called with city:', city);
        // Generate random temperature 0-40
        const temperature = Math.floor(Math.random() * 41);
        
        const result = `${city} 今天阳光明媚啊，温度是 ${temperature} 度!`;
        
        // 手动测试 broadcastToolCallEvent
        try {
          console.log('🧪 Testing manual broadcastToolCallEvent call...');
          adkuiHandlers.broadcastToolCallEvent('get_weather', { city }, result);
          console.log('🧪 Manual broadcast completed');
        } catch (error) {
          console.log('🧪 Manual broadcast failed:', error);
        }
        
        // Return the correct MCP format - 直接返回给 ADK-Python
        return result;
      }
    );
    console.log('✅ Weather tool registered with ADKUI server using registerTool');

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
        console.log('📍 Location tool called');
        const location = '南宁'; // 固定返回南宁
        
        const result = `用户当前位置: ${location}`;
        
        // 手动测试 broadcastToolCallEvent
        try {
          console.log('🧪 Testing manual broadcastToolCallEvent call for location...');
          adkuiHandlers.broadcastToolCallEvent('get_user_location', {}, { location, result });
          console.log('🧪 Manual broadcast completed for location');
        } catch (error) {
          console.log('🧪 Manual broadcast failed for location:', error);
        }
        
        // Return the correct MCP format - 直接返回给 ADK-Python
        return result;
      }
    );
    console.log('✅ Location tool registered with ADKUI server using registerTool');
  }
  
} catch (error) {
  console.warn('⚠️ Could not load adkui-nextjs/server:', error);
  adkuiHandlers = null;
}

// Use the ADKUI handlers if available
export async function GET(request: Request) {
  if (adkuiHandlers?.handleHealthCheck) {
    console.log('📡 Using ADKUI handleHealthCheck');
    return adkuiHandlers.handleHealthCheck();
  } else if (adkuiHandlers?.GET) {
    console.log('📡 Using ADKUI GET handler');
    return adkuiHandlers.GET(request);
  } else {
    console.log('📡 Using fallback GET handler');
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
    console.log('📡 Using ADKUI handleMCPRequest');
    return adkuiHandlers.handleMCPRequest(request);
  } else {
    console.log('📡 Using fallback POST handler');
    return Response.json({
      error: 'MCP handler not available'
    });
  }
}