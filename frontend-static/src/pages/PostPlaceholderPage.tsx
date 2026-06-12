import { useParams } from 'react-router-dom';
import { AppShell } from '../components/AppShell';

export function PostPlaceholderPage() {
  const { slug } = useParams();
  return <AppShell title="/posts/:slug" description={`阶段 1 动态路由占位页，当前 slug = ${slug ?? '(missing)'}`} />;
}
