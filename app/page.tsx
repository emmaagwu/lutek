import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { HeroSection } from '@/components/home/HeroSection'
import { FeaturesSection } from '@/components/home/FeaturesSection'
import { DashboardPreviewSection } from '@/components/home/DashboardPreviewSection'
import { StatsSection } from '@/components/home/StatsSection'

export default function Home() {
  return (
    <div className="min-h-screen bg-white dark:bg-black font-sans selection:bg-blue-100 dark:selection:bg-blue-900">
      <Header />
      <main>
        <HeroSection />
        <FeaturesSection />
        <DashboardPreviewSection />
        <StatsSection />
      </main>
      <Footer />
    </div>
  )
}
