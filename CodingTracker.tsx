import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { client } from '@/lib/api';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Code2,
  Plus,
  Trash2,
  ExternalLink,
  Flame,
  Target,
  TrendingUp,
  LogIn,
} from 'lucide-react';
import { toast } from 'sonner';

interface CodingProblem {
  id: number;
  user_id: string;
  title: string;
  platform: string;
  difficulty: string;
  topic: string;
  status: string;
  url: string;
  notes: string;
  solved_at: string;
}

const TOPICS = ['arrays', 'strings', 'dp', 'trees', 'graphs', 'linked-list', 'stack', 'queue', 'sorting', 'binary-search', 'greedy', 'backtracking', 'math', 'other'];
const PLATFORMS = ['leetcode', 'hackerrank', 'codeforces', 'geeksforgeeks', 'other'];

export default function CodingTrackerPage() {
  const { user, login } = useAuth();
  const [problems, setProblems] = useState<CodingProblem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [topicFilter, setTopicFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [form, setForm] = useState({
    title: '',
    platform: 'leetcode',
    difficulty: 'medium',
    topic: 'arrays',
    status: 'solved',
    url: '',
    notes: '',
  });

  useEffect(() => {
    if (user) loadProblems();
    else setLoading(false);
  }, [user]);

  const loadProblems = async () => {
    try {
      const res = await client.entities.coding_problems.query({ sort: '-solved_at', limit: 200 });
      setProblems(res.data?.items || []);
    } catch (e) {
      console.error('Failed to load problems', e);
    } finally {
      setLoading(false);
    }
  };

  const addProblem = async () => {
    if (!form.title.trim()) {
      toast.error('Please enter a problem title');
      return;
    }
    try {
      await client.entities.coding_problems.create({
        data: {
          ...form,
          solved_at: new Date().toISOString(),
        },
      });
      toast.success('Problem added!');
      setDialogOpen(false);
      setForm({ title: '', platform: 'leetcode', difficulty: 'medium', topic: 'arrays', status: 'solved', url: '', notes: '' });
      loadProblems();
    } catch (e) {
      toast.error('Failed to add problem');
    }
  };

  const deleteProblem = async (id: number) => {
    try {
      await client.entities.coding_problems.delete({ id });
      toast.success('Problem removed');
      loadProblems();
    } catch (e) {
      toast.error('Failed to delete');
    }
  };

  const filtered = problems.filter((p) => {
    if (topicFilter !== 'all' && p.topic !== topicFilter) return false;
    if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
    return true;
  });

  const solved = problems.filter((p) => p.status === 'solved').length;
  const attempted = problems.filter((p) => p.status === 'attempted').length;
  const todo = problems.filter((p) => p.status === 'todo').length;
  const easyCount = problems.filter((p) => p.difficulty === 'easy' && p.status === 'solved').length;
  const mediumCount = problems.filter((p) => p.difficulty === 'medium' && p.status === 'solved').length;
  const hardCount = problems.filter((p) => p.difficulty === 'hard' && p.status === 'solved').length;

  const getDiffColor = (d: string) => {
    switch (d) {
      case 'easy': return 'bg-emerald-100 text-emerald-700';
      case 'medium': return 'bg-amber-100 text-amber-700';
      case 'hard': return 'bg-red-100 text-red-700';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  const getStatusColor = (s: string) => {
    switch (s) {
      case 'solved': return 'bg-emerald-100 text-emerald-700';
      case 'attempted': return 'bg-amber-100 text-amber-700';
      case 'todo': return 'bg-blue-100 text-blue-700';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  if (!user) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto">
          <div className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 p-6 md:p-8 mb-8">
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 flex items-center gap-3">
              <Code2 className="w-8 h-8" /> Coding Practice Tracker
            </h1>
            <p className="text-emerald-100">Track your coding journey like a pro.</p>
          </div>
          <Card className="border-slate-200">
            <CardContent className="p-12 text-center">
              <Code2 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-slate-700 mb-2">Sign in to track your progress</h2>
              <p className="text-slate-500 mb-6">Log your coding problems, track topics, and monitor your streak.</p>
              <Button onClick={login} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                <LogIn className="w-4 h-4 mr-2" /> Sign In
              </Button>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 p-6 md:p-8">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Code2 className="w-8 h-8" /> Coding Practice Tracker
          </h1>
          <p className="text-emerald-100">Track your coding problems, topics, and progress.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-slate-200">
            <CardContent className="p-4 text-center">
              <Flame className="w-8 h-8 text-orange-500 mx-auto mb-1" />
              <p className="text-2xl font-bold text-slate-800">{problems.length}</p>
              <p className="text-xs text-slate-500">Total Problems</p>
            </CardContent>
          </Card>
          <Card className="border-emerald-200 bg-emerald-50/50">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-emerald-700">{solved}</p>
              <p className="text-xs text-emerald-600">Solved</p>
            </CardContent>
          </Card>
          <Card className="border-amber-200 bg-amber-50/50">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-amber-700">{attempted}</p>
              <p className="text-xs text-amber-600">Attempted</p>
            </CardContent>
          </Card>
          <Card className="border-blue-200 bg-blue-50/50">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-blue-700">{todo}</p>
              <p className="text-xs text-blue-600">To Do</p>
            </CardContent>
          </Card>
        </div>

        {/* Difficulty Breakdown */}
        <Card className="border-slate-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-600">Difficulty Breakdown (Solved)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-emerald-600">Easy</span>
                  <span className="font-bold">{easyCount}</span>
                </div>
                <Progress value={solved > 0 ? (easyCount / solved) * 100 : 0} className="h-2 [&>div]:bg-emerald-500" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-amber-600">Medium</span>
                  <span className="font-bold">{mediumCount}</span>
                </div>
                <Progress value={solved > 0 ? (mediumCount / solved) * 100 : 0} className="h-2 [&>div]:bg-amber-500" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-red-600">Hard</span>
                  <span className="font-bold">{hardCount}</span>
                </div>
                <Progress value={solved > 0 ? (hardCount / solved) * 100 : 0} className="h-2 [&>div]:bg-red-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Filters + Add Button */}
        <div className="flex flex-col md:flex-row gap-3 items-start md:items-center">
          <Select value={topicFilter} onValueChange={setTopicFilter}>
            <SelectTrigger className="w-full md:w-44">
              <SelectValue placeholder="Topic" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Topics</SelectItem>
              {TOPICS.map((t) => (
                <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>
              ))}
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
          <div className="flex-1" />
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
                <Plus className="w-4 h-4 mr-2" /> Add Problem
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add Coding Problem</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Problem Title *</Label>
                  <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Two Sum" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Platform</Label>
                    <Select value={form.platform} onValueChange={(v) => setForm({ ...form, platform: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {PLATFORMS.map((p) => (
                          <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Difficulty</Label>
                    <Select value={form.difficulty} onValueChange={(v) => setForm({ ...form, difficulty: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="easy">Easy</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Topic</Label>
                    <Select value={form.topic} onValueChange={(v) => setForm({ ...form, topic: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {TOPICS.map((t) => (
                          <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Status</Label>
                    <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="solved">Solved</SelectItem>
                        <SelectItem value="attempted">Attempted</SelectItem>
                        <SelectItem value="todo">To Do</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label>Problem URL</Label>
                  <Input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://leetcode.com/problems/..." />
                </div>
                <div>
                  <Label>Notes</Label>
                  <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Approach, time complexity..." rows={2} />
                </div>
                <Button onClick={addProblem} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                  Add Problem
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Problems List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <Card className="border-slate-200">
            <CardContent className="p-12 text-center">
              <Code2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">No problems tracked yet. Start adding your coding practice!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {filtered.map((p) => (
              <Card key={p.id} className="border-slate-200 hover:border-slate-300 transition-colors">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className={`w-2 h-10 rounded-full ${p.status === 'solved' ? 'bg-emerald-500' : p.status === 'attempted' ? 'bg-amber-500' : 'bg-blue-500'}`} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-medium text-slate-800 text-sm truncate">{p.title}</p>
                          {p.url && (
                            <a href={p.url} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="w-3.5 h-3.5 text-slate-400 hover:text-indigo-500" />
                            </a>
                          )}
                        </div>
                        <div className="flex gap-2 mt-1 flex-wrap">
                          <Badge className={`${getDiffColor(p.difficulty)} text-xs`}>{p.difficulty}</Badge>
                          <Badge className={`${getStatusColor(p.status)} text-xs`}>{p.status}</Badge>
                          <Badge variant="outline" className="text-xs capitalize">{p.topic}</Badge>
                          <Badge variant="outline" className="text-xs capitalize">{p.platform}</Badge>
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => deleteProblem(p.id)} className="text-slate-400 hover:text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}