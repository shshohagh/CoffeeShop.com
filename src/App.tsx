/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CartProvider } from './context/CartContext';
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

export default function App() {
  return (
    <CartProvider>
      <div className="min-h-screen bg-[#FAF7F2] text-[#2D2421] selection:bg-[#B86B35]/20 selection:text-[#2C1810]">
        {/* Navigation Bar */}
        <Navbar />

        {/* Main Content Sections strictly matching the design mockup */}
        <main>
          {/* Part 1: Left Column of Mockup */}
          <HeroSection />
          <FeaturesStrip />
          <StorySection />
          <MenuSection />
          <WhyChooseUsSection />
          <MiddlePromoBanner />

          {/* Part 2: Right Column of Mockup */}
          <SpecialsSection />
          <TestimonialsSection />
          <AboutSection />
          <FAQSection />
          <BottomCTASection />
        </main>

        {/* Footer */}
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
    </CartProvider>
  );
}
