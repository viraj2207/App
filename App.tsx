import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import Index from './pages/Index';
import AuthCallback from './pages/AuthCallback';
import AuthError from './pages/AuthError';
import Companies from './pages/Companies';
import InterviewQuestions from './pages/InterviewQuestions';
import AptitudePractice from './pages/AptitudePractice';
import CodingTracker from './pages/CodingTracker';
import ResumeAnalyzer from './pages/ResumeAnalyzer';
import MockInterviews from './pages/MockInterviews';
import NotFound from './pages/NotFound';

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/auth/error" element={<AuthError />} />
            <Route path="/companies" element={<Companies />} />
            <Route path="/interview-questions" element={<InterviewQuestions />} />
            <Route path="/aptitude-practice" element={<AptitudePractice />} />
            <Route path="/coding-tracker" element={<CodingTracker />} />
            <Route path="/resume-analyzer" element={<ResumeAnalyzer />} />
            <Route path="/mock-interviews" element={<MockInterviews />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;