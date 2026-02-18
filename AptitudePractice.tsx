import { useEffect, useState, useCallback } from 'react';
import { client } from '@/lib/api';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
  Brain,
  Clock,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Play,
  Trophy,
  Target,
  Zap,
} from 'lucide-react';

interface AptitudeQuestion {
  id: number;
  question: string;
  category: string;
  difficulty: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
  explanation: string;
}

type QuizState = 'setup' | 'active' | 'review';

export default function AptitudePracticePage() {
  const [allQuestions, setAllQuestions] = useState<AptitudeQuestion[]>([]);
  const [quizQuestions, setQuizQuestions] = useState<AptitudeQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showExplanation, setShowExplanation] = useState(false);
  const [quizState, setQuizState] = useState<QuizState>('setup');
  const [timer, setTimer] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQuestions();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerActive) {
      interval = setInterval(() => setTimer((t) => t + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive]);

  const loadQuestions = async () => {
    try {
      const res = await client.entities.aptitude_questions.query({ limit: 100 });
      setAllQuestions(res.data?.items || []);
    } catch (e) {
      console.error('Failed to load aptitude questions', e);
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = useCallback(() => {
    let pool = [...allQuestions];
    if (categoryFilter !== 'all') pool = pool.filter((q) => q.category === categoryFilter);
    if (difficultyFilter !== 'all') pool = pool.filter((q) => q.difficulty === difficultyFilter);
    // Shuffle
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const selected = pool.slice(0, 10);
    if (selected.length === 0) return;
    setQuizQuestions(selected);
    setCurrentIndex(0);
    setAnswers({});
    setSelectedAnswer(null);
    setShowExplanation(false);
    setTimer(0);
    setTimerActive(true);
    setQuizState('active');
  }, [allQuestions, categoryFilter, difficultyFilter]);

  const handleAnswer = (option: string) => {
    if (showExplanation) return;
    setSelectedAnswer(option);
    setShowExplanation(true);
    setAnswers((prev) => ({ ...prev, [currentIndex]: option }));
  };

  const nextQuestion = () => {
    if (currentIndex < quizQuestions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      setTimerActive(false);
      setQuizState('review');
    }
  };

  const getScore = () => {
    let correct = 0;
    quizQuestions.forEach((q, i) => {
      if (answers[i] === q.correct_answer) correct++;
    });
    return correct;
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const currentQ = quizQuestions[currentIndex];
  const score = getScore();
  const percentage = quizQuestions.length > 0 ? Math.round((score / quizQuestions.length) * 100) : 0;

  const getOptionStyle = (option: string) => {
    if (!showExplanation) {
      return selectedAnswer === option
        ? 'border-indigo-500 bg-indigo-50'
        : 'border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50';
    }
    if (option === currentQ?.correct_answer) return 'border-emerald-500 bg-emerald-50';
    if (option === selectedAnswer && option !== currentQ?.correct_answer)
      return 'border-red-500 bg-red-50';
    return 'border-slate-200 opacity-50';
  };

  const categoryStats = {
    quantitative: allQuestions.filter((q) => q.category === 'quantitative').length,
    logical: allQuestions.filter((q) => q.category === 'logical').length,
    verbal: allQuestions.filter((q) => q.category === 'verbal').length,
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 p-6 md:p-8">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Brain className="w-8 h-8" />
            Aptitude Practice
          </h1>
          <p className="text-amber-100">
            Sharpen your quantitative, logical reasoning, and verbal skills with timed practice tests.
          </p>
        </div>

        {/* Setup Screen */}
        {quizState === 'setup' && (
          <>
            {/* Category Stats */}
            <div className="grid grid-cols-3 gap-3">
              {Object.entries(categoryStats).map(([cat, count]) => (
                <Card key={cat} className="border-slate-200">
                  <CardContent className="p-4 text-center">
                    <p className="text-2xl font-bold text-slate-800">{count}</p>
                    <p className="text-xs text-slate-500 capitalize">{cat}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="text-lg">Configure Your Quiz</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-1 block">Category</label>
                    <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        <SelectItem value="quantitative">Quantitative</SelectItem>
                        <SelectItem value="logical">Logical Reasoning</SelectItem>
                        <SelectItem value="verbal">Verbal Ability</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-1 block">Difficulty</label>
                    <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Levels</SelectItem>
                        <SelectItem value="easy">Easy</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button
                  onClick={startQuiz}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-white py-6 text-lg"
                  disabled={loading || allQuestions.length === 0}
                >
                  <Play className="w-5 h-5 mr-2" />
                  Start Quiz (10 Questions)
                </Button>
              </CardContent>
            </Card>
          </>
        )}

        {/* Active Quiz */}
        {quizState === 'active' && currentQ && (
          <>
            {/* Progress Bar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="text-sm">
                  Q {currentIndex + 1}/{quizQuestions.length}
                </Badge>
                <Badge className="bg-amber-100 text-amber-700">
                  <Clock className="w-3 h-3 mr-1" />
                  {formatTime(timer)}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={`${currentQ.difficulty === 'easy' ? 'bg-emerald-100 text-emerald-700' : currentQ.difficulty === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                  {currentQ.difficulty}
                </Badge>
                <Badge variant="outline" className="capitalize">{currentQ.category}</Badge>
              </div>
            </div>
            <Progress value={((currentIndex + 1) / quizQuestions.length) * 100} className="h-2" />

            {/* Question Card */}
            <Card className="border-slate-200">
              <CardContent className="p-6">
                <p className="text-lg font-medium text-slate-800 mb-6">{currentQ.question}</p>

                <div className="space-y-3">
                  {[
                    { key: 'A', value: currentQ.option_a },
                    { key: 'B', value: currentQ.option_b },
                    { key: 'C', value: currentQ.option_c },
                    { key: 'D', value: currentQ.option_d },
                  ].map((opt) => (
                    <button
                      key={opt.key}
                      onClick={() => handleAnswer(opt.key)}
                      disabled={showExplanation}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${getOptionStyle(opt.key)}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-600">
                          {opt.key}
                        </span>
                        <span className="text-sm text-slate-700">{opt.value}</span>
                        {showExplanation && opt.key === currentQ.correct_answer && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 ml-auto" />
                        )}
                        {showExplanation &&
                          opt.key === selectedAnswer &&
                          opt.key !== currentQ.correct_answer && (
                            <XCircle className="w-5 h-5 text-red-500 ml-auto" />
                          )}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Explanation */}
                {showExplanation && (
                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm font-medium text-blue-800 mb-1">Explanation</p>
                    <p className="text-sm text-blue-700">{currentQ.explanation}</p>
                  </div>
                )}

                {showExplanation && (
                  <Button onClick={nextQuestion} className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 text-white">
                    {currentIndex < quizQuestions.length - 1 ? 'Next Question →' : 'View Results'}
                  </Button>
                )}
              </CardContent>
            </Card>
          </>
        )}

        {/* Review Screen */}
        {quizState === 'review' && (
          <>
            <Card className="border-slate-200">
              <CardContent className="p-8 text-center">
                <Trophy className={`w-16 h-16 mx-auto mb-4 ${percentage >= 70 ? 'text-amber-500' : percentage >= 40 ? 'text-blue-500' : 'text-slate-400'}`} />
                <h2 className="text-3xl font-bold text-slate-800 mb-2">
                  {score}/{quizQuestions.length}
                </h2>
                <p className="text-slate-500 mb-1">Score: {percentage}%</p>
                <p className="text-sm text-slate-400 mb-6">Time: {formatTime(timer)}</p>

                <div className="flex items-center justify-center gap-4 mb-6">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-1">
                      <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                    </div>
                    <p className="text-sm font-medium text-slate-700">{score} Correct</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-1">
                      <XCircle className="w-6 h-6 text-red-600" />
                    </div>
                    <p className="text-sm font-medium text-slate-700">{quizQuestions.length - score} Wrong</p>
                  </div>
                </div>

                <div className="flex gap-3 justify-center">
                  <Button onClick={startQuiz} className="bg-amber-500 hover:bg-amber-600 text-white">
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Retry Quiz
                  </Button>
                  <Button variant="outline" onClick={() => setQuizState('setup')}>
                    New Quiz
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Answer Review */}
            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="text-lg">Answer Review</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {quizQuestions.map((q, i) => {
                  const userAns = answers[i];
                  const isCorrect = userAns === q.correct_answer;
                  return (
                    <div key={q.id} className={`p-4 rounded-lg border ${isCorrect ? 'border-emerald-200 bg-emerald-50/50' : 'border-red-200 bg-red-50/50'}`}>
                      <div className="flex items-start gap-2 mb-2">
                        {isCorrect ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-0.5" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-500 mt-0.5" />
                        )}
                        <p className="text-sm font-medium text-slate-800">{q.question}</p>
                      </div>
                      <p className="text-xs text-slate-500 ml-7">
                        Your answer: <span className="font-medium">{userAns}</span> | Correct: <span className="font-medium">{q.correct_answer}</span>
                      </p>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </Layout>
  );
}