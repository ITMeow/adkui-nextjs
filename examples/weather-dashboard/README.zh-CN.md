# 天气仪表盘示例

展示 ADKUI Next.js SDK 实时天气工具和位置检测功能的综合示例。

## 🌤️ 功能特性

- **实时天气更新**: 获取任意城市的天气信息
- **位置检测**: 自动检测用户位置
- **精美界面**: 动画天气和位置卡片
- **服务器推送事件**: AI 智能体调用工具时实时更新
- **MCP 集成**: 完整的模型上下文协议实现

## 🚀 快速开始

1. **安装依赖**:
   ```bash
   npm install
   ```

2. **启动开发服务器**:
   ```bash
   npm run dev
   ```

3. **打开浏览器**: 访问 `http://localhost:3000`

4. **连接 ADK 智能体**: 使用 MCP 端点 `http://localhost:3000/api/mcp`

## 🛠️ 可用工具

### `get_weather`
获取指定城市的天气信息。

**参数:**
- `city` (字符串，必需): 城市名称

**使用示例:**
```python
# ADK Python 智能体
agent.execute("北京的天气怎么样？")
```

### `get_user_location`
获取用户当前位置。

**参数:**
- 无

**使用示例:**
```python
# ADK Python 智能体
agent.execute("我在哪里？")
```

## 🔧 技术实现

### MCP 服务器端点
示例在 `/api/mcp/route.ts` 实现了完整的 MCP 服务器，处理：
- 工具发现
- 工具执行
- 健康检查
- 错误处理

### 实时界面更新
使用服务器推送事件 (SSE) 在工具被调用时自动更新界面：
- 调用 `get_weather` 时显示天气卡片
- 调用 `get_user_location` 时显示位置卡片

### 工具注册
工具在服务器端（用于 MCP）和客户端（用于界面更新）都有注册：

```tsx
// 客户端，用于界面更新
useToolCallEvent('get_weather', (args, result) => {
  const { city } = args;
  setWeather({ city, temperature: Math.random() * 30 });
});
```

## 📁 文件结构

```
weather-dashboard/
├── app/
│   ├── api/
│   │   ├── mcp/route.ts          # MCP 服务器端点
│   │   ├── tool-events/route.ts  # SSE 端点
│   │   └── weather/              # 天气 API 模拟
│   ├── layout.tsx                # 带有 ADKUI provider 的应用布局
│   └── page.tsx                  # 主要天气仪表盘
├── components/
│   └── ClientProvider.tsx        # 客户端 provider 包装器
├── package.json
└── README.md
```

## 🧪 测试

1. **本地测试**: 使用"模拟天气调用"和"模拟位置调用"按钮
2. **ADK 智能体测试**: 将 Python ADK 智能体连接到 `http://localhost:3000/api/mcp`
3. **MCP 测试**: 发送直接的 MCP 请求来测试协议

## 📖 了解更多

- [ADKUI Next.js SDK 文档](../../README.zh-CN.md)
- [模型上下文协议](https://modelcontextprotocol.io/)
- [ADK Python 文档](https://cloud.google.com/vertex-ai/generative-ai/docs/adk)

## 🐛 故障排除

**工具没有出现？**
- 检查 MCP 服务器是否在 `/api/mcp` 上运行
- 验证您的 ADK 智能体是否连接到正确的 URL
- 检查浏览器控制台是否有注册错误

**界面没有更新？**
- 确保服务器推送事件已启用
- 检查 `/api/tool-events` 端点是否可访问
- 验证工具是否被成功调用

## 📄 许可证

此示例是 ADKUI Next.js SDK 的一部分，采用 MIT 许可证授权。