# ADKUI Next.js SDK

<div align="center">

**🌐 Language / 语言**

[![English](https://img.shields.io/badge/English-Current-blue?style=flat-square)](README.md) • [![中文](https://img.shields.io/badge/中文-Available-green?style=flat-square)](README.zh-CN.md)

![ADKUI Next.js Banner](https://img.shields.io/badge/ADKUI-Next.js-0070f3?style=for-the-badge&logo=next.js&logoColor=white)

[![NPM Version](https://img.shields.io/npm/v/adkui-nextjs?style=flat-square&color=cb0000)](https://npmjs.com/package/adkui-nextjs)
[![Downloads](https://img.shields.io/npm/dm/adkui-nextjs?style=flat-square&color=009900)](https://npmjs.com/package/adkui-nextjs)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)

**🚀 One-line AI tool integration for Next.js applications**

*Seamlessly connect your Next.js components with ADK agents through the Model Context Protocol (MCP)*

[📖 Documentation](#-documentation) • [⚡ Quick Start](#-quick-start) • [💡 Examples](#-examples) • [🛠️ API Reference](#%EF%B8%8F-api-reference) • [🤝 Contributing](#-contributing)

---

</div>

## ✨ Features

- **⚡ Zero Configuration** - Works out of the box with sensible defaults
- **🎯 One-Hook Integration** - Define AI tools with a single `useADKUITool` hook  
- **🔄 Auto-Registration** - Tools automatically register with MCP server
- **📡 Real-time Updates** - Server-sent events for live UI synchronization
- **🛡️ Type Safety** - Full TypeScript support with schema inference
- **🏗️ Production Ready** - Built for scalable Next.js applications
- **🔌 MCP Compatible** - Standard Model Context Protocol implementation
- **🪝 React Hooks** - Idiomatic React development experience

## 🚀 Quick Start

### Installation

```bash
npm install adkui-nextjs
# or
yarn add adkui-nextjs
# or  
pnpm add adkui-nextjs
```

### 1. Setup Provider

```tsx
// app/layout.tsx (App Router)
import { ADKUIProvider } from 'adkui-nextjs';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ADKUIProvider>
          {children}
        </ADKUIProvider>
      </body>
    </html>
  );
}
```

### 2. Define Your First Tool

```tsx
// components/WeatherWidget.tsx
'use client';

import { useADKUITool } from 'adkui-nextjs';
import { useState } from 'react';

export default function WeatherWidget() {
  const [weather, setWeather] = useState<string | null>(null);

  // 🎉 One hook defines and registers the AI tool!
  useADKUITool('get_weather', {
    description: 'Get weather information for a city',
    parameters: {
      type: 'object',
      properties: {
        city: { type: 'string', description: 'City name' }
      },
      required: ['city']
    },
    execute: async ({ city }) => {
      const response = await fetch(`/api/weather?city=${city}`);
      const data = await response.json();
      setWeather(`${city}: ${data.temperature}°C, ${data.condition}`);
      return data;
    }
  });

  return (
    <div className="weather-widget">
      {weather ? (
        <div className="weather-display">
          <h3>🌤️ Current Weather</h3>
          <p>{weather}</p>
        </div>
      ) : (
        <p>Weather data will appear here when requested by an AI agent</p>
      )}
    </div>
  );
}
```

### 3. Create MCP Endpoint

```tsx
// app/api/mcp/route.ts
import { handleMCPRequest } from 'adkui-nextjs/server';

// Register server-side tools
const serverTools = {
  get_weather: {
    description: 'Get weather information for a city',
    parameters: {
      type: 'object',
      properties: {
        city: { type: 'string', description: 'City name' }
      },
      required: ['city']
    },
    execute: async ({ city }: { city: string }) => {
      // Your weather API logic here
      return {
        city,
        temperature: Math.floor(Math.random() * 30) + 10,
        condition: 'Sunny'
      };
    }
  }
};

export async function POST(request: Request) {
  return handleMCPRequest(request, { tools: serverTools });
}

export async function GET() {
  return Response.json({ status: 'ADKUI MCP Server Ready' });
}
```

### 4. Connect with ADK Agent

```python
# Python ADK Agent
from adk.agents.llm_agent import LlmAgent
from adk.tools.mcp_tool.mcp_toolset import MCPToolset
from adk.tools.mcp_tool.mcp_session_manager import StreamableHTTPConnectionParams

toolset = MCPToolset(
    connection_params=StreamableHTTPConnectionParams(
        url="http://localhost:3000/api/mcp"
    )
)

agent = LlmAgent(
    model="gemini-2.0-flash",
    name="weather_agent", 
    instruction="Help users get weather information",
    tools=[toolset]
)

# Now your Next.js tools are available to the AI agent! 🎉
```

That's it! Your AI agent can now call your Next.js tools and update the UI in real-time.

## 💡 Examples

### Weather Dashboard
Complete example with real-time weather updates, location detection, and beautiful UI components.

```bash
cd examples/weather-dashboard
npm install && npm run dev
```

**Features:**
- 🌤️ Weather tool with multiple cities
- 📍 Location detection tool  
- 🎨 Animated weather cards
- 📡 Real-time updates via SSE

[View Example Code](./examples/weather-dashboard)

### E-commerce Assistant
AI-powered shopping assistant with cart management and product search.

```bash  
cd examples/ecommerce-assistant
npm install && npm run dev
```

**Features:**
- 🛒 Shopping cart tools
- 🔍 Product search and filtering
- 💳 Checkout process integration
- 👤 User preferences management

[View Example Code](./examples/ecommerce-assistant)

## 🏗️ Architecture

```mermaid
graph TB
    A[Next.js App] --> B[useADKUITool Hook]
    B --> C[Tool Registration]
    C --> D[MCP Server /api/mcp]
    D --> E[ADK Agent]
    E --> F[Tool Execution]
    F --> G[UI Update via SSE]
    G --> A
    
    style A fill:#0070f3,color:#fff
    style D fill:#7c3aed,color:#fff
    style E fill:#059669,color:#fff
```

## 🛠️ API Reference

### Hooks

#### `useADKUITool(name, options)`

Define and register an AI tool.

```tsx
const useADKUITool: (
  name: string,
  options: {
    description: string;
    parameters: JSONSchema;
    execute: (args: any) => Promise<any>;
    deps?: any[];
  }
) => void;
```

#### `useToolCallEvents(toolName, handler)`

Listen for tool execution events.

```tsx
const useToolCallEvents: (
  toolName: string, 
  handler: (args: any, result: any) => void
) => void;
```

#### `useADKUIStats()`

Get registration statistics and status.

```tsx
const useADKUIStats: () => {
  initialized: boolean;
  totalTools: number;
  registeredTools: string[];
};
```

### Server Functions

#### `handleMCPRequest(request, options)`

Handle MCP protocol requests in API routes.

```tsx
const handleMCPRequest: (
  request: Request,
  options: {
    tools?: Record<string, ToolDefinition>;
    debug?: boolean;
  }
) => Promise<Response>;
```

## 🔧 Advanced Usage

### Multiple Tools Registration

```tsx
import { useADKUITools } from 'adkui-nextjs';

function Dashboard() {
  useADKUITools({
    get_weather: {
      description: 'Get weather information',
      parameters: { /* ... */ },
      execute: async ({ city }) => fetchWeather(city)
    },
    send_email: {
      description: 'Send email notification', 
      parameters: { /* ... */ },
      execute: async ({ to, subject, body }) => sendEmail(to, subject, body)
    }
  });

  return <div>Dashboard with AI tools</div>;
}
```

### Conditional Tool Registration

```tsx
import { useConditionalTool } from 'adkui-nextjs';

function AdminPanel({ user }) {
  useConditionalTool('admin_action', {
    description: 'Perform admin action',
    parameters: { /* ... */ },
    execute: async (args) => { /* ... */ }
  }, user?.role === 'admin');

  return <div>Admin Panel</div>;
}
```

### Type-Safe Schemas

```tsx
import { useToolSchema } from 'adkui-nextjs';

function TypedTool() {
  const schema = useToolSchema({
    type: 'object',
    properties: {
      query: { type: 'string' },
      limit: { type: 'number', default: 10 }
    },
    required: ['query']
  });

  useADKUITool('search', {
    description: 'Search with type safety',
    parameters: schema,
    execute: async ({ query, limit = 10 }) => {
      // TypeScript infers: query: string, limit: number
      return searchResults(query, limit);
    }
  });

  return <div>Typed search tool</div>;
}
```

## 📚 Documentation

- [📖 Full Documentation](https://adkui.dev/docs)
- [🎯 API Reference](https://adkui.dev/api)  
- [📘 Guides & Tutorials](https://adkui.dev/guides)
- [❓ FAQ](https://adkui.dev/faq)

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Setup

```bash
# Clone the repository
git clone https://github.com/cyberchou/adkui-nextjs.git
cd adkui-nextjs

# Install dependencies
npm install

# Start development
npm run dev

# Run tests
npm test

# Build library
npm run build
```

### Running Examples

```bash
# Start example applications
cd examples/weather-dashboard
npm install && npm run dev
```

## 📦 Related Projects

- **[adkui-python](https://github.com/cyberchou/adkui-python)** - Python MCP server for ADKUI
- **[ADK-Python](https://cloud.google.com/vertex-ai/generative-ai/docs/adk)** - Google's Agent Development Kit
- **[Model Context Protocol](https://modelcontextprotocol.io/)** - Open standard for AI context integration

## 📊 Stats

![GitHub stars](https://img.shields.io/github/stars/cyberchou/adkui-nextjs?style=social)
![GitHub forks](https://img.shields.io/github/forks/cyberchou/adkui-nextjs?style=social)  
![GitHub issues](https://img.shields.io/github/issues/cyberchou/adkui-nextjs)
![GitHub pull requests](https://img.shields.io/github/issues-pr/cyberchou/adkui-nextjs)

## 📝 Changelog

See [CHANGELOG.md](CHANGELOG.md) for version history and updates.

## 📄 License

MIT License. See [LICENSE](LICENSE) for details.

## 💬 Support

- 🐛 [Report Issues](https://github.com/cyberchou/adkui-nextjs/issues)
- 💬 [Discussions](https://github.com/cyberchou/adkui-nextjs/discussions)  
- 📧 [Email Support](mailto:cyberchou@example.com)
- 🐦 [Twitter Updates](https://twitter.com/adkui)

---

<div align="center">

**Built with ❤️ for the AI & Next.js community**

*If this project helped you, please consider giving it a ⭐*

</div>