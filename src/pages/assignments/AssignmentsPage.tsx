import React, { useState, useEffect, useRef } from 'react';
import {
  Calendar,
  CheckCircle2,
  Upload,
  Inbox,
  Paperclip,
  X,
  AlertCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { SEO } from '@/components/common/SEO';
import { assignmentsService } from '@/services/assignments.service';
import { Assignment, Submission, isAssignmentSubmitted } from '@/types/assignments.types';
import { formatDate } from '@/lib/utils';

export const AssignmentsPage: React.FC = () => {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [filter, setFilter] = useState<'all' | 'active' | 'submitted'>('all');
  const [loading, setLoading] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Submit / detail modal state
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [submitComment, setSubmitComment] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] = useState<Submission | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    loadAssignments();
  }, []);

  const loadAssignments = async () => {
    setLoading(true);
    try {
      const data = await assignmentsService.getAssignments();
      setAssignments(data || []);
    } catch {
      setAssignments([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenSubmit = async (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setSelectedFile(null);
    setSubmitComment('');
    setSubmitError(null);
    setSubmissionResult(null);
    setSubmitSuccess(false);

    try {
      const detail = await assignmentsService.getAssignmentDetail(assignment.id);
      if (detail) setSelectedAssignment(detail);
    } catch {
      // keep list item if detail call fails
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;

    if (!selectedFile && !submitComment.trim()) {
      setSubmitError("Kamida fayl yoki izoh kiritilishi shart.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await assignmentsService.submitAssignment(selectedAssignment.id, {
        file: selectedFile || undefined,
        comment: submitComment.trim() || undefined,
      });
      setSubmissionResult(res);
      setSubmitSuccess(true);
      setAssignments((prev) =>
        prev.map((a) => (a.id === selectedAssignment.id ? { ...a, submitted: 'true' } : a))
      );
      setTimeout(() => {
        setSelectedAssignment(null);
        setSubmitSuccess(false);
      }, 1500);
    } catch (err: any) {
      const data = err?.response?.data;
      const msg =
        data?.detail ||
        (Array.isArray(data?.file) ? data.file[0] : data?.file) ||
        (Array.isArray(data?.comment) ? data.comment[0] : data?.comment) ||
        "Topshiriqni yuborishda xatolik yuz berdi";
      setSubmitError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredAssignments = assignments.filter((a) => {
    if (filter === 'active') return !isAssignmentSubmitted(a);
    if (filter === 'submitted') return isAssignmentSubmitted(a);
    return true;
  });

  const getKindBadge = (kind: string, display: string) => {
    switch (kind) {
      case 'bsb':
        return <Badge variant="destructive">{display || 'BSB'}</Badge>;
      case 'control':
        return <Badge variant="warning">{display || 'Nazorat'}</Badge>;
      case 'practice':
        return <Badge variant="info">{display || 'Amaliyot'}</Badge>;
      case 'test':
        return <Badge variant="purple">{display || 'Test'}</Badge>;
      default:
        return <Badge variant="outline">{display}</Badge>;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <SEO
        title="Topshiriqlar & Amaliyot"
        description="3-Politexnikum talaba amaliy ishlari, BSB, nazorat topshiriqlari va muddatlari."
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Topshiriqlar & BSB</h2>
          <p className="text-sm text-muted-foreground">
            Fanlar bo'yicha mustaqil ish, amaliy topshiriqlar va nazorat muddatlari
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-2xl self-start sm:self-auto">
          <button
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filter === 'all'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Barchasi ({assignments.length})
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filter === 'active'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Faol ({assignments.filter((a) => !isAssignmentSubmitted(a)).length})
          </button>
          <button
            onClick={() => setFilter('submitted')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filter === 'submitted'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Topshirilgan ({assignments.filter((a) => isAssignmentSubmitted(a)).length})
          </button>
        </div>
      </div>

      {/* Assignments Cards Grid */}
      {loading ? (
        <div className="py-16 text-center text-xs text-muted-foreground flex justify-center items-center gap-2">
          <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          Yuklanmoqda...
        </div>
      ) : filteredAssignments.length === 0 ? (
        <Card className="py-16 text-center rounded-2xl">
          <CardContent className="space-y-2">
            <Inbox className="h-10 w-10 text-muted-foreground mx-auto opacity-40" />
            <p className="text-sm font-semibold text-foreground">Topshiriqlar mavjud emas</p>
            <p className="text-xs text-muted-foreground">Hozircha bu bo'limda vazifa topilmadi.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredAssignments.map((assignment) => {
            const submitted = isAssignmentSubmitted(assignment);
            return (
              <Card
                key={assignment.id}
                className={`hover:border-primary/50 transition-all rounded-2xl shadow-sm ${
                  submitted ? 'bg-card/60' : 'bg-card'
                }`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-primary block">
                        {assignment.subject}
                      </span>
                      <CardTitle className="text-base font-bold leading-snug">
                        {assignment.title}
                      </CardTitle>
                    </div>
                    {getKindBadge(assignment.kind, assignment.kind_display)}
                  </div>
                  {assignment.description && (
                    <CardDescription className="text-xs line-clamp-2 mt-1">
                      {assignment.description}
                    </CardDescription>
                  )}
                </CardHeader>

                <CardContent className="pt-0 space-y-4">
                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/60">
                    <span className="flex items-center gap-1 font-mono">
                      <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                      Muddat: {formatDate(assignment.due_date)}
                    </span>
                    <span className={`font-semibold ${submitted ? 'text-emerald-500' : 'text-amber-500'}`}>
                      {submitted ? 'Topshirilgan' : assignment.days_left}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-muted-foreground">
                      {assignment.max_score ? (
                        <>Maksimal ball: <strong className="text-foreground">{assignment.max_score}</strong></>
                      ) : (
                        <>Turi: <strong className="text-foreground">{assignment.kind_display}</strong></>
                      )}
                    </span>

                    <div className="flex items-center gap-2">
                      {submitted && (
                        <Badge variant="success" className="gap-1 py-1 px-2.5">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Yuborilgan
                        </Badge>
                      )}
                      <Button
                        size="sm"
                        variant={submitted ? 'outline' : 'default'}
                        className="rounded-xl text-xs gap-1.5 h-8 font-semibold shadow-xs"
                        onClick={() => handleOpenSubmit(assignment)}
                      >
                        <Upload className="h-3.5 w-3.5" /> {submitted ? 'Yangilash' : 'Topshirish'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Submission Dialog Modal */}
      {selectedAssignment && (
        <Dialog open={!!selectedAssignment} onOpenChange={() => setSelectedAssignment(null)}>
          <DialogContent className="max-w-md rounded-3xl">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold">Vazifani topshirish</DialogTitle>
              <DialogDescription className="text-xs">
                {selectedAssignment.subject} — {selectedAssignment.title}
              </DialogDescription>
            </DialogHeader>

            {submitSuccess ? (
              <div className="py-6 text-center space-y-3">
                <div className="h-12 w-12 rounded-full bg-emerald-500/10 text-emerald-500 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h4 className="font-bold text-base text-foreground">Topshiriq yuborildi!</h4>
                <p className="text-xs text-muted-foreground">
                  {submissionResult?.is_late
                    ? "Vazifa muddatdan keyin topshirildi (kechikkan)."
                    : "O'qituvchi tekshirib chiqqach natijangiz tizimda e'lon qilinadi."}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                {submitError && (
                  <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Fayl yuklash (pdf, doc, docx, zip, png, jpg, txt)
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.zip,.png,.jpg,.jpeg,.txt"
                    className="hidden"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  />
                  {selectedFile ? (
                    <div className="flex items-center justify-between p-2.5 rounded-xl border border-primary/40 bg-primary/5 text-xs">
                      <span className="truncate font-medium flex items-center gap-2">
                        <Paperclip className="h-3.5 w-3.5 text-primary shrink-0" />
                        {selectedFile.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedFile(null)}
                        className="text-muted-foreground hover:text-destructive ml-2"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full h-10 rounded-xl text-xs gap-2 justify-start text-muted-foreground"
                    >
                      <Paperclip className="h-4 w-4" /> Kompyuterdan fayl tanlash...
                    </Button>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Izoh yoki qaydlar
                  </label>
                  <textarea
                    value={submitComment}
                    onChange={(e) => setSubmitComment(e.target.value)}
                    placeholder="O'qituvchiga izoh yoki havola..."
                    rows={3}
                    className="w-full rounded-xl border border-input bg-transparent px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                <DialogFooter className="gap-2 sm:gap-0 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSelectedAssignment(null)}
                    className="rounded-xl text-xs"
                  >
                    Bekor qilish
                  </Button>
                  <Button
                    type="submit"
                    variant="gradient"
                    className="rounded-xl text-xs font-semibold"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Yuborilmoqda...' : 'Topshiriqni yuborish'}
                  </Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
