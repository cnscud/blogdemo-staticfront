import type { ReactNode } from 'react';

export const metadata = {
  title: '博客管理后台',
  description: '博客管理后台',
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return children;
}
