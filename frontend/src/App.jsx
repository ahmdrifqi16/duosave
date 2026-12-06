import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Compass } from 'lucide-react';
import AppShell from './components/layout/AppShell';
import EmptyState from './components/ui/EmptyState';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Goals from './pages/Goals';
import Insights from './pages/Insights';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="py-8">
      <EmptyState
        icon={Compass}
        title="Halaman tidak ditemukan"
        description="Alamat yang kamu buka tidak tersedia. Kembali ke Beranda untuk melihat ringkasan keuangan."
        actionLabel="Kembali ke Beranda"
        onAction={() => navigate('/')}
      />
    </div>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#FFFFFF',
            color: '#10211B',
            border: '1px solid #E3EBE7',
            borderRadius: '16px',
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            fontSize: '14px',
            boxShadow: '0 1px 2px rgba(16,33,27,.04), 0 8px 24px rgba(16,33,27,.06)',
          },
          success: {
            iconTheme: {
              primary: '#1A7A5A',
              secondary: '#FFFFFF',
            },
          },
          error: {
            iconTheme: {
              primary: '#D9534F',
              secondary: '#FFFFFF',
            },
          },
        }}
      />
      <AppShell>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/transaksi" element={<Transactions />} />
          <Route path="/target" element={<Goals />} />
          <Route path="/ringkasan" element={<Insights />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
};

export default App;
