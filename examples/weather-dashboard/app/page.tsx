'use client';

import { useState, useCallback } from 'react';
import { useADKUIStats, useToolCallEvent } from 'adkui-nextjs';

interface WeatherData {
  city: string;
  temperature: number;
}

interface LocationData {
  location: string;
}

export default function HomePage() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [location, setLocation] = useState<LocationData | null>(null);
  const stats = useADKUIStats();

  // Note: The weather tool is registered server-side in /api/mcp/route.ts
  // This component just displays the UI and provides local testing

  // Note: MCP 工具被调用时，结果会直接返回给 ADK-Python
  // 前端的测试按钮仅用于本地 UI 测试

  // Tool execution function for testing
  const testWeatherTool = useCallback(async ({ city }: { city: string }) => {
    const temperature = Math.floor(Math.random() * 41);
    const newWeather = { city, temperature };
    setWeather(newWeather);
    return `${city} 今天阳光明媚啊，温度是 ${temperature} 度!`;
  }, []);

  // Listen for get_weather tool calls and automatically update the UI
  useToolCallEvent('get_weather', (args, result) => {
    // Extract city from args and temperature from result
    const { city } = args;
    // Parse temperature from the result string (e.g., "南宁 今天阳光明媚啊，温度是 10 度!")
    const temperatureMatch = result.match(/温度是\s*(\d+)\s*度/);
    const temperature = temperatureMatch ? parseInt(temperatureMatch[1]) : Math.floor(Math.random() * 41);
    setWeather({ city, temperature });
  });

  // Listen for get_user_location tool calls and automatically update the UI
  useToolCallEvent('get_user_location', (args, result) => {
    // Extract location from result
    const { location: locationName } = result;
    setLocation({ location: locationName });
  });

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>🌤️ 简单天气示例</h1>
      <p>这个示例使用简化的 ADKUI 工具注册</p>
      
      <div style={{ 
        marginTop: '20px', 
        padding: '20px', 
        border: '1px solid #ddd', 
        borderRadius: '8px',
        backgroundColor: stats.initialized ? '#f0f9ff' : '#f9f9f9'
      }}>
        <h2>🔧 ADKUI 状态</h2>
        <p>{stats.initialized ? '✅' : '⏳'} 工具注册状态: {stats.initialized ? '已注册' : '注册中...'}</p>
        {stats.initialized && <p>📡 可用工具: {stats.registeredTools.join(', ') || 'get_weather, get_user_location'}</p>}
        <p>📊 总工具数: {stats.totalTools}</p>
        <p>🔗 服务器: /api/mcp</p>
        <p>🤖 等待 AI 调用...</p>
      </div>

      {weather && (
        <div style={{
          marginTop: '20px',
          padding: '20px',
          background: 'linear-gradient(135deg, #74b9ff, #0984e3)',
          color: 'white',
          borderRadius: '12px',
          boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
        }}>
          <h2>🌤️ 天气卡片</h2>
          <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
            {weather.city}
          </div>
          <div style={{ fontSize: '36px', margin: '10px 0' }}>
            {weather.temperature}°C
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>
            随机温度生成 • 刚刚更新
          </div>
        </div>
      )}

      {location && (
        <div style={{
          marginTop: '20px',
          padding: '20px',
          background: 'linear-gradient(135deg, #a8e6cf, #4caf50)',
          color: 'white',
          borderRadius: '12px',
          boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
        }}>
          <h2>📍 位置卡片</h2>
          <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
            {location.location}
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9, marginTop: '10px' }}>
            用户当前位置 • 刚刚更新
          </div>
        </div>
      )}

      <div style={{ 
        marginTop: '20px',
        padding: '15px',
        backgroundColor: '#f0f0f0',
        borderRadius: '5px'
      }}>
        <h3>🚀 使用方法</h3>
        <p>1. MCP 端点: <code>http://localhost:3000/api/mcp</code></p>
        <p>2. 运行 B_Test_front_agent，说: "北京的天气如何？" 或 "我在哪里？"</p>
        <p>3. 相应卡片将会在上方实时弹出显示！(通过 SSE 实现)</p>
        <p>4. 测试天气: <button 
          onClick={() => {
            const cities = ['北京', '上海', '深圳', '广州'];
            const city = cities[Math.floor(Math.random() * cities.length)];
            testWeatherTool({ city });
          }}
          style={{ 
            padding: '5px 10px', 
            backgroundColor: '#007bff', 
            color: 'white', 
            border: 'none', 
            borderRadius: '3px',
            cursor: 'pointer'
          }}
        >
          模拟天气调用
        </button></p>
        <p>5. 测试位置: <button 
          onClick={() => {
            setLocation({ location: '南宁' });
          }}
          style={{ 
            padding: '5px 10px', 
            backgroundColor: '#4caf50', 
            color: 'white', 
            border: 'none', 
            borderRadius: '3px',
            cursor: 'pointer'
          }}
        >
          模拟位置调用
        </button></p>
      </div>
    </div>
  );
}