/**
 * Built-in ADKUI Tools
 * These provide simple interfaces for common functionality
 */

/**
 * Built-in tool types that work out of the box
 */
export type BuiltInToolType = 
  | 'test_tool'
  | 'weather_tool' 
  | 'add_task'
  | 'complete_task'
  | 'list_tasks';

/**
 * Tool parameter schemas for built-in tools
 */
export const BuiltInToolSchemas = {
  test_tool: {
    type: 'object',
    properties: {
      name: { type: 'string', description: 'Name to greet' }
    },
    required: ['name']
  },

  weather_tool: {
    type: 'object', 
    properties: {
      city: { type: 'string', description: 'City name (e.g., "London", "Tokyo")' },
      units: { 
        type: 'string', 
        enum: ['celsius', 'fahrenheit'], 
        default: 'celsius',
        description: 'Temperature units' 
      }
    },
    required: ['city']
  },

  add_task: {
    type: 'object',
    properties: {
      title: { type: 'string', description: 'Task title' },
      description: { type: 'string', description: 'Task description (optional)' },
      priority: {
        type: 'string',
        enum: ['low', 'medium', 'high'],
        default: 'medium',
        description: 'Task priority level'
      }
    },
    required: ['title']
  },

  complete_task: {
    type: 'object',
    properties: {
      title: { type: 'string', description: 'Task title or partial title to complete' }
    },
    required: ['title'] 
  },

  list_tasks: {
    type: 'object',
    properties: {
      status: {
        type: 'string',
        enum: ['all', 'completed', 'incomplete'],
        default: 'all',
        description: 'Filter by completion status'
      },
      priority: {
        type: 'string',
        enum: ['low', 'medium', 'high'],
        description: 'Filter by priority level'
      }
    }
  }
} as const;

/**
 * Built-in tool descriptions
 */
export const BuiltInToolDescriptions = {
  test_tool: 'A simple test tool that returns a greeting message',
  weather_tool: 'Get weather information for a city and display in UI',
  add_task: 'Add a new task to the task list with title, description and priority',
  complete_task: 'Mark a task as completed by title or partial title match',
  list_tasks: 'Get all tasks or filter by completion status and priority'
} as const;

/**
 * Helper function to create a built-in tool configuration
 */
export function createBuiltInTool(
  toolType: BuiltInToolType,
  customDescription?: string
) {
  return {
    toolType,
    description: customDescription || BuiltInToolDescriptions[toolType],
    parameters: BuiltInToolSchemas[toolType]
  };
}

/**
 * Pre-configured tool configurations for common use cases
 */
export const CommonTools = {
  testTool: () => createBuiltInTool('test_tool'),
  weatherTool: () => createBuiltInTool('weather_tool'), 
  taskTools: () => ({
    addTask: createBuiltInTool('add_task'),
    completeTask: createBuiltInTool('complete_task'),
    listTasks: createBuiltInTool('list_tasks')
  })
};

/**
 * Export types for TypeScript users
 */
export type WeatherToolArgs = { city: string; units?: 'celsius' | 'fahrenheit' };
export type TestToolArgs = { name: string };
export type AddTaskArgs = { title: string; description?: string; priority?: 'low' | 'medium' | 'high' };
export type CompleteTaskArgs = { title: string };
export type ListTasksArgs = { status?: 'all' | 'completed' | 'incomplete'; priority?: 'low' | 'medium' | 'high' };