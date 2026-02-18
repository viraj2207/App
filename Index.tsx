import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { client } from '@/lib/api';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Building2,
  MessageSquareText,
  Brain,
  Code2,
  FileText,
  Calendar,
  TrendingUp,
  Target,
  Zap,
  ArrowRight,
  Sparkles,
  LogIn,
} from 'lucide-react';

interface Company {
  id: number;
  name: string;
  visit_date: string;
  roles_offered: string;
  package_lpa: string;
  status: string;
}

const HERO_IMG = 'https://mgx-backend-cdn.metadl.com/generate/images/601106/2026-02-16/24811e00-2459-4a51-a161-e447cef84ae7.png';
const STUDY_IMG = 'https://mgx-backend-cdn.metadl.com/generate/images/601106/2026-02-16/013d24e6-0162-43d7-94c3-241d9048eedd.png';

const features = [
  { icon: Building2, label: 'Companies', desc: 'Track campus recruiters', path: '/companies', color: 'bg-blue-500' },
  { icon: MessageSquareText, label: 'Questions', desc: 'Previous year questions', path: '/interview-questions', color: 'bg-purple-500' },
  { icon: Brain, label: 'Aptitude', desc: 'Practice & improve', path: '/aptitude-practice', color: 'bg-amber-500' },
  { icon: Code2, label: 'Coding', desc: 'Track your progress', path: '/coding-tracker', color: 'bg-emerald-500' },
  { icon: FileText, label: 'Resume AI', desc: 'AI-powered analysis', path: '/resume-analyzer', color: 'bg-rose-500' },
  { icon: Calendar, label: 'Mock Interviews', desc: 'Schedule & practice', path: '/mock-interviews', color: 'bg-cyan-500' },
];

export default function DashboardPage() {
  const { user, login, loading: authLoading } = useAuth();
  const [upcomingCompanies, setUpcomingCompanies] = useState<Company[]>([]);
  const [stats, setStats] = useState({ companies: 0, questions: 0, aptitude: 0 });
  const [codingStats, setCodingStats] = useState({ total: 0, solved: 0 });
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    loadPublicData();
  }, []);

  useEffect(() => {
    if (user) loadUserData();
  }, [user]);

  const loadPublicData = async () => {
    try {
      const [compRes, qRes, aptRes] = await Promise.all([
        client.entities.companies.query({ sort: 'visit_date', limit: 50 }),
        client.entities.interview_questions.query({ limit: 1 }),
        client.entities.aptitude_questions.query({ limit: 1 }),
      ]);
      const companies = compRes.data?.items || [];
      const upcoming = companies.filter((c: Company) => c.status === 'upcoming' || c.status === 'ongoing');
      setUpcomingCompanies(upcoming.slice(0, 4));
      setStats({
        companies: companies.length,
        questions: qRes.data?.total || 0,
        aptitude: aptRes.data?.total || 0,
      });
    } catch (e) {
      console.error('Failed to load public data', e);
    } finally {
      setLoadingData(false);
    }
  };

  const loadUserData = async () => {
    try {
      const codingRes = await client.entities.coding_problems.query({ limit: 1 });
      const items = codingRes.data?.items || [];
      const total = codingRes.data?.total || 0;
      const solved = items.filter((p: any) => p.status === 'solved').length;
      setCodingStats({ total, solved });
    } catch {
      // user may not have data yet
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-700';
      case 'ongoing': return 'bg-green-100 text-green-700';
      case 'completed': return 'bg-slate-100 text-slate-600';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  // Landing view for non-authenticated users
  if (!authLoading && !user) {
    return (
      <Layout>
        <div className="-m-4 md:-m-6 lg:-m-8">
          {/* Hero Section */}
          <div className="relative overflow-hidden">
            <div
              className="absolute inset-0 bg-cover bg-center opacity-20"
              style={{ backgroundImage: `url(${HERO_IMG})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/90 via-purple-900/80 to-slate-900/90" />
            <div className="relative z-10 px-6 py-20 md:py-32 text-center">
              <div className="max-w-3xl mx-auto">
                <Badge className="mb-4 bg-indigo-500/20 text-indigo-200 border-indigo-400/30 hover:bg-indigo-500/20">
                  <Sparkles className="w-3 h-3 mr-1" /> AI-Powered Placement Prep
                </Badge>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                  Ace Your Campus
                  <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                    {' '}Placements
                  </span>
                </h1>
                <p className="text-lg md:text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
                  Track companies, practice aptitude & coding, get AI resume analysis,
                  and prepare with company-wise roadmaps — all in one platform.
                </p>
                <Button
                  onClick={login}
                  size="lg"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-6 text-lg rounded-xl shadow-lg shadow-indigo-500/25"
                >
                  <LogIn className="w-5 h-5 mr-2" />
                  Get Started Free
                </Button>
              </div>
            </div>
          </div>

          {/* Features Grid */}
          <div className="max-w-6xl mx-auto px-6 py-16">
            <h2 className="text-2xl md:text-3xl font-bold text-center text-slate-800 mb-3">
              Everything You Need to Prepare
            </h2>
            <p className="text-slate-500 text-center mb-12 max-w-xl mx-auto">
              A comprehensive platform designed for students to track, practice, and ace their placement interviews.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((f) => (
                <Card key={f.path} className="group hover:shadow-lg transition-all duration-300 border-slate-200 hover:border-indigo-200">
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 ${f.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <f.icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-semibold text-lg text-slate-800 mb-1">{f.label}</h3>
                    <p className="text-slate-500 text-sm">{f.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* CTA Section */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-16">
            <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-8">
              <div className="flex-1 text-center md:text-left">
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
                  Ready to Start Preparing?
                </h2>
                <p className="text-indigo-100">
                  Join thousands of students who are already using SmartPrep to land their dream jobs.
                </p>
              </div>
              <Button
                onClick={login}
                size="lg"
                className="bg-white text-indigo-700 hover:bg-indigo-50 px-8 py-6 text-lg rounded-xl font-semibold"
              >
                Sign Up Now <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // Dashboard for authenticated users
  return (
    <Layout>
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 p-6 md:p-8">
          <div className="absolute right-0 top-0 w-64 h-64 opacity-10">
            <img src={STUDY_IMG} alt="" className="w-full h-full object-cover" />
          </div>
          <div className="relative z-10">
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
              Welcome back! 👋
            </h1>
            <p className="text-indigo-100 text-sm md:text-base">
              Keep up the great work. Here's your preparation overview.
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-slate-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">{stats.companies}</p>
                  <p className="text-xs text-slate-500">Companies</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-slate-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <MessageSquareText className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">{stats.questions}</p>
                  <p className="text-xs text-slate-500">Questions</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-slate-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                  <Brain className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">{stats.aptitude}</p>
                  <p className="text-xs text-slate-500">Aptitude Q's</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-slate-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                  <Code2 className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">{codingStats.total}</p>
                  <p className="text-xs text-slate-500">Problems Tracked</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Access + Upcoming Companies */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Access */}
          <div className="lg:col-span-1">
            <Card className="border-slate-200 h-full">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Zap className="w-5 h-5 text-amber-500" />
                  Quick Access
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {features.map((f) => (
                  <Link key={f.path} to={f.path}>
                    <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors group">
                      <div className={`w-9 h-9 ${f.color} rounded-lg flex items-center justify-center`}>
                        <f.icon className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-700">{f.label}</p>
                        <p className="text-xs text-slate-400">{f.desc}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Upcoming Companies */}
          <div className="lg:col-span-2">
            <Card className="border-slate-200 h-full">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-indigo-500" />
                    Upcoming Companies
                  </CardTitle>
                  <Link to="/companies">
                    <Button variant="ghost" size="sm" className="text-indigo-600 hover:text-indigo-700">
                      View All <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                {loadingData ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-16 bg-slate-100 rounded-lg animate-pulse" />
                    ))}
                  </div>
                ) : upcomingCompanies.length === 0 ? (
                  <p className="text-slate-400 text-center py-8">No upcoming companies yet.</p>
                ) : (
                  <div className="space-y-3">
                    {upcomingCompanies.map((company) => (
                      <div
                        key={company.id}
                        className="flex items-center justify-between p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                            <Building2 className="w-5 h-5 text-indigo-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800">{company.name}</p>
                            <p className="text-xs text-slate-500">
                              {company.roles_offered} • {company.package_lpa}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge className={`${getStatusColor(company.status)} text-xs`}>
                            {company.status}
                          </Badge>
                          <p className="text-xs text-slate-400 mt-1">
                            {new Date(company.visit_date).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                            })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Preparation Progress */}
        {user && (
          <Card className="border-slate-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Target className="w-5 h-5 text-emerald-500" />
                Your Preparation Journey
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Aptitude Practice</span>
                    <span className="font-medium text-slate-800">Keep going!</span>
                  </div>
                  <Progress value={30} className="h-2" />
                  <p className="text-xs text-slate-400">Practice more to improve your score</p>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Coding Problems</span>
                    <span className="font-medium text-slate-800">{codingStats.solved}/{codingStats.total}</span>
                  </div>
                  <Progress value={codingStats.total > 0 ? (codingStats.solved / codingStats.total) * 100 : 0} className="h-2" />
                  <p className="text-xs text-slate-400">Track your daily coding practice</p>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Resume Score</span>
                    <span className="font-medium text-slate-800">Upload to check</span>
                  </div>
                  <Progress value={0} className="h-2" />
                  <p className="text-xs text-slate-400">Get AI-powered resume feedback</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}