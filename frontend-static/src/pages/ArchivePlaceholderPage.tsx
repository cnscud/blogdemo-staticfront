import { useParams } from 'react-router-dom';
import { AppShell } from '../components/AppShell';

export function ArchivePlaceholderPage() {
  const { year } = useParams();
  return <AppShell title="/archive/:year" description={`阶段 1 归档占位页，当前 year = ${year ?? '(missing)'}`} />;
}
