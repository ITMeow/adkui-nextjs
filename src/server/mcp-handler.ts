/**
 * ADKUI MCP Handler - Core MCP server implementation
 * This handles all MCP protocol logic internally, so users don't need to implement it
 */

import { broadcastToolCallEvent } from './events-handler';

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

export interface ToolExecutor {
  execute: (args: any) => Promise<any> | any;
  description: string;
  parameters: any;
}

// Global registries (in production, this might use Redis or database)
const toolRegistry = new Map<string, any>();
const toolExecutors = new Map<string, ToolExecutor>();

// Built-in tool executors
const builtInToolExecutors = new Map<string, Function>();

// Task storage for built-in task management tools
const taskStorage: Array<{
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
}> = [];

// Initialize built-in tools
function initializeBuiltInTools() {
  // Test tool
  builtInToolExecutors.set('test_tool', async (args: { name: string }) => {
    const message = `Hello ${args.name}! This tool is working correctly.`;
    return {
      success: true,
      message,
      timestamp: new Date().toISOString()
    };
  });

  // Weather tool
  builtInToolExecutors.set('weather_tool', async (args: { city: string; units?: string }) => {
    const { city, units = 'celsius' } = args;
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock weather data
    const conditions = ['Sunny', 'Cloudy', 'Rainy', 'Snowy'];
    const mockWeather = {
      city: city,
      temperature: units === 'fahrenheit' ? 72 : 22,
      condition: conditions[Math.floor(Math.random() * conditions.length)],
      humidity: Math.floor(Math.random() * 40) + 40,
      windSpeed: Math.floor(Math.random() * 20) + 5
    };
    
    return {
      success: true,
      city: mockWeather.city,
      temperature: mockWeather.temperature,
      condition: mockWeather.condition,
      humidity: mockWeather.humidity,
      windSpeed: mockWeather.windSpeed,
      units: units,
      message: `Weather information for ${city} retrieved`
    };
  });

  // Add task tool
  builtInToolExecutors.set('add_task', async (args: { 
    title: string; 
    description?: string; 
    priority?: 'low' | 'medium' | 'high' 
  }) => {
    const { title, description, priority = 'medium' } = args;
    
    const newTask = {
      id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title,
      description,
      completed: false,
      priority,
      createdAt: new Date().toISOString()
    };
    
    taskStorage.push(newTask);
    
    return {
      success: true,
      taskId: newTask.id,
      message: `Task "${title}" added successfully with ${priority} priority`,
      task: newTask
    };
  });

  // Complete task tool
  builtInToolExecutors.set('complete_task', async (args: { title: string }) => {
    const { title } = args;
    
    const matchingTasks = taskStorage.filter(task => 
      task.title.toLowerCase().includes(title.toLowerCase()) && !task.completed
    );
    
    if (matchingTasks.length === 0) {
      throw new Error(`No incomplete tasks found matching "${title}"`);
    }
    
    if (matchingTasks.length > 1) {
      return {
        success: false,
        message: `Multiple tasks found matching "${title}". Please be more specific.`,
        matchingTasks: matchingTasks.map(t => ({ id: t.id, title: t.title }))
      };
    }
    
    const task = matchingTasks[0];
    task.completed = true;
    
    return {
      success: true,
      message: `Task "${task.title}" marked as completed`,
      completedTask: task
    };
  });

  // List tasks tool
  builtInToolExecutors.set('list_tasks', async (args: { 
    status?: 'all' | 'completed' | 'incomplete'; 
    priority?: 'low' | 'medium' | 'high' 
  } = {}) => {
    const { status = 'all', priority } = args;
    
    let filteredTasks = [...taskStorage];
    
    if (status === 'completed') {
      filteredTasks = filteredTasks.filter(t => t.completed);
    } else if (status === 'incomplete') {
      filteredTasks = filteredTasks.filter(t => !t.completed);
    }
    
    if (priority) {
      filteredTasks = filteredTasks.filter(t => t.priority === priority);
    }
    
    const summary = {
      total: taskStorage.length,
      completed: taskStorage.filter(t => t.completed).length,
      incomplete: taskStorage.filter(t => !t.completed).length,
      byPriority: {
        high: taskStorage.filter(t => t.priority === 'high').length,
        medium: taskStorage.filter(t => t.priority === 'medium').length,
        low: taskStorage.filter(t => t.priority === 'low').length
      }
    };
    
    return {
      success: true,
      tasks: filteredTasks,
      summary,
      message: `Found ${filteredTasks.length} tasks matching your criteria`
    };
  });
}

// Initialize built-in tools when module loads
initializeBuiltInTools();

/**
 * Main MCP request handler - handles all MCP JSON-RPC requests
 */
