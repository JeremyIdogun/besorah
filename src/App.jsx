import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { LinkProvider } from '@astryxdesign/core/Link';
import RouterLink from './components/RouterLink';
import Navbar from './components/public/Navbar';
import Footer from './components/public/Footer';
import Home from './pages/public/Home';
import Pillar from './pages/public/Pillar';
import Search from './pages/public/Search';
import SermonDetail from './pages/public/SermonDetail';
import About from './pages/public/About';
import Blog from './pages/public/Blog';
import BlogPost from './pages/public/BlogPost';
import Dashboard from './pages/admin/Dashboard';
import AdminLogin from './pages/admin/Login';
import Shows from './pages/admin/Shows';
import ReviewQueue from './pages/admin/ReviewQueue';
import SermonEdit from './pages/admin/SermonEdit';
import ApprovedSermons from './pages/admin/ApprovedSermons';
import Themes from './pages/admin/Themes';
import AdminBlog from './pages/admin/Blog';
import AdminGate from './components/admin/AdminGate';
import AdminLayout from './components/admin/AdminLayout';
import PostHogAdminIdentity from './components/admin/PostHogAdminIdentity';
import NotFound from './pages/NotFound';
import ScrollToTop from './components/ScrollToTop';

function PublicLayout({ children }) {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-page">{children}</main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <LinkProvider component={RouterLink}>
        <ScrollToTop />
        <PostHogAdminIdentity />
        <Routes>
          {/* Public routes */}
          <Route
            path="/"
            element={
              <PublicLayout>
                <Home />
              </PublicLayout>
            }
          />
          <Route
            path="/pillar/:slug"
            element={
              <PublicLayout>
                <Pillar />
              </PublicLayout>
            }
          />
          <Route
            path="/search"
            element={
              <PublicLayout>
                <Search />
              </PublicLayout>
            }
          />
          <Route
            path="/sermon/:id"
            element={
              <PublicLayout>
                <SermonDetail />
              </PublicLayout>
            }
          />
          <Route
            path="/about"
            element={
              <PublicLayout>
                <About />
              </PublicLayout>
            }
          />
          <Route
            path="/blog"
            element={
              <PublicLayout>
                <Blog />
              </PublicLayout>
            }
          />
          <Route
            path="/blog/:slug"
            element={
              <PublicLayout>
                <BlogPost />
              </PublicLayout>
            }
          />

          {/* Admin routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <AdminGate>
                <AdminLayout>
                  <Dashboard />
                </AdminLayout>
              </AdminGate>
            }
          />
          <Route
            path="/admin/shows"
            element={
              <AdminGate>
                <AdminLayout>
                  <Shows />
                </AdminLayout>
              </AdminGate>
            }
          />
          <Route
            path="/admin/review"
            element={
              <AdminGate>
                <AdminLayout>
                  <ReviewQueue />
                </AdminLayout>
              </AdminGate>
            }
          />
          <Route
            path="/admin/approved"
            element={
              <AdminGate>
                <AdminLayout>
                  <ApprovedSermons />
                </AdminLayout>
              </AdminGate>
            }
          />
          <Route
            path="/admin/themes"
            element={
              <AdminGate>
                <AdminLayout>
                  <Themes />
                </AdminLayout>
              </AdminGate>
            }
          />
          <Route
            path="/admin/blog"
            element={
              <AdminGate>
                <AdminLayout>
                  <AdminBlog />
                </AdminLayout>
              </AdminGate>
            }
          />
          <Route
            path="/admin/sermons/:id"
            element={
              <AdminGate>
                <AdminLayout>
                  <SermonEdit />
                </AdminLayout>
              </AdminGate>
            }
          />
          <Route
            path="*"
            element={
              <PublicLayout>
                <NotFound />
              </PublicLayout>
            }
          />
        </Routes>
        <Analytics />
      </LinkProvider>
    </BrowserRouter>
  );
}
