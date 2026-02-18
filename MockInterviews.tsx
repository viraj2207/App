import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { client } from '@/lib/api';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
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
import {
  Calendar,
  Plus,
  Trash2,
  Clock,
  Users,
  Building2,
  Star,
  CheckCircle2,
  LogIn,
  Loader2,
  Sparkles,
  MessageSquare,
} from 'lucide-react';
import { toast } from 'sonner';

interface MockInterview {
  id: number;
  user_id: string;
  interview_type: string;
  scheduled_date: string;
  partner_name: string;
  company_focus: string;
  status: string;
  notes: string;
  rating: number;
}

export default function MockInterviewsPage() {
  const { user, login } = useAuth();
  const [interviews, setInterviews] = useState<MockInterview[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [roadmapDialog, setRoadmapDialog] = useState(false);
  const [roadmapCompany, setRoadmapCompany] = useState('');
  const [roadmapContent, setRoadmapContent] = useState('');
  const [generatingRoadmap, setGeneratingRoadmap] = useState(false);
  const [form, setForm] = useState({
    interview_type: 'technical',
    scheduled_date: '',
    partner_name: '',
    company_focus: '',
    status: 'scheduled',
    notes: '',
    rating: 0,
  });

  useEffect(() => {
    if (user) loadInterviews();
    else setLoading(false);
  }, [user]);

  const loadInterviews = async () => {
    try {
      const res = await client.entities.mock_interviews.query({ sort: '-scheduled_date', limit: 50 });
      setInterviews(res.data?.items || []);
    } catch (e) {
      console.error('Failed to load interviews', e);
    } finally {
      setLoading(false);
    }
  };

  const addInterview = async () => {
    if (!form.scheduled_date) {
      toast.error('Please select a date');
      return;
    }
    try {
      await client.entities.mock_interviews.create({
        data: {
          ...form,
          scheduled_date: new Date(form.scheduled_date).toISOString(),
        },
      });
      toast.success('Interview scheduled!');
      setDialogOpen(false);
      setForm({ interview_type: 'technical', scheduled_date: '', partner_name: '', company_focus: '', status: 'scheduled', notes: '', rating: 0 });
      loadInterviews();
    } catch (e) {
      toast.error('Failed to schedule interview');
    }
  };

  const updateStatus = async (id: number, status: string) => {
    try {
      await client.entities.mock_interviews.update({ id, data: { status } });
      toast.success('Status updated');
      loadInterviews();
    } catch (e) {
      toast.error('Failed to update');
    }
  };

  const deleteInterview = async (id: number) => {
    try {
      await client.entities.mock_interviews.delete({ id });
      toast.success('Interview removed');
      loadInterviews();
    } catch (e) {
      toast.error('Failed to delete');
    }
  };

  const generateRoadmap = async () => {
    if (!roadmapCompany.trim()) {
      toast.error('Please enter a company name');
      return;
    }
    setGeneratingRoadmap(true);
    setRoadmapContent('');

    try {
      await client.ai.gentxt({
        messages: [
          {
            role: 'system',
            content: 'You are a placement preparation expert. Generate a detailed preparation roadmap for the given company. Include: 1) Company Overview & Culture, 2) Selection Process (rounds), 3) Technical Topics to Cover (with priority), 4) Recommended Resources, 5) Week-by-week preparation timeline (4 weeks), 6) Common mistakes to avoid. Format with clear headings and bullet points.',
          },
          {
            role: 'user',
            content: `Generate a detailed preparation roadmap for ${roadmapCompany} campus placement.`,
          },
        ],
        model: 'deepseek-v3.2',
        stream: true,
        onChunk: (chunk: any) => {
          setRoadmapContent((prev) => prev + (chunk.content || ''));
        },
        onComplete: () => {
          setGeneratingRoadmap(false);
        },
        onError: (error: any) => {
          toast.error(error?.message || 'Failed to generate roadmap');
          setGeneratingRoadmap(false);
        },
      });
    } catch (e: any) {
      toast.error(e?.message || 'Failed to generate roadmap');
      setGeneratingRoadmap(false);
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'technical': return 'bg-blue-100 text-blue-700';
      case 'hr': return 'bg-pink-100 text-pink-700';
      case 'system_design': return 'bg-purple-100 text-purple-700';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-700';
      case 'completed': return 'bg-emerald-100 text-emerald-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  const scheduled = interviews.filter((i) => i.status === 'scheduled').length;
  const completed = interviews.filter((i) => i.status === 'completed').length;

  if (!user) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto">
          <div className="rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 p-6 md:p-8 mb-8">
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 flex items-center gap-3">
              <Calendar className="w-8 h-8" /> Mock Interviews & Roadmaps
            </h1>
            <p className="text-cyan-100">Schedule mock interviews and get AI-generated preparation roadmaps.</p>
          </div>
          <Card className="border-slate-200">
            <CardContent className="p-12 text-center">
              <Calendar className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-slate-700 mb-2">Sign in to get started</h2>
              <p className="text-slate-500 mb-6">Schedule mock interviews and generate company-wise preparation roadmaps.</p>
              <Button onClick={login} className="bg-cyan-600 hover:bg-cyan-700 text-white">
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
        <div className="rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 p-6 md:p-8">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Calendar className="w-8 h-8" /> Mock Interviews & Roadmaps
          </h1>
          <p className="text-cyan-100">
            Schedule mock interviews with peers and generate AI-powered company preparation roadmaps.
          </p>
        </div>

        {/* Stats + Actions */}
        <div className="flex flex-col md:flex-row gap-4">
          <Card className="border-slate-200 flex-1">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xl font-bold text-slate-800">{scheduled}</p>
                <p className="text-xs text-slate-500">Scheduled</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-slate-200 flex-1">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-xl font-bold text-slate-800">{completed}</p>
                <p className="text-xs text-slate-500">Completed</p>
              </div>
            </CardContent>
          </Card>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-cyan-600 hover:bg-cyan-700 text-white h-auto py-4">
                <Plus className="w-4 h-4 mr-2" /> Schedule Interview
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Schedule Mock Interview</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Interview Type</Label>
                  <Select value={form.interview_type} onValueChange={(v) => setForm({ ...form, interview_type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="technical">Technical</SelectItem>
                      <SelectItem value="hr">HR / Behavioral</SelectItem>
                      <SelectItem value="system_design">System Design</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Date & Time</Label>
                  <Input type="datetime-local" value={form.scheduled_date} onChange={(e) => setForm({ ...form, scheduled_date: e.target.value })} />
                </div>
                <div>
                  <Label>Partner Name</Label>
                  <Input value={form.partner_name} onChange={(e) => setForm({ ...form, partner_name: e.target.value })} placeholder="Study buddy name" />
                </div>
                <div>
                  <Label>Company Focus</Label>
                  <Input value={form.company_focus} onChange={(e) => setForm({ ...form, company_focus: e.target.value })} placeholder="e.g., Google, Amazon" />
                </div>
                <div>
                  <Label>Notes</Label>
                  <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Topics to cover, preparation notes..." rows={3} />
                </div>
                <Button onClick={addInterview} className="w-full bg-cyan-600 hover:bg-cyan-700 text-white">
                  Schedule Interview
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={roadmapDialog} onOpenChange={setRoadmapDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" className="border-indigo-300 text-indigo-700 hover:bg-indigo-50 h-auto py-4">
                <Sparkles className="w-4 h-4 mr-2" /> AI Roadmap
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-500" />
                  Company Preparation Roadmap
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={roadmapCompany}
                    onChange={(e) => setRoadmapCompany(e.target.value)}
                    placeholder="Enter company name (e.g., Google, Amazon)"
                    className="flex-1"
                  />
                  <Button
                    onClick={generateRoadmap}
                    disabled={generatingRoadmap}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white"
                  >
                    {generatingRoadmap ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Generate'}
                  </Button>
                </div>
                {roadmapContent && (
                  <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 whitespace-pre-wrap text-sm text-slate-700 leading-relaxed">
                    {roadmapContent}
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Interviews List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-20 bg-slate-100 rounded-xl animate-pulse" />)}
          </div>
        ) : interviews.length === 0 ? (
          <Card className="border-slate-200">
            <CardContent className="p-12 text-center">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">No mock interviews scheduled yet. Click "Schedule Interview" to get started!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {interviews.map((interview) => (
              <Card key={interview.id} className="border-slate-200 hover:border-slate-300 transition-colors">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <Badge className={`${getTypeColor(interview.interview_type)} text-xs`}>
                          {interview.interview_type.replace('_', ' ')}
                        </Badge>
                        <Badge className={`${getStatusColor(interview.status)} text-xs`}>
                          {interview.status}
                        </Badge>
                        {interview.company_focus && (
                          <Badge variant="outline" className="text-xs">
                            <Building2 className="w-3 h-3 mr-1" />
                            {interview.company_focus}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-slate-600 mb-2">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {new Date(interview.scheduled_date).toLocaleString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
                          })}
                        </span>
                        {interview.partner_name && (
                          <span className="flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-slate-400" />
                            {interview.partner_name}
                          </span>
                        )}
                      </div>
                      {interview.notes && (
                        <p className="text-sm text-slate-500 flex items-start gap-1">
                          <MessageSquare className="w-3.5 h-3.5 mt-0.5 text-slate-400 flex-shrink-0" />
                          {interview.notes}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {interview.status === 'scheduled' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateStatus(interview.id, 'completed')}
                          className="text-emerald-600 border-emerald-200 hover:bg-emerald-50"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteInterview(interview.id)}
                        className="text-slate-400 hover:text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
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