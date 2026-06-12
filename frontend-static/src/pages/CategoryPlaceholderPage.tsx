import { useParams } from 'react-router-dom';
import { AppShell } from '../components/AppShell';

export function CategoryPlaceholderPage() {
  const { slug } = useParams();
  return <AppShell title="/category/:slug" description={`阶段 1 分类占位页，当前 slug = ${slug ?? '(missing)'}`} />;
}
