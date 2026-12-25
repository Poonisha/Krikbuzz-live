import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Home from '@/pages/Home';
import LiveMatch from '@/pages/LiveMatch';
import Predictions from '@/pages/Predictions';
import Leaderboard from '@/pages/Leaderboard';
import FanChat from '@/pages/FanChat';
import AskMatch from '@/pages/AskMatch';
import Login from '@/pages/Login';
import Signup from '@/pages/Signup';
import AdminDashboard from '@/pages/AdminDashboard';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/live" element={<LiveMatch />} />
              <Route path="/live/:id" element={<LiveMatch />} />
              <Route path="/predictions" element={<Predictions />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/chat" element={<FanChat />} />
              <Route path="/ask" element={<AskMatch />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
