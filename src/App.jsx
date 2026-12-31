import { AnimatePresence, MotionConfig } from 'framer-motion';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AdminCategories } from './admin/AdminCategories.jsx';
import { AdminFeedbacks } from './admin/AdminFeedbacks.jsx';
import { AdminLayout } from './admin/AdminLayout.jsx';
import { AdminLogin } from './admin/AdminLogin.jsx';
import { AdminOrders } from './admin/AdminOrders.jsx';
import { AdminOverview } from './admin/AdminOverview.jsx';
import { AdminPackages } from './admin/AdminPackages.jsx';
import { AdminSettings } from './admin/AdminSettings.jsx';
import { AdminTemplates } from './admin/AdminTemplates.jsx';
import { AdminRoute } from './admin/components/AdminRoute.jsx';
import { ScrollToTop } from './components/ScrollToTop.jsx';
import { AuthProvider } from './hooks/useAuth.jsx';
import { CatalogProvider } from './hooks/useCatalog.jsx';
import { OrdersProvider } from './hooks/useOrders.jsx';
import { PublicLayout } from './layouts/PublicLayout.jsx';
import { Categories } from './pages/Categories.jsx';
import { Contact } from './pages/Contact.jsx';
import { Home } from './pages/Home.jsx';
import { NotFound } from './pages/NotFound.jsx';
import { Order } from './pages/Order.jsx';
import { Packages } from './pages/Packages.jsx';
import { Privacy } from './pages/Privacy.jsx';
import { TemplatePreview } from './pages/TemplatePreview.jsx';
import { Templates } from './pages/Templates.jsx';
import { Terms } from './pages/Terms.jsx';

export default function App() {
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith('/admin');

  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <CatalogProvider>
          <OrdersProvider>
            <ScrollToTop />
            {isAdminPath ? (
              <Routes>
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminLayout />
                    </AdminRoute>
                  }
                >
                  <Route index element={<AdminOverview />} />
                  <Route path="orders" element={<AdminOrders />} />
                  <Route path="categories" element={<AdminCategories />} />
                  <Route path="templates" element={<AdminTemplates />} />
                  <Route path="packages" element={<AdminPackages />} />
                  <Route path="feedbacks" element={<AdminFeedbacks />} />
                  <Route path="settings" element={<AdminSettings />} />
                </Route>
              </Routes>
            ) : (
              <AnimatePresence mode="wait">
                <Routes location={location} key={location.pathname}>
                  <Route element={<PublicLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/categories" element={<Categories />} />
                    <Route path="/templates" element={<Templates />} />
                    <Route path="/templates/:slug" element={<TemplatePreview />} />
                    <Route path="/packages" element={<Packages />} />
                    <Route path="/order" element={<Order />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/privacy" element={<Privacy />} />
                    <Route path="/terms" element={<Terms />} />
                    <Route path="*" element={<NotFound />} />
                  </Route>
                </Routes>
              </AnimatePresence>
            )}
          </OrdersProvider>
        </CatalogProvider>
      </AuthProvider>
    </MotionConfig>
  );
}
