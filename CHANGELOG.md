# Changelog

All notable changes to the ADKUI Next.js SDK will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2024-01-XX

### 🚀 Added
- **Complete MCP Integration**: Full Model Context Protocol implementation for ADK agents
- **Simple API**: New `ADKUIProvider` and `useADKUITool` for one-line tool integration
- **Real-time Updates**: Server-sent events for live UI synchronization when tools are called
- **TypeScript Support**: Full type safety with schema inference
- **Built-in Tools**: Common tools like weather and task management
- **Advanced Hooks**: `useADKUITools`, `useConditionalTool`, `useToolSchema`
- **Event System**: `useToolCallEvents` for monitoring tool executions
- **Example Applications**: Weather dashboard showcasing all features

### 🛠️ Server Integration
- **MCP Handler**: Complete MCP server implementation in `/api/mcp`
- **Tool Execution**: Automatic tool discovery and execution
- **Health Checks**: Built-in health monitoring for MCP endpoints
- **Error Handling**: Comprehensive error handling with proper HTTP responses

### 📚 Documentation
- **Professional README**: Comprehensive documentation with examples
- **API Reference**: Complete TypeScript API documentation
- **Examples**: Working examples with step-by-step guides
- **Contributing Guide**: Detailed contribution guidelines

### 🏗️ Architecture
- **Modular Design**: Separate client and server components
- **Provider Pattern**: React context for state management
- **Hook-based API**: Idiomatic React development experience
- **JSON Schema**: Standard schema validation for tool parameters

### 🔧 Developer Experience
- **Zero Configuration**: Works out of the box with sensible defaults
- **Hot Reloading**: Full development mode support
- **Testing**: Jest test suite with comprehensive coverage
- **Linting**: ESLint configuration for code quality

## [1.0.0] - 2023-XX-XX

### 🎉 Initial Release
- Basic Next.js tool integration
- Simple hook-based API
- MCP protocol support (basic)
- TypeScript definitions

---

## Upcoming Features

### 🔮 Planned for v2.1.0
- **Authentication**: Built-in auth support for secured tools
- **Caching**: Tool result caching for performance
- **Middleware**: Plugin system for custom tool processing
- **More Examples**: E-commerce, dashboard, and chat examples

### 🎯 Roadmap
- **React Native**: Mobile app support
- **Electron**: Desktop application integration
- **Plugin Ecosystem**: Community-driven tool library
- **Visual Editor**: No-code tool creation interface

---

## Migration Guides

### Migrating from v1.x to v2.x

**Breaking Changes:**
- `ADKUIProvider` now uses simplified configuration
- Tool registration is automatic (no manual registration needed)
- Server endpoints moved to `/api/mcp` (was `/api/adkui`)

**Migration Steps:**

1. **Update Provider**:
   ```tsx
   // Before (v1.x)
   <ADKUIProvider config={{ server: 'http://localhost:8000', autoRegister: false }}>
   
   // After (v2.x)
   <ADKUIProvider>
   ```

2. **Update Tool Definitions**:
   ```tsx
   // Before (v1.x)
   const tool = useADKUITool('get_weather', config);
   registerTool(tool);
   
   // After (v2.x)
   useADKUITool('get_weather', config); // Auto-registers
   ```

3. **Update API Routes**:
   ```tsx
   // Before (v1.x)
   // pages/api/adkui/[tool].ts
   
   // After (v2.x)
   // app/api/mcp/route.ts
   ```

**Full migration guide available at:** [Migration Guide](docs/MIGRATION.md)

---

*For more details on any release, please see the corresponding GitHub release notes.*