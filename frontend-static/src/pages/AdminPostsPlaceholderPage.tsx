import { useParams } from 'react-router-dom';
import { AppShell } from '../components/AppShell';

export function AdminPostsPlaceholderPage() {
  const { id } = useParams();
  return <AppShell title="/admin/posts" description={id ? `阶段 1 管理文章动态路由占位页，当前 id = ${id}` : '阶段 1 管理文章列表/新建占位页。'} />;
}
