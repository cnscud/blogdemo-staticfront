import { createBrowserRouter } from 'react-router-dom';
import { AboutPage } from '../pages/AboutPage';
import { AdminLoginPage } from '../pages/AdminLoginPage';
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
    element: <AdminPostsPage />,
  },
  {
    path: '/admin/posts/:id',
    element: <AdminPostsPage />,
  },
  {
    path: '/admin/categories',
    element: <AdminPostsPage />,
  },
  {
    path: '/admin/images',
    element: <AdminPostsPage />,
  },
  {
    path: '/admin/links',
    element: <AdminPostsPage />,
  },
  {
    path: '/admin/settings',
    element: <AdminSettingsPage />,
  },
]);
