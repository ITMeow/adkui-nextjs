# Weather Dashboard Example

A comprehensive example showcasing the ADKUI Next.js SDK with real-time weather tools and location detection.

## 🌤️ Features

- **Real-time Weather Updates**: Get weather information for any city
- **Location Detection**: Automatically detect user location
- **Beautiful UI**: Animated weather and location cards
- **Server-Sent Events**: Live updates when AI agents call tools
- **MCP Integration**: Full Model Context Protocol implementation

## 🚀 Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

3. **Open your browser**: Navigate to `http://localhost:3000`

4. **Connect an ADK agent**: Use the MCP endpoint at `http://localhost:3000/api/mcp`

## 🛠️ Available Tools

### `get_weather`
Get weather information for a specified city.

**Parameters:**
- `city` (string, required): The city name

**Example Usage:**
```python
# ADK Python agent
agent.execute("What's the weather like in Beijing?")
```

### `get_user_location`
Get the user's current location.

**Parameters:**
- None

**Example Usage:**
```python
# ADK Python agent  
agent.execute("Where am I located?")
```

## 🔧 Technical Implementation

### MCP Server Endpoint
The example implements a full MCP server at `/api/mcp/route.ts` that handles:
- Tool discovery
- Tool execution
- Health checks
- Error handling

### Real-time UI Updates
Uses Server-Sent Events (SSE) to automatically update the UI when tools are called:
- Weather cards appear when `get_weather` is called
- Location cards appear when `get_user_location` is called

### Tool Registration
Tools are registered both on the server (for MCP) and client (for UI updates):

```tsx
// Client-side for UI updates
useToolCallEvent('get_weather', (args, result) => {
  const { city } = args;
  setWeather({ city, temperature: Math.random() * 30 });
});
```

## 📁 File Structure

```
weather-dashboard/
├── app/
│   ├── api/
│   │   ├── mcp/route.ts          # MCP server endpoint
│   │   ├── tool-events/route.ts  # SSE endpoint
│   │   └── weather/              # Weather API mock
│   ├── layout.tsx                # App layout with ADKUI provider
│   └── page.tsx                  # Main weather dashboard
├── components/
│   └── ClientProvider.tsx        # Client-side provider wrapper
├── package.json
└── README.md
```

## 🧪 Testing

1. **Local Testing**: Use the "模拟天气调用" and "模拟位置调用" buttons
2. **ADK Agent Testing**: Connect a Python ADK agent to `http://localhost:3000/api/mcp`
3. **MCP Testing**: Send direct MCP requests to test the protocol

## 📖 Learn More

- [ADKUI Next.js SDK Documentation](../../README.md)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [ADK Python Documentation](https://cloud.google.com/vertex-ai/generative-ai/docs/adk)

## 🐛 Troubleshooting

**Tools not appearing?**
- Check that the MCP server is running on `/api/mcp`
- Verify your ADK agent is connecting to the correct URL
- Check the browser console for any registration errors

**UI not updating?**
- Ensure Server-Sent Events are enabled
- Check the `/api/tool-events` endpoint is accessible
- Verify tools are being called successfully

## 📄 License

This example is part of the ADKUI Next.js SDK and is licensed under the MIT License.