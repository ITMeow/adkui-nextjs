# ADKUI Next.js SDK

<div align="center">

**🌐 Language / 语言**

[![English](https://img.shields.io/badge/English-Available-green?style=flat-square)](README.md) • [![中文](https://img.shields.io/badge/中文-当前-blue?style=flat-square)](README.zh-CN.md)

![ADKUI Next.js Banner](https://img.shields.io/badge/ADKUI-Next.js-0070f3?style=for-the-badge&logo=next.js&logoColor=white)

[![NPM 版本](https://img.shields.io/npm/v/adkui-nextjs?style=flat-square&color=cb0000)](https://npmjs.com/package/adkui-nextjs)
[![下载量](https://img.shields.io/npm/dm/adkui-nextjs?style=flat-square&color=009900)](https://npmjs.com/package/adkui-nextjs)
[![许可证: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)

**🚀 一行代码为 Next.js 应用集成 AI 工具**

*通过模型上下文协议 (MCP) 无缝连接您的 Next.js 组件与 ADK 智能体*

[📖 文档](#-文档) • [⚡ 快速开始](#-快速开始) • [💡 示例](#-示例) • [🛠️ API 参考](#%EF%B8%8F-api-参考) • [🤝 贡献](#-贡献)

---

</div>

## ✨ 特性

- **⚡ 零配置** - 开箱即用，合理的默认设置
- **🎯 单钩子集成** - 使用一个 `useADKUITool` 钩子定义 AI 工具  
- **🔄 自动注册** - 工具自动向 MCP 服务器注册
- **📡 实时更新** - 通过服务器发送事件实现实时 UI 同步
- **🛡️ 类型安全** - 完整的 TypeScript 支持和模式推断
- **🏗️ 生产就绪** - 为可扩展的 Next.js 应用而构建
- **🔌 MCP 兼容** - 标准模型上下文协议实现
- **🪝 React 钩子** - 地道的 React 开发体验

## 🚀 快速开始

### 安装

```bash
npm install adkui-nextjs
# 或
yarn add adkui-nextjs
# 或  
pnpm add adkui-nextjs
```

### 1. 设置 Provider

```tsx
// app/layout.tsx (App Router)
import { ADKUIProvider } from 'adkui-nextjs';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh">
      <body>
        <ADKUIProvider>
          {children}
        </ADKUIProvider>
      </body>
    </html>
  );
}
```

### 2. 定义您的第一个工具

```tsx
// components/WeatherWidget.tsx
'use client';

import { useADKUITool } from 'adkui-nextjs';
import { useState } from 'react';

export default function WeatherWidget() {
  const [weather, setWeather] = useState<string | null>(null);

  // 🎉 一个钩子就能定义并注册 AI 工具！
  useADKUITool('get_weather', {
    description: '获取指定城市的天气信息',
    parameters: {
      type: 'object',
      properties: {
        city: { type: 'string', description: '城市名称' }
      },
      required: ['city']
    },
    execute: async ({ city }) => {
      const response = await fetch(`/api/weather?city=${city}`);
      const data = await response.json();
      setWeather(`${city}：${data.temperature}°C，${data.condition}`);
      return data;
    }
  });

  return (
    <div className="weather-widget">
      {weather ? (
        <div className="weather-display">
          <h3>🌤️ 当前天气</h3>
          <p>{weather}</p>
        </div>
      ) : (
        <p>当 AI 智能体请求时，天气数据将在此处显示</p>
      )}
    </div>
  );
}
```

### 3. 创建 MCP 端点

```tsx
// app/api/mcp/route.ts
import { handleMCPRequest } from 'adkui-nextjs/server';

// 注册服务端工具
const serverTools = {
  get_weather: {
    description: '获取指定城市的天气信息',
    parameters: {
      type: 'object',
      properties: {
        city: { type: 'string', description: '城市名称' }
      },
      required: ['city']
    },
    execute: async ({ city }: { city: string }) => {
      // 您的天气 API 逻辑
      return {
        city,
        temperature: Math.floor(Math.random() * 30) + 10,
        condition: '晴朗'
      };
    }
  }
};

export async function POST(request: Request) {
  return handleMCPRequest(request, { tools: serverTools });
}

export async function GET() {
  return Response.json({ status: 'ADKUI MCP 服务器已就绪' });
}
```

### 4. 连接 ADK 智能体

```python
# Python ADK 智能体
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
    instruction="帮助用户获取天气信息",
    tools=[toolset]
)

# 现在您的 Next.js 工具可以被 AI 智能体使用了！🎉
```

就是这样！您的 AI 智能体现在可以调用您的 Next.js 工具并实时更新 UI。

## 💡 示例

### 天气仪表盘
包含实时天气更新、位置检测和精美 UI 组件的完整示例。

```bash
cd examples/weather-dashboard
npm install && npm run dev
```

**功能：**
- 🌤️ 支持多个城市的天气工具
- 📍 位置检测工具  
- 🎨 动画天气卡片
- 📡 通过 SSE 实现实时更新

[查看示例代码](./examples/weather-dashboard)

### 电商助手
具有购物车管理和产品搜索功能的 AI 购物助手。

```bash  
cd examples/ecommerce-assistant
npm install && npm run dev
```

**功能：**
- 🛒 购物车工具
- 🔍 产品搜索和筛选
- 💳 结账流程集成
- 👤 用户偏好管理

[查看示例代码](./examples/ecommerce-assistant)

## 🏗️ 架构

```mermaid
graph TB
    A[Next.js 应用] --> B[useADKUITool 钩子]
    B --> C[工具注册]
    C --> D[MCP 服务器 /api/mcp]
    D --> E[ADK 智能体]
    E --> F[工具执行]
    F --> G[通过 SSE 更新 UI]
    G --> A
    
    style A fill:#0070f3,color:#fff
    style D fill:#7c3aed,color:#fff
    style E fill:#059669,color:#fff
```

## 🛠️ API 参考

### 钩子

#### `useADKUITool(name, options)`

定义并注册一个 AI 工具。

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

监听工具执行事件。

```tsx
const useToolCallEvents: (
  toolName: string, 
  handler: (args: any, result: any) => void
) => void;
```

#### `useADKUIStats()`

获取注册统计和状态。

```tsx
const useADKUIStats: () => {
  initialized: boolean;
  totalTools: number;
  registeredTools: string[];
};
```

### 服务器函数

#### `handleMCPRequest(request, options)`

在 API 路由中处理 MCP 协议请求。

```tsx
const handleMCPRequest: (
  request: Request,
  options: {
    tools?: Record<string, ToolDefinition>;
    debug?: boolean;
  }
) => Promise<Response>;
```

## 🔧 高级用法

### 批量注册工具

```tsx
import { useADKUITools } from 'adkui-nextjs';

function Dashboard() {
  useADKUITools({
    get_weather: {
      description: '获取天气信息',
      parameters: { /* ... */ },
      execute: async ({ city }) => fetchWeather(city)
    },
    send_email: {
      description: '发送邮件通知', 
      parameters: { /* ... */ },
      execute: async ({ to, subject, body }) => sendEmail(to, subject, body)
    }
  });

  return <div>具有 AI 工具的仪表盘</div>;
}
```

### 条件工具注册

```tsx
import { useConditionalTool } from 'adkui-nextjs';

function AdminPanel({ user }) {
  useConditionalTool('admin_action', {
    description: '执行管理员操作',
    parameters: { /* ... */ },
    execute: async (args) => { /* ... */ }
  }, user?.role === 'admin');

  return <div>管理员面板</div>;
}
```

### 类型安全模式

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
    description: '类型安全的搜索',
    parameters: schema,
    execute: async ({ query, limit = 10 }) => {
      // TypeScript 推断：query: string, limit: number
      return searchResults(query, limit);
    }
  });

  return <div>类型化搜索工具</div>;
}
```

## 📚 文档

- [📖 完整文档](https://adkui.dev/docs)
- [🎯 API 参考](https://adkui.dev/api)  
- [📘 指南与教程](https://adkui.dev/guides)
- [❓ 常见问题](https://adkui.dev/faq)

## 🤝 贡献

我们欢迎贡献！请查看我们的 [贡献指南](CONTRIBUTING.md) 了解详情。

### 开发设置

```bash
# 克隆仓库
git clone https://github.com/cyberchou/adkui-nextjs.git
cd adkui-nextjs

# 安装依赖
npm install

# 开始开发
npm run dev

# 运行测试
npm test

# 构建库
npm run build
```

### 运行示例

```bash
# 启动示例应用
cd examples/weather-dashboard
npm install && npm run dev
```

## 📦 相关项目

- **[adkui-python](https://github.com/cyberchou/adkui-python)** - ADKUI 的 Python MCP 服务器
- **[ADK-Python](https://cloud.google.com/vertex-ai/generative-ai/docs/adk)** - Google 的智能体开发套件
- **[模型上下文协议](https://modelcontextprotocol.io/)** - AI 上下文集成的开放标准

## 📊 统计

![GitHub stars](https://img.shields.io/github/stars/cyberchou/adkui-nextjs?style=social)
![GitHub forks](https://img.shields.io/github/forks/cyberchou/adkui-nextjs?style=social)  
![GitHub issues](https://img.shields.io/github/issues/cyberchou/adkui-nextjs)
![GitHub pull requests](https://img.shields.io/github/issues-pr/cyberchou/adkui-nextjs)

## 📝 更新日志

查看 [CHANGELOG.md](CHANGELOG.md) 了解版本历史和更新。

## 📄 许可证

MIT 许可证。详情请查看 [LICENSE](LICENSE)。

## 💬 支持

- 🐛 [报告问题](https://github.com/cyberchou/adkui-nextjs/issues)
- 💬 [讨论区](https://github.com/cyberchou/adkui-nextjs/discussions)  
- 📧 [邮件支持](mailto:cyberchou@example.com)
- 🐦 [Twitter 更新](https://twitter.com/adkui)

---

<div align="center">

**为 AI 和 Next.js 社区倾情打造 ❤️**

*如果这个项目对您有帮助，请考虑给它一个 ⭐️*

</div>