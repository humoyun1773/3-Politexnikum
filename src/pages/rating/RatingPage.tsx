import React, { useState, useEffect } from 'react';
import { Trophy, Crown, Users, Inbox, Medal, TrendingUp, CalendarCheck, Hash, Award } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { SEO } from '@/components/common/SEO';
import { ratingService } from '@/services/rating.service';
import { RatingItem } from '@/types/rating.types';

const RankIcon: React.FC<{ rank: number }> = ({ rank }) => {
  if (rank === 1) {
    return (
      <span
        className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-400/15 text-amber-500"
        title="1-o'rin"
        aria-label="1-o'rin"
      >
        <Crown className="h-4 w-4 fill-amber-400/20" aria-hidden="true" />
      </span>
    );
  }

  if (rank === 2) {
    return (
      <span
        className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-400/30 bg-slate-400/15 text-slate-400"
        title="2-o'rin"
        aria-label="2-o'rin"
      >
        <Medal className="h-4 w-4" aria-hidden="true" />
      </span>
    );
  }

  if (rank === 3) {
    return (
      <span
        className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-orange-500/30 bg-orange-500/15 text-orange-500"
        title="3-o'rin"
        aria-label="3-o'rin"
      >
        <Medal className="h-4 w-4" aria-hidden="true" />
      </span>
    );
  }

  return (
    <span
      className="inline-flex h-8 min-w-8 items-center justify-center gap-0.5 rounded-xl border border-border/70 bg-muted/40 px-2 text-muted-foreground"
      title={`${rank}-o'rin`}
      aria-label={`${rank}-o'rin`}
    >
      <Hash className="h-3.5 w-3.5" aria-hidden="true" />
      <span className="text-xs font-extrabold">{rank}</span>
    </span>
  );
};

const getAvgGrade = (item: RatingItem): string | number => {
  const val = item.average_grade ?? item.average_score ?? item.avg_score;
  return typeof val === 'number' || typeof val === 'string' ? val : '—';
};

const getStudentName = (item: RatingItem): string =>
  typeof item.full_name === 'string' ? item.full_name : "Noma’lum talaba";

export const RatingPage: React.FC = () => {
  const [rating, setRating] = useState<RatingItem[]>([]);
  const [myRank, setMyRank] = useState<RatingItem | number | null>(null);
  const [scope, setScope] = useState<'group' | 'all'>('group');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRating();
  }, [scope]);

  const loadRating = async () => {
    setLoading(true);
    try {
      const data = await ratingService.getRating({ scope });
      setRating(data.top || []);
      setMyRank(data.my_rank ?? null);
    } catch {
      setRating([]);
      setMyRank(null);
    } finally {
      setLoading(false);
    }
  };

  const top3 = rating.slice(0, 3);
  const first = top3.find((r) => r.rank === 1) || top3[0];
  const second = top3.find((r) => r.rank === 2) || top3[1];
  const third = top3.find((r) => r.rank === 3) || top3[2];

  const myRankNumber =
    typeof myRank === 'number'
      ? myRank
      : myRank && typeof myRank === 'object'
      ? myRank.rank
      : null;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <SEO
        title="Talabalar reytingi"
        description="3-Politexnikum talabalarining umumiy o'zlashtirish va davomat bo'yicha akademik reytingi."
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Talabalar reytingi</h2>
          <p className="text-sm text-muted-foreground">
            O'rtacha baho ko'rsatkichlari bo'yicha talabalar peshqadamligi (Top 20)
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          {myRankNumber !== null && (
            <Badge variant="outline" className="gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold">
              <Award className="h-3.5 w-3.5 text-primary" /> Sizning o'rningiz: #{myRankNumber}
            </Badge>
          )}
          {/* Scope Switcher */}
          <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-2xl">
            <button
              onClick={() => setScope('group')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                scope === 'group'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Guruh bo'yicha
            </button>
            <button
              onClick={() => setScope('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                scope === 'all'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Barcha talabalar
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-muted-foreground flex justify-center items-center gap-2">
          <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          Reyting yuklanmoqda...
        </div>
      ) : rating.length === 0 ? (
        <Card className="py-16 text-center rounded-2xl">
          <CardContent className="space-y-2">
            <Inbox className="h-10 w-10 text-muted-foreground mx-auto opacity-40" />
            <p className="text-sm font-semibold text-foreground">Reyting ma'lumotlari topilmadi</p>
            <p className="text-xs text-muted-foreground">Hozircha baholash jurnali bo'yicha reyting hisoblanmagan.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Top 3 podium */}
          <section className="relative overflow-hidden rounded-3xl border border-white/20 bg-slate-950/35 p-4 sm:p-6 lg:p-8 shadow-xl shadow-black/10">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(251,191,36,0.16),transparent_36%),radial-gradient(circle_at_10%_90%,rgba(99,102,241,0.14),transparent_30%),radial-gradient(circle_at_90%_90%,rgba(249,115,22,0.12),transparent_30%)]" />
            <div className="relative mb-5 flex items-center justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-amber-400">
                  <Trophy className="h-4 w-4" /> Kuchli uchlik
                </p>
                <h3 className="mt-1 text-lg font-bold text-white sm:text-xl">Reyting peshqadamlari</h3>
              </div>
              <Badge className="hidden sm:inline-flex border-white/10 bg-white/10 text-white hover:bg-white/10">
                Top 3
              </Badge>
            </div>

            <div className="relative grid grid-cols-1 gap-3 md:grid-cols-3 md:items-end lg:gap-5">
              {/* 2nd Place */}
              {second && (
                <Card className="group order-2 md:order-1 relative overflow-hidden rounded-2xl border-white/15 bg-white/[0.07] p-4 text-white shadow-none backdrop-blur-md transition-transform duration-300 hover:-translate-y-1 md:min-h-[248px]">
                  <div className="absolute -right-7 -top-8 text-[112px] font-black leading-none text-white/[0.035]">2</div>
                  <div className="relative flex items-start justify-between">
                    <div className="relative">
                      <Avatar className="h-14 w-14 border-2 border-slate-300/70 ring-4 ring-slate-300/10">
                        <AvatarFallback className="bg-gradient-to-br from-slate-200 to-slate-500 text-slate-900 font-black text-lg">
                          {getStudentName(second)[0] || '2'}
                        </AvatarFallback>
                      </Avatar>
                      <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-slate-800 bg-slate-200 text-xs font-black text-slate-900">
                        {second.rank ?? 2}
                      </span>
                    </div>
                    <Medal className="h-7 w-7 text-slate-300" />
                  </div>
                  <div className="relative mt-4 min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-300">{second.rank ?? 2}-o'rin</p>
                    <h4 className="mt-1 truncate text-base font-bold">{getStudentName(second)}</h4>
                    <p className="text-xs text-white/55">{second.group || 'Guruh ko‘rsatilmagan'}</p>
                  </div>
                  <div className="relative mt-4 grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-black/20 p-3">
                      <span className="flex items-center gap-1 text-[10px] text-white/50"><TrendingUp className="h-3 w-3" /> O'rtacha baho</span>
                      <strong className="mt-1 block text-lg font-extrabold">{getAvgGrade(second)}</strong>
                    </div>
                    <div className="rounded-xl bg-black/20 p-3">
                      <span className="flex items-center gap-1 text-[10px] text-white/50"><CalendarCheck className="h-3 w-3" /> Davomat</span>
                      <strong className="mt-1 block text-lg font-extrabold">{second.attendance_rate ?? '—'}%</strong>
                    </div>
                  </div>
                </Card>
              )}

              {/* 1st Place */}
              {first && (
                <Card className="group order-1 md:order-2 relative overflow-hidden rounded-2xl border-amber-300/45 bg-gradient-to-b from-amber-400/25 via-amber-500/10 to-white/[0.07] p-4 text-white shadow-xl shadow-amber-950/20 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1 md:min-h-[280px]">
                  <div className="absolute -right-8 -top-10 text-[136px] font-black leading-none text-amber-300/[0.07]">1</div>
                  <div className="relative flex items-start justify-between">
                    <div className="relative pt-2">
                      <Crown className="absolute -top-4 left-1/2 h-7 w-7 -translate-x-1/2 -rotate-6 fill-amber-400/20 text-amber-300" />
                      <Avatar className="h-16 w-16 border-2 border-amber-300 ring-4 ring-amber-300/15 shadow-lg shadow-amber-500/20">
                        <AvatarFallback className="bg-gradient-to-br from-amber-200 via-amber-400 to-orange-500 text-amber-950 font-black text-xl">
                          {getStudentName(first)[0] || '1'}
                        </AvatarFallback>
                      </Avatar>
                      <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-slate-900 bg-amber-400 text-xs font-black text-amber-950">
                        {first.rank ?? 1}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-300/15 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-200">
                      <Trophy className="h-3 w-3" /> Peshqadam
                    </span>
                  </div>
                  <div className="relative mt-5 min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-amber-300">{first.rank ?? 1}-o'rin</p>
                    <h4 className="mt-1 truncate text-lg font-extrabold">{getStudentName(first)}</h4>
                    <p className="text-xs text-white/60">{first.group || 'Guruh ko‘rsatilmagan'}</p>
                  </div>
                  <div className="relative mt-4 grid grid-cols-2 gap-2">
                    <div className="rounded-xl border border-amber-300/10 bg-black/20 p-3">
                      <span className="flex items-center gap-1 text-[10px] text-amber-100/60"><TrendingUp className="h-3 w-3" /> O'rtacha baho</span>
                      <strong className="mt-1 block text-xl font-black text-amber-300">{getAvgGrade(first)}</strong>
                    </div>
                    <div className="rounded-xl border border-amber-300/10 bg-black/20 p-3">
                      <span className="flex items-center gap-1 text-[10px] text-amber-100/60"><CalendarCheck className="h-3 w-3" /> Davomat</span>
                      <strong className="mt-1 block text-xl font-black">{first.attendance_rate ?? '—'}%</strong>
                    </div>
                  </div>
                </Card>
              )}

              {/* 3rd Place */}
              {third && (
                <Card className="group order-3 relative overflow-hidden rounded-2xl border-orange-300/20 bg-white/[0.07] p-4 text-white shadow-none backdrop-blur-md transition-transform duration-300 hover:-translate-y-1 md:min-h-[232px]">
                  <div className="absolute -right-7 -top-8 text-[112px] font-black leading-none text-orange-300/[0.045]">3</div>
                  <div className="relative flex items-start justify-between">
                    <div className="relative">
                      <Avatar className="h-14 w-14 border-2 border-orange-400/70 ring-4 ring-orange-400/10">
                        <AvatarFallback className="bg-gradient-to-br from-orange-300 to-amber-700 text-orange-950 font-black text-lg">
                          {getStudentName(third)[0] || '3'}
                        </AvatarFallback>
                      </Avatar>
                      <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-slate-800 bg-orange-500 text-xs font-black text-white">
                        {third.rank ?? 3}
                      </span>
                    </div>
                    <Medal className="h-7 w-7 text-orange-400" />
                  </div>
                  <div className="relative mt-4 min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-orange-300">{third.rank ?? 3}-o'rin</p>
                    <h4 className="mt-1 truncate text-base font-bold">{getStudentName(third)}</h4>
                    <p className="text-xs text-white/55">{third.group || 'Guruh ko‘rsatilmagan'}</p>
                  </div>
                  <div className="relative mt-4 grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-black/20 p-3">
                      <span className="flex items-center gap-1 text-[10px] text-white/50"><TrendingUp className="h-3 w-3" /> O'rtacha baho</span>
                      <strong className="mt-1 block text-lg font-extrabold">{getAvgGrade(third)}</strong>
                    </div>
                    <div className="rounded-xl bg-black/20 p-3">
                      <span className="flex items-center gap-1 text-[10px] text-white/50"><CalendarCheck className="h-3 w-3" /> Davomat</span>
                      <strong className="mt-1 block text-lg font-extrabold">{third.attendance_rate ?? '—'}%</strong>
                    </div>
                  </div>
                </Card>
              )}
            </div>
          </section>

          {/* Leaderboard Table */}
          <Card className="shadow-sm rounded-2xl">
            <CardHeader>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                Reyting jadvali
              </CardTitle>
              <CardDescription className="text-xs">
                O'rtacha baho bo'yicha saralangan talabalar
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto overscroll-x-contain">
                <table className="w-full min-w-[680px] text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-border/80 text-muted-foreground text-[11px] uppercase tracking-wider font-semibold">
                      <th className="py-3 px-3">O'rin</th>
                      <th className="py-3 px-3">Talaba F.I.Sh</th>
                      <th className="py-3 px-3">Guruh</th>
                      <th className="py-3 px-3">Davomat</th>
                      <th className="py-3 px-3">Topshiriqlar</th>
                      <th className="py-3 px-3 text-right">O'rtacha baho</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {rating.map((item, idx) => {
                      const isMe = item.is_current_user || item.is_me;
                      return (
                        <tr
                          key={item.student_id || item.id || idx}
                          className={`transition-colors ${
                            isMe
                              ? 'bg-primary/10 font-semibold border-l-4 border-l-primary'
                              : 'hover:bg-muted/30'
                          }`}
                        >
                          <td className="py-3.5 px-3">
                            <RankIcon rank={item.rank} />
                          </td>
                          <td className="py-3.5 px-3 font-semibold text-foreground">
                            {getStudentName(item)}
                          </td>
                          <td className="py-3.5 px-3 text-muted-foreground font-mono">{item.group || '—'}</td>
                          <td className="py-3.5 px-3 text-muted-foreground font-mono">
                            {item.attendance_rate !== undefined ? `${item.attendance_rate}%` : '—'}
                          </td>
                          <td className="py-3.5 px-3 text-muted-foreground">
                            {item.completed_assignments ?? 0} ta
                          </td>
                          <td className="py-3.5 px-3 text-right font-bold font-mono text-primary">
                            {getAvgGrade(item)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};