export async function handleMCPRequest(request: any): Promise<any> {
  try {
    const body = await request.json();
    
    // Handle MCP JSON-RPC 2.0 protocol
    if (body.jsonrpc === '2.0') {
      const { id, method, params } = body;
      
      // Handle notifications (no response needed)  
      if (id === null || id === undefined) {
        switch (method) {
          case 'notifications/initialized':
            return new NextResponse(null, { status: 204 });
          default:
            return new NextResponse(null, { status: 204 });
        }
      }
      
      // Handle requests (response required)
      switch (method) {
        case 'initialize':
          return NextResponse.json({
            jsonrpc: '2.0',
            id,
            result: {
              protocolVersion: '2024-11-05',
              capabilities: {
                tools: {
                  listChanged: true
                }
              },
              serverInfo: {
                name: 'ADKUI Next.js MCP Server',
                version: '2.0.0'
              }
            }
          });

        case 'tools/list':
          const tools = Array.from(toolRegistry.values()).map(tool => ({
            name: tool.name,
            description: tool.description,
            inputSchema: tool.inputSchema
          }));
          
          return NextResponse.json({
            jsonrpc: '2.0',
            id,
            result: { tools }
          });

        case 'tools/call':
          return await handleToolCall(id, params);

        default:
          return NextResponse.json({
            jsonrpc: '2.0',
            id,
            error: {
              code: -32601,
              message: `Method '${method}' not found`
            }
          });
      }
    }
    
    // Handle tool registration from frontend components
    if (body.type === 'register_tool') {
      return await handleToolRegistration(body);
    }
    
    return NextResponse.json({ 
      error: 'Invalid request format' 
    }, { status: 400 });
    
  } catch (error) {
    console.error('MCP Handler Error:', error);
    return NextResponse.json({ 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}

/**
 * Handle tool execution according to MCP specification
 */
async function handleToolCall(id: string | number, params: any): Promise<any> {
  try {
    const { name: toolName, arguments: toolArgs } = params;
    
    const executor = toolExecutors.get(toolName);
    if (!executor) {
      return NextResponse.json({
        jsonrpc: '2.0',
        id,
        error: {
          code: -32601,
          message: `Tool '${toolName}' not found`
        }
      });
    }
    
    try {
      // Execute the tool
      const result = await executor.execute(toolArgs);
      
      // Broadcast tool call event to SSE clients for real-time UI updates
      try {
        broadcastToolCallEvent(toolName, toolArgs, result);
      } catch (eventError) {
        // Don't fail the tool call if event broadcasting fails
        console.warn('Failed to broadcast tool call event:', eventError);
      }
      
      // Format result according to MCP specification
      let responseText: string;
      if (typeof result === 'object' && result !== null) {
        responseText = JSON.stringify(result, null, 2);
      } else {
        responseText = String(result);
      }
      
      return NextResponse.json({
        jsonrpc: '2.0',
        id,
        result: {
          content: [
            {
              type: 'text',
              text: responseText
            }
          ]
        }
      });
      
    } catch (executionError) {
      // Tool execution error - return as JSON-RPC 2.0 error
      return NextResponse.json({
        jsonrpc: '2.0',
        id,
        error: {
          code: -32603,
          message: `Tool execution failed: ${executionError instanceof Error ? executionError.message : String(executionError)}`
        }
      });
    }
    
  } catch (error) {
    return NextResponse.json({
      jsonrpc: '2.0',
      id,
      error: {
        code: -32603,
        message: `Internal error: ${error instanceof Error ? error.message : String(error)}`
      }
    });
  }
}

/**
 * Handle tool registration from frontend components
 */
async function handleToolRegistration(body: any): Promise<any> {
  try {
    const { name, description, parameters, toolType } = body;
    
    // Register tool definition
    toolRegistry.set(name, {
      name,
      description,
      inputSchema: parameters,
      toolType: toolType || 'custom'
    });
    
    // For built-in tools, register the executor
    if (toolType && builtInToolExecutors.has(toolType)) {
      const executor = builtInToolExecutors.get(toolType);
      if (executor) {
        toolExecutors.set(name, {
          execute: executor as any,
          description,
          parameters
        });
      }
    }
    
    return NextResponse.json({
      success: true,
      message: `Tool '${name}' registered successfully`,
      totalTools: toolRegistry.size
    });
    
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}

/**
 * Register a tool programmatically (for server-side registration)
 */
export function registerTool(
  name: string, 
  description: string, 
  parameters: any, 
  executor: (args: any) => Promise<any> | any
): void {
  toolRegistry.set(name, {
    name,
    description,
    inputSchema: parameters
  });
  
  toolExecutors.set(name, {
    execute: executor,
    description,
    parameters
  });
}

/**
 * Get health status and tool statistics
 */
export function getServerStatus() {
  return {
    service: 'ADKUI Next.js MCP Server',
    version: '2.0.0',
    protocol: 'MCP JSON-RPC 2.0',
    status: 'healthy',
    tools: toolRegistry.size,
    registeredTools: Array.from(toolRegistry.keys())
  };
}

/**
 * Handle GET requests for health check
 */
export function handleHealthCheck(): any {
  return NextResponse.json(getServerStatus());
}