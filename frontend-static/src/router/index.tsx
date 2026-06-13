import { createBrowserRouter } from 'react-router-dom';
import { AboutPage } from '../pages/AboutPage';
import { AdminCategoriesPage } from '../pages/AdminCategoriesPage';
import { AdminImagesPage } from '../pages/AdminImagesPage';
import { AdminLinksPage } from '../pages/AdminLinksPage';
import { AdminLoginPage } from '../pages/AdminLoginPage';
import { AdminPostEditorPage } from '../pages/AdminPostEditorPage';
import { AdminPostsPage } from '../pages/AdminPostsPage';
import { AdminSettingsPage } from '../pages/AdminSettingsPage';
import { ArchivePage } from '../pages/ArchivePage';
import { CategoryPage } from '../pages/CategoryPage';
import { HomePage } from '../pages/HomePage';
import { PostPage } from '../pages/PostPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '/about',
    element: <AboutPage />,
  },
  {
    path: '/posts/:slug',
    element: <PostPage />,
  },
  {
    path: '/category/:slug',
    element: <CategoryPage />,
  },
  {
    path: '/archive/:year',
    element: <ArchivePage />,
  },
  {
    path: '/admin/login',
    element: <AdminLoginPage />,
  },
  {
    path: '/admin/posts',
    element: <AdminPostsPage />,
  },
  {
    path: '/admin/posts/new',
    element: <AdminPostEditorPage mode="create" />,
  },
  {
    path: '/admin/posts/:id',
    element: <AdminPostEditorPage mode="edit" />,
  },
  {
    path: '/admin/categories',
    element: <AdminCategoriesPage />,
  },
  {
    path: '/admin/images',
    element: <AdminImagesPage />,
  },
  {
    path: '/admin/links',
    element: <AdminLinksPage />,
  },
  {
    path: '/admin/settings',
    element: <AdminSettingsPage />,
  },
]);
