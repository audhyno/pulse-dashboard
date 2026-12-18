import { Header, Hero, Footer } from "@/components/header";
import { WeatherPanel } from "@/components/weather-panel";
import { FxPanel } from "@/components/fx-panel";
import { CryptoPanel } from "@/components/crypto-panel";
import { QuakePanel } from "@/components/quake-panel";

export default function Home() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 sm:px-6">
        <Hero />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-5">
            <WeatherPanel />
            <FxPanel />
          </div>
          <div className="lg:col-span-7 space-y-5">
            <CryptoPanel />
            <QuakePanel />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
