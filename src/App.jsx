import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";

import Header from "./components/Header/Header";
import Hero from "./components/Hero/Hero";
import Benefits from "./components/Benefits/Benefits";
import Categories from "./components/Categories/Categories";
import TopDiscounts from "./components/TopDiscounts/TopDiscounts";
import PromoraFlash from "./components/PromoraFlash/PromoraFlash";
import FeaturedBrands from "./components/FeaturedBrands/FeaturedBrands";
import BrandRegistration from "./components/BrandRegistration/BrandRegistration";
import Footer from "./components/Footer/Footer";

import CategoryPage from "./components/CategoryPage/CategoryPage";
import SignIn from "./components/SignIn/SignIn";
import SignUp from "./components/SignUp/SignUp";
import MerchantDashboard from "./components/MerchantDashboard/MerchantDashboard";
import CreatePromotion from "./components/CreatePromotion/CreatePromotion";
import EditPromotion from "./components/EditPromotion/EditPromotion";
import FavoritesPage from "./components/FavoritesPage/FavoritesPage";
import AccountPage from "./components/AccountPage/AccountPage";
import AdminDashboard from "./components/AdminDashboard/AdminDashboard";

import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";

function HomePage() {
  return (
    <>
      <Hero />
      <Benefits />
      <Categories />
      <TopDiscounts />
      <PromoraFlash />
      <FeaturedBrands />
      <BrandRegistration />
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Header />

        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />

            <Route path="/categories/:category" element={<CategoryPage />} />

            <Route path="/signin" element={<SignIn />} />

            <Route path="/signup" element={<SignUp />} />

            <Route
              path="/account"
              element={
                <ProtectedRoute>
                  <AccountPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/favorites"
              element={
                <ProtectedRoute>
                  <FavoritesPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/merchant/dashboard"
              element={
                <ProtectedRoute merchantOnly>
                  <MerchantDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/merchant/promotions/new"
              element={
                <ProtectedRoute merchantOnly>
                  <CreatePromotion />
                </ProtectedRoute>
              }
            />

            <Route
              path="/merchant/promotions/:id/edit"
              element={
                <ProtectedRoute merchantOnly>
                  <EditPromotion />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute adminOnly>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<h2>Página no encontrada</h2>} />
          </Routes>
        </main>

        <Footer />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
