import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { PortfolioPage } from './pages/lender/PortfolioPage';
import { LoansPage } from './pages/lender/LoansPage';
import { PaymentsPage } from './pages/lender/PaymentsPage';
import { BorrowersPage } from './pages/lender/BorrowersPage';
import { BorrowerLoansPage } from './pages/borrower/BorrowerLoansPage';
import { CreditProfilePage } from './pages/borrower/CreditProfilePage';
import { BridgeDirectoryPage } from './pages/borrower/BridgeDirectoryPage';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/lender/portfolio" element={<PortfolioPage />} />
          <Route path="/lender/loans" element={<LoansPage />} />
          <Route path="/lender/payments" element={<PaymentsPage />} />
          <Route path="/lender/borrowers" element={<BorrowersPage />} />
          <Route path="/borrower/loans" element={<BorrowerLoansPage />} />
          <Route path="/borrower/credit-profile" element={<CreditProfilePage />} />
          <Route path="/borrower/bridge" element={<BridgeDirectoryPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
