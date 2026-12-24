import '@fontsource-variable/phudu/wght.css'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/700.css'
import './styles/app.css'
import '@fontsource-variable/archivo/wght.css'
import './styles/glass.css'
import './styles/day.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { Layout } from './components/Layout'
import { Catalog } from './pages/Catalog'
import { applyLook } from './lib/look'
import { Browse } from './pages/Browse'
import { Detail } from './pages/Detail'
import { Home } from './pages/Home'
import { Favorites, NotFound, OpenLibrary } from './pages/Lists'
import { ListPage } from './pages/ListPage'
import { Search } from './pages/Search'

const routes = [
  {
    element: <Layout />,
    errorElement: <Layout failed />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/kham-pha', element: <Browse /> },
      { path: '/danh-muc', element: <Catalog /> },
      { path: '/danh-sach/:slug', element: <ListPage /> },
      { path: '/tim-kiem', element: <Search /> },
      { path: '/phim/:id', element: <Detail /> },
      { path: '/kho-mo', element: <OpenLibrary /> },
      { path: '/yeu-thich', element: <Favorites /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]

// Bản xem thử chạy trong khung nhúng, nơi không đổi được thanh địa chỉ.
const router = import.meta.env.MODE === 'demo' ? createMemoryRouter(routes) : createBrowserRouter(routes)

applyLook()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
