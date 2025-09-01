/**
 * @jest-environment jsdom
 */

import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import { ADKUIProvider, useADKUITool, useADKUIStats } from '../src';

// Mock axios
jest.mock('axios', () => ({
  create: jest.fn(() => ({
    get: jest.fn().mockResolvedValue({ data: { success: true } }),
    post: jest.fn().mockResolvedValue({ 
      data: { 
        success: true, 
        registered_tools: ['test_tool'],
        total_tools: 1
      } 
    }),
  })),
}));

// Test component that uses ADKUI tools
function TestComponent() {
  const [result, setResult] = React.useState<string>('');
  const stats = useADKUIStats();
  
  const testTool = useADKUITool('test_tool', {
    description: 'A test tool for unit testing',
    parameters: {
      type: 'object',
      properties: {
        message: { type: 'string', description: 'Test message' }
      },
      required: ['message']
    },
    execute: async ({ message }) => {
      setResult(message);
      return { success: true, message: `Processed: ${message}` };
    }
  });

  return (
    <div>
      <div data-testid="stats">
        Initialized: {stats.initialized ? 'yes' : 'no'}
        Tools: {stats.totalTools}
      </div>
      <div data-testid="result">{result}</div>
      <button 
        onClick={() => testTool({ message: 'Hello World!' })}
        data-testid="execute-tool"
      >
        Execute Tool
      </button>
    </div>
  );
}

describe('useADKUITool', () => {
  it('should register tool and show in stats', async () => {
    render(
      <ADKUIProvider config={{ mcpServer: 'http://localhost:8000', debug: false }}>
        <TestComponent />
      </ADKUIProvider>
    );

    // Wait for initialization
    await waitFor(() => {
      expect(screen.getByTestId('stats')).toHaveTextContent('Initialized: yes');
    });

    // Check that tool is registered
    await waitFor(() => {
      expect(screen.getByTestId('stats')).toHaveTextContent('Tools: 1');
    });
  });

  it('should execute tool and update component state', async () => {
    render(
      <ADKUIProvider config={{ mcpServer: 'http://localhost:8000', debug: false }}>
        <TestComponent />
      </ADKUIProvider>
    );

    // Wait for initialization
    await waitFor(() => {
      expect(screen.getByTestId('stats')).toHaveTextContent('Initialized: yes');
    });

    // Execute tool
    const executeButton = screen.getByTestId('execute-tool');
    await act(async () => {
      executeButton.click();
    });

    // Check result
    await waitFor(() => {
      expect(screen.getByTestId('result')).toHaveTextContent('Hello World!');
    });
  });

  it('should handle tool execution errors', async () => {
    function ErrorTestComponent() {
      const errorTool = useADKUITool('error_tool', {
        description: 'A tool that throws an error',
        parameters: {
          type: 'object',
          properties: {}
        },
        execute: async () => {
          throw new Error('Test error');
        }
      });

      const handleClick = async () => {
        try {
          await errorTool({});
        } catch (error) {
          // Error is handled by the component
        }
      };

      return (
        <button onClick={handleClick} data-testid="error-tool">
          Error Tool
        </button>
      );
    }

    const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

    render(
      <ADKUIProvider config={{ mcpServer: 'http://localhost:8000', debug: false }}>
        <ErrorTestComponent />
      </ADKUIProvider>
    );

    // Wait for initialization
    await waitFor(() => {
      expect(screen.getByTestId('error-tool')).toBeInTheDocument();
    });

    // Execute error tool
    const errorButton = screen.getByTestId('error-tool');
    await act(async () => {
      errorButton.click();
    });

    // Should log error
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('ADKUI tool execution error [error_tool]'),
      expect.any(Error)
    );

    consoleSpy.mockRestore();
  });
});

describe('ADKUIProvider', () => {
  it('should throw error when hooks used outside provider', () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

    function ComponentWithoutProvider() {
      useADKUITool('test', {
        description: 'test',
        parameters: { type: 'object', properties: {} },
        execute: async () => {}
      });
      return null;
    }

    expect(() => {
      render(<ComponentWithoutProvider />);
    }).toThrow('useADKUI must be used within an ADKUIProvider');

    consoleSpy.mockRestore();
  });

  it('should initialize with correct config', async () => {
    function ConfigTestComponent() {
      const stats = useADKUIStats();
      return (
        <div data-testid="config">
          Server: {stats.serverUrl}
        </div>
      );
    }

    render(
      <ADKUIProvider config={{ mcpServer: 'http://test-server:9000' }}>
        <ConfigTestComponent />
      </ADKUIProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('config')).toHaveTextContent('Server: http://test-server:9000');
    });
  });
});