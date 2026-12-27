/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FirebaseProvider } from './context/FirebaseContext';
import { CartProvider } from './context/CartContext';
import { RouterProvider, useRouter } from './context/RouterContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { FeaturesStrip } from './components/FeaturesStrip';
import { StorySection } from './components/StorySection';
import { MenuSection } from './components/MenuSection';
import { WhyChooseUsSection } from './components/WhyChooseUsSection';
import { MiddlePromoBanner } from './components/MiddlePromoBanner';
import { SpecialsSection } from './components/SpecialsSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { AboutSection } from './components/AboutSection';
import { FAQSection } from './components/FAQSection';
import { BottomCTASection } from './components/BottomCTASection';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { CustomizerModal } from './components/CustomizerModal';
import { TableReservationModal } from './components/TableReservationModal';
import { VideoModal } from './components/VideoModal';
import { FullMenuModal } from './components/FullMenuModal';
import { OrderTrackerModal, LiveOrderFloatingBar } from './components/OrderTrackerModal';
import { MenuPage } from './pages/MenuPage';
import { AboutPage } from './pages/AboutPage';
import { GalleryPage } from './pages/GalleryPage';
import { BlogPage } from './pages/BlogPage';
import { ContactPage } from './pages/ContactPage';
import { CheckoutPage } from './pages/CheckoutPage';

const HomePage: React.FC = () => (
  <>
    <HeroSection />
    <FeaturesStrip />
    <StorySection />
    <MenuSection />
    <WhyChooseUsSection />
    <MiddlePromoBanner />
    <SpecialsSection />
    <TestimonialsSection />
    <AboutSection />
    <FAQSection />
    <BottomCTASection />
  </>
);

const AppShell: React.FC = () => {
  const { currentPage } = useRouter();

  const renderPage = () => {
    switch (currentPage) {
      case 'menu':
        return <MenuPage />;
      case 'about':
        return <AboutPage />;
      case 'gallery':
        return <GalleryPage />;
      case 'blog':
        return <BlogPage />;
      case 'contact':
        return <ContactPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'home':
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#2D2421] selection:bg-[#B86B35]/20 selection:text-[#2C1810]">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />

      {/* Interactive Modals and Slide-Over Panels */}
      <CartDrawer />
      <CustomizerModal />
      <TableReservationModal />
      <VideoModal />
      <FullMenuModal />
      <OrderTrackerModal />
      <LiveOrderFloatingBar />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <RouterProvider>
          <CartProvider>
            <AppShell />
          </CartProvider>
        </RouterProvider>
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
