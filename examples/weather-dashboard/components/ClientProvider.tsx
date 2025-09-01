'use client';

import { ADKUIProvider } from 'adkui-nextjs';

export default function ClientProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ADKUIProvider 
      mcpEndpoint="/api/mcp"  // Use local MCP endpoint, not localhost:8000
      debug={false}
    >
      {children}
    </ADKUIProvider>
  );
}