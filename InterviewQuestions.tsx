import { useEffect, useState } from 'react';
import { client } from '@/lib/api';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { MessageSquareText, Search, Lightbulb, Building2, Tag, BarChart3 } from 'lucide-react';

interface Question {
  id: number;
  company_id: number;
  company_name: string;
  question: string;
  category: string;
  difficulty: string;
  year: number;
  role: string;
  answer_hint: string;
}

export default function InterviewQuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [filtered, setFiltered] = useState<Question[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [companyFilter, setCompanyFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQuestions();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [search, categoryFilter, difficultyFilter, companyFilter, questions]);

  const loadQuestions = async () => {
    try {
      const res = await client.entities.interview_questions.query({ limit: 100, sort: '-year' });
      setQuestions(res.data?.items || []);
    } catch (e) {
      console.error('Failed to load questions', e);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let result = [...questions];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (item) =>
          item.question.toLowerCase().includes(q) ||
          item.company_name?.toLowerCase().includes(q) ||
          item.answer_hint?.toLowerCase().includes(q)
      );
    }
    if (categoryFilter !== 'all') result = result.filter((q) => q.category === categoryFilter);
    if (difficultyFilter !== 'all') result = result.filter((q) => q.difficulty === difficultyFilter);
    if (companyFilter !== 'all') result = result.filter((q) => q.company_name === companyFilter);
    setFiltered(result);
  };

  const companies = [...new Set(questions.map((q) => q.company_name).filter(Boolean))];

  const getDifficultyColor = (d: string) => {
    switch (d) {
      case 'easy': return 'bg-emerald-100 text-emerald-700';
      case 'medium': return 'bg-amber-100 text-amber-700';
      case 'hard': return 'bg-red-100 text-red-700';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  const getCategoryColor = (c: string) => {
    switch (c) {
      case 'technical': return 'bg-blue-100 text-blue-700';
      case 'coding': return 'bg-purple-100 text-purple-700';
      case 'hr': return 'bg-pink-100 text-pink-700';
      case 'aptitude': return 'bg-amber-100 text-amber-700';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  const statsByCategory = {
    technical: questions.filter((q) => q.category === 'technical').length,
    coding: questions.filter((q) => q.category === 'coding').length,
    hr: questions.filter((q) => q.category === 'hr').length,
    aptitude: questions.filter((q) => q.category === 'aptitude').length,
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-700 p-6 md:p-8">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <MessageSquareText className="w-8 h-8" />
            Interview Questions Bank
          </h1>
          <p className="text-purple-100">
            Browse previous year interview questions organized by company, category, and difficulty.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Object.entries(statsByCategory).map(([cat, count]) => (
            <Card key={cat} className="border-slate-200">
              <CardContent className="p-4 flex items-center gap-3">
                <Badge className={`${getCategoryColor(cat)} px-2 py-1`}>{cat}</Badge>
                <span className="font-bold text-slate-800">{count}</span>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Search questions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={companyFilter} onValueChange={setCompanyFilter}>
            <SelectTrigger className="w-full md:w-44">
              <SelectValue placeholder="Company" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Companies</SelectItem>
              {companies.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full md:w-40">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="technical">Technical</SelectItem>
              <SelectItem value="coding">Coding</SelectItem>
              <SelectItem value="hr">HR</SelectItem>
              <SelectItem value="aptitude">Aptitude</SelectItem>
            </SelectContent>
          </Select>
          <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
            <SelectTrigger className="w-full md:w-36">
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="easy">Easy</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="hard">Hard</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <p className="text-sm text-slate-500">
          Showing {filtered.length} of {questions.length} questions
        </p>

        {/* Questions List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 bg-slate-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <MessageSquareText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No questions found matching your criteria.</p>
          </div>
        ) : (
          <Accordion type="multiple" className="space-y-3">
            {filtered.map((q) => (
              <AccordionItem
                key={q.id}
                value={String(q.id)}
                className="bg-white rounded-xl border border-slate-200 px-5 overflow-hidden"
              >
                <AccordionTrigger className="hover:no-underline py-4">
                  <div className="flex flex-col items-start gap-2 text-left flex-1 mr-4">
                    <p className="font-medium text-slate-800 text-sm md:text-base">
                      {q.question}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Badge className={`${getCategoryColor(q.category)} text-xs`}>
                        <Tag className="w-3 h-3 mr-1" />
                        {q.category}
                      </Badge>
                      <Badge className={`${getDifficultyColor(q.difficulty)} text-xs`}>
                        <BarChart3 className="w-3 h-3 mr-1" />
                        {q.difficulty}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        <Building2 className="w-3 h-3 mr-1" />
                        {q.company_name}
                      </Badge>
                      {q.year && (
                        <Badge variant="outline" className="text-xs text-slate-500">
                          {q.year}
                        </Badge>
                      )}
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pb-4">
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <div className="flex items-start gap-2">
                      <Lightbulb className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-amber-800 text-sm mb-1">Answer Hint</p>
                        <p className="text-sm text-amber-700">{q.answer_hint || 'No hint available.'}</p>
                      </div>
                    </div>
                    {q.role && (
                      <p className="text-xs text-amber-600 mt-2">
                        Asked for: <span className="font-medium">{q.role}</span>
                      </p>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </div>
    </Layout>
  );
}