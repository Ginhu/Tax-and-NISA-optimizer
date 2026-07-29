import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CalculatorProvider } from './context/CalculatorContext';
import TabNav from './components/TabNav';
import Footer from './components/Footer';
import CalculatorPage from './pages/CalculatorPage';
import FurusatoPage from './pages/FurusatoPage';
import NisaSimulatorPage from './pages/NisaSimulatorPage';
import DashboardPage from './pages/DashboardPage';

export default function App() {
  return (
    <CalculatorProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-paper bg-ledger">
          <TabNav />
          <main className="flex-1 max-w-[860px] w-full mx-auto px-4 md:px-6 py-8 pb-28 md:pb-8">
            <Routes>
              <Route path="/" element={<Navigate to="/calculator" replace />} />
              <Route path="/calculator"     element={<CalculatorPage />} />
              <Route path="/furusato"       element={<FurusatoPage />} />
              <Route path="/nisa-simulator" element={<NisaSimulatorPage />} />
              <Route path="/dashboard"      element={<DashboardPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </CalculatorProvider>
  );
}
