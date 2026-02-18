import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { client } from '@/lib/api';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  FileText,
  Sparkles,
  Upload,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  TrendingUp,
  Target,
  LogIn,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';

const AI_RESUME_IMG = 'https://mgx-backend-cdn.metadl.com/generate/images/601106/2026-02-16/b042a47f-db2c-4201-bec5-4332c3f7a510.png';

interface AnalysisResult {
  overall_score: number;
  sections: {
    name: string;
    score: number;
    feedback: string;
    status: 'good' | 'warning' | 'critical';
  }[];
  strengths: string[];
  improvements: string[];
  ats_tips: string[];
  summary: string;
}

export default function ResumeAnalyzerPage() {
  const { user, login } = useAuth();
  const [resumeText, setResumeText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [streamContent, setStreamContent] = useState('');

  const analyzeResume = async () => {
    if (!resumeText.trim()) {
      toast.error('Please paste your resume text');
      return;
    }
    setAnalyzing(true);
    setResult(null);
    setStreamContent('');

    try {
      const systemPrompt = `You are an expert resume analyzer and career coach. Analyze the following resume and provide detailed feedback in VALID JSON format only. No markdown, no code blocks, just pure JSON.

The JSON must have this exact structure:
{
  "overall_score": <number 0-100>,
  "sections": [
    {"name": "Contact Information", "score": <0-100>, "feedback": "<string>", "status": "<good|warning|critical>"},
    {"name": "Professional Summary", "score": <0-100>, "feedback": "<string>", "status": "<good|warning|critical>"},
    {"name": "Work Experience", "score": <0-100>, "feedback": "<string>", "status": "<good|warning|critical>"},
    {"name": "Skills", "score": <0-100>, "feedback": "<string>", "status": "<good|warning|critical>"},
    {"name": "Education", "score": <0-100>, "feedback": "<string>", "status": "<good|warning|critical>"},
    {"name": "Formatting & Structure", "score": <0-100>, "feedback": "<string>", "status": "<good|warning|critical>"}
  ],
  "strengths": ["<string>", "<string>", "<string>"],
  "improvements": ["<string>", "<string>", "<string>"],
  "ats_tips": ["<string>", "<string>", "<string>"],
  "summary": "<brief overall summary string>"
}`;

      let fullContent = '';
      await client.ai.gentxt({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Analyze this resume:\n\n${resumeText}` },
        ],
        model: 'deepseek-v3.2',
        stream: true,
        onChunk: (chunk: any) => {
          fullContent += chunk.content || '';
          setStreamContent(fullContent);
        },
        onComplete: () => {
          try {
            // Extract JSON from the response
            let jsonStr = fullContent.trim();
            const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
            if (jsonMatch) jsonStr = jsonMatch[0];
            const parsed = JSON.parse(jsonStr) as AnalysisResult;
            setResult(parsed);

            // Save to backend
            client.entities.resumes.create({
              data: {
                resume_text: resumeText.substring(0, 5000),
                ai_feedback: JSON.stringify(parsed),
                overall_score: parsed.overall_score,
                uploaded_at: new Date().toISOString(),
              },
            }).catch(() => {});
          } catch {
            toast.error('Failed to parse AI response. Please try again.');
          }
          setAnalyzing(false);
        },
        onError: (error: any) => {
          toast.error(error?.message || 'AI analysis failed');
          setAnalyzing(false);
        },
      });
    } catch (e: any) {
      toast.error(e?.message || 'Failed to analyze resume');
      setAnalyzing(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'good': return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case 'critical': return <XCircle className="w-5 h-5 text-red-500" />;
      default: return null;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600';
    if (score >= 60) return 'text-amber-600';
    return 'text-red-600';
  };

  if (!user) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto">
          <div className="rounded-2xl bg-gradient-to-r from-rose-500 to-pink-600 p-6 md:p-8 mb-8">
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 flex items-center gap-3">
              <FileText className="w-8 h-8" /> AI Resume Analyzer
            </h1>
            <p className="text-rose-100">Get AI-powered feedback on your resume.</p>
          </div>
          <Card className="border-slate-200">
            <CardContent className="p-12 text-center">
              <img src={AI_RESUME_IMG} alt="AI Resume" className="w-48 h-48 object-cover rounded-2xl mx-auto mb-6 opacity-80" />
              <h2 className="text-xl font-semibold text-slate-700 mb-2">Sign in to analyze your resume</h2>
              <p className="text-slate-500 mb-6">Get detailed AI feedback on formatting, keywords, ATS compatibility, and more.</p>
              <Button onClick={login} className="bg-rose-600 hover:bg-rose-700 text-white">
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
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="rounded-2xl bg-gradient-to-r from-rose-500 to-pink-600 p-6 md:p-8">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <FileText className="w-8 h-8" /> AI Resume Analyzer
          </h1>
          <p className="text-rose-100">
            Paste your resume text below and get instant AI-powered feedback with scoring and improvement suggestions.
          </p>
        </div>

        {/* Input Section */}
        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Upload className="w-5 h-5 text-slate-500" />
              Paste Your Resume
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your entire resume text here... Include your name, contact info, summary, experience, skills, education, etc."
              rows={12}
              className="font-mono text-sm"
            />
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-400">{resumeText.length} characters</p>
              <Button
                onClick={analyzeResume}
                disabled={analyzing || !resumeText.trim()}
                className="bg-rose-600 hover:bg-rose-700 text-white"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" /> Analyze Resume
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Streaming indicator */}
        {analyzing && streamContent && (
          <Card className="border-slate-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Loader2 className="w-4 h-4 animate-spin text-rose-500" />
                <span className="text-sm font-medium text-slate-600">AI is analyzing your resume...</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-rose-500 to-pink-500 rounded-full animate-pulse" style={{ width: '60%' }} />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {result && (
          <>
            {/* Overall Score */}
            <Card className="border-slate-200">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row items-center gap-6">
                  <div className="relative w-32 h-32">
                    <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                      <circle cx="60" cy="60" r="50" fill="none" stroke="#e2e8f0" strokeWidth="10" />
                      <circle
                        cx="60" cy="60" r="50" fill="none"
                        stroke={result.overall_score >= 80 ? '#10b981' : result.overall_score >= 60 ? '#f59e0b' : '#ef4444'}
                        strokeWidth="10"
                        strokeDasharray={`${(result.overall_score / 100) * 314} 314`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className={`text-3xl font-bold ${getScoreColor(result.overall_score)}`}>
                        {result.overall_score}
                      </span>
                    </div>
                  </div>
                  <div className="flex-1 text-center md:text-left">
                    <h2 className="text-xl font-bold text-slate-800 mb-2">Overall Resume Score</h2>
                    <p className="text-slate-600 text-sm">{result.summary}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Section Scores */}
            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Target className="w-5 h-5 text-indigo-500" />
                  Section Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {result.sections.map((section, i) => (
                  <div key={i} className="p-4 rounded-lg bg-slate-50">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(section.status)}
                        <span className="font-medium text-slate-800">{section.name}</span>
                      </div>
                      <span className={`font-bold ${getScoreColor(section.score)}`}>{section.score}/100</span>
                    </div>
                    <Progress value={section.score} className="h-2 mb-2" />
                    <p className="text-sm text-slate-600">{section.feedback}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Strengths & Improvements */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-emerald-200 bg-emerald-50/30">
                <CardHeader>
                  <CardTitle className="text-lg text-emerald-700 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" /> Strengths
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {result.strengths.map((s, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-emerald-800">
                        <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0 text-emerald-500" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-amber-200 bg-amber-50/30">
                <CardHeader>
                  <CardTitle className="text-lg text-amber-700 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" /> Improvements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {result.improvements.map((s, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-amber-800">
                        <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0 text-amber-500" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            {/* ATS Tips */}
            <Card className="border-blue-200 bg-blue-50/30">
              <CardHeader>
                <CardTitle className="text-lg text-blue-700 flex items-center gap-2">
                  <Sparkles className="w-5 h-5" /> ATS Optimization Tips
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {result.ats_tips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-blue-800">
                      <Badge className="bg-blue-100 text-blue-700 text-xs mt-0.5">{i + 1}</Badge>
                      {tip}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </Layout>
  );
}