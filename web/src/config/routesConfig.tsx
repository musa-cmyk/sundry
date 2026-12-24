import { Navigate, RouteObject } from 'react-router-dom';
import { lazy } from 'react';
import Home from '../pages/home';

const Kategori = lazy(() => import('../pages/kategori'));

const routes: RouteObject[] = [
  { path: '/', element: <Home /> },
  { path: '/kategori/:id', element: <Kategori /> },
  { path: '*', element: <Navigate to="/" replace /> }
];

export default routes;
