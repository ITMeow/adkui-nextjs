/**
 * ADKUI Tool Events SSE Endpoint
 * 
 * Just one line of code to enable real-time tool call notifications!
 */

import { createToolEventsHandler } from 'adkui-nextjs/server';

export const GET = createToolEventsHandler();