import React from 'react';
import type { Metadata } from 'next';
import ClientProvider from '../components/ClientProvider';

export const metadata: Metadata = {
  title: '简单天气示例',
  description: '使用真正的 adkui-nextjs 包的天气示例',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh">
      <body>
        <ClientProvider>
          {children}
        </ClientProvider>
      </body>
    </html>
  );
}