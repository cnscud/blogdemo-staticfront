export const metadata = {
  title: '数据库版本博客',
  description: '记录数据库、工程实践与个人技术思考',
};

import './globals.css';
import type { ReactNode } from 'react';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
