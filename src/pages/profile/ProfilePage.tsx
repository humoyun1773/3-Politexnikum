import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  User,
  GraduationCap,
  CheckCircle2,
  Save,
  Lock,
  Moon,
  Sun,
  Monitor,
  Bell,
  Shield,
  AlertCircle,
  Settings,
  KeyRound,
  Eye,
  EyeOff,
  Camera,
  Trash2,
  Upload,
  Globe,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { SEO } from '@/components/common/SEO';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { profileService } from '@/services/profile.service';
import { settingsService } from '@/services/settings.service';
import { UserSettings, LanguageEnum } from '@/types/settings.types';
import { StudentProfile } from '@/types/profile.types';

export const ProfilePage: React.FC = () => {
  const { user, userInfo, refreshUser, updateUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const [searchParams, setSearchParams] = useSearchParams();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const isStudent = user?.role === 'student' || userInfo?.role === 'student' || userInfo?.roles?.includes('student');

  // Active tab state
  const defaultTab = searchParams.get('tab') || 'profile';
  const [activeTab, setActiveTab] = useState<string>(defaultTab);

  // Profile Form States
  const [profile, setProfile] = useState<StudentProfile | null>(user);
  const [firstName, setFirstName] = useState(user?.first_name || '');
  const [lastName, setLastName] = useState(user?.last_name || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [avatarSuccess, setAvatarSuccess] = useState<string | null>(null);

  // Settings State (matches UserSettings schema)
  const [settings, setSettings] = useState<UserSettings>({
    language: 'uz',
    dark_mode: true,
    notifications_enabled: true,
    email_notifications: false,
    deadline_reminders: true,
    grade_notifications: true,
  });
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Password Change State
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    loadProfileAndSettings();
  }, [isStudent]);

  const loadProfileAndSettings = async () => {
    const tasks: Promise<any>[] = [settingsService.getSettings()];
    if (isStudent) {
      tasks.unshift(profileService.getProfile(userInfo));
    }

    const results = await Promise.allSettled(tasks);
    if (isStudent) {
      const profRes = results[0];
      const settsRes = results[1];
      if (profRes.status === 'fulfilled' && profRes.value) {
        setProfile(profRes.value);
        setFirstName(profRes.value.first_name || '');
        setLastName(profRes.value.last_name || '');
        setAvatarUrl(profRes.value.avatar || '');
      }
      if (settsRes.status === 'fulfilled' && settsRes.value) {
        setSettings(settsRes.value);
      }
    } else {
      const settsRes = results[0];
      if (settsRes.status === 'fulfilled' && settsRes.value) {
        setSettings(settsRes.value);
      }
    }
  };

  useEffect(() => {
    const tabFromUrl = searchParams.get('tab');
    if (tabFromUrl && ['profile', 'settings', 'security'].includes(tabFromUrl)) {
      setActiveTab(tabFromUrl);
    }
  }, [searchParams]);

  const handleTabChange = (val: string) => {
    setActiveTab(val);
    setSearchParams({ tab: val });
  };

  const handleAvatarFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !isStudent) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("Rasm hajmi 5MB dan oshmasligi kerak");
      return;
    }

    setProfileError(null);
    try {
      const updated = await profileService.uploadAvatar(file, userInfo);
      setProfile(updated);
      setAvatarUrl(updated.avatar || '');
      updateUser(updated);
      setAvatarSuccess("Profil rasmi muvaffaqiyatli yangilandi!");
      setTimeout(() => setAvatarSuccess(null), 3000);
    } catch {
      setProfileError("Profil rasmini yuklashda xatolik yuz berdi.");
    }
  };

  const handleDeleteAvatar = async () => {
    if (!isStudent || !window.confirm("Profil rasmini o'chirishni xohlaysizmi?")) return;

    setProfileError(null);
    try {
      const updated = await profileService.deleteAvatar(userInfo);
      setProfile(updated);
      setAvatarUrl('');
      updateUser({ ...updated, avatar: undefined });
      setAvatarSuccess("Profil rasmi muvaffaqiyatli o'chirildi!");
      setTimeout(() => setAvatarSuccess(null), 3000);
    } catch {
      setProfileError("Profil rasmini o'chirishda xatolik yuz berdi.");
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStudent) return;
    setIsSavingProfile(true);
    setProfileError(null);
    try {
      const updated = await profileService.updateProfile(
        {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
        },
        userInfo
      );
      setProfile(updated);
      updateUser(updated);
      await refreshUser();
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (err: any) {
      const data = err?.response?.data;
      setProfileError(
        data?.detail || "Profil ma'lumotlarini saqlashda xatolik yuz berdi."
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleToggleSetting = async (
    key: 'notifications_enabled' | 'email_notifications' | 'deadline_reminders' | 'grade_notifications'
  ) => {
    const nextValue = !settings[key];
    setSettings((prev) => ({ ...prev, [key]: nextValue }));
    try {
      const updated = await settingsService.updateSettings({ [key]: nextValue });
      setSettings(updated);
      setSettingsSaved(true);
      setTimeout(() => setSettingsSaved(false), 2000);
    } catch {
      // revert on failure
      setSettings((prev) => ({ ...prev, [key]: !nextValue }));
    }
  };

  const handleLanguageChange = async (language: LanguageEnum) => {
    const prevLang = settings.language;
    setSettings((prev) => ({ ...prev, language }));
    try {
      const updated = await settingsService.updateSettings({ language });
      setSettings(updated);
      setSettingsSaved(true);
      setTimeout(() => setSettingsSaved(false), 2000);
    } catch {
      setSettings((prev) => ({ ...prev, language: prevLang }));
    }
  };

  const handleThemeSelect = async (nextTheme: 'light' | 'dark' | 'system') => {
    setTheme(nextTheme);
    const darkMode =
      nextTheme === 'system'
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
        : nextTheme === 'dark';
    setSettings((prev) => ({ ...prev, dark_mode: darkMode }));
    try {
      await settingsService.updateSettings({ dark_mode: darkMode });
    } catch {
      // ignore
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (newPassword.length < 6) {
      setPasswordError("Yangi parol kamida 6 ta belgidan iborat bo'lishi kerak");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("Yangi parollar bir-biriga mos kelmadi");
      return;
    }

    setIsChangingPassword(true);
    try {
      const res = await settingsService.changePassword({
        old_password: oldPassword,
        new_password: newPassword,
      });
      setPasswordSuccess(res?.detail || "Parol muvaffaqiyatli o'zgartirildi!");
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordSuccess(null), 4000);
    } catch (err: any) {
      const data = err?.response?.data;
      const errorMsg =
        data?.detail ||
        (Array.isArray(data?.old_password) ? data.old_password[0] : data?.old_password) ||
        (Array.isArray(data?.new_password) ? data.new_password[0] : data?.new_password) ||
        "Eski parol noto'g'ri kiritildi yoki server bilan bog'lanishda xatolik yuz berdi.";
      setPasswordError(errorMsg);
    } finally {
      setIsChangingPassword(false);
    }
  };

  const currentStudent = profile || user;
  const displayName =
    currentStudent?.full_name ||
    `${currentStudent?.first_name || ''} ${currentStudent?.last_name || ''}`.trim() ||
    currentStudent?.username ||
    'Foydalanuvchi';

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <SEO
        title="Profil & Sozlamalar"
        description="3-Politexnikum profili, shaxsiy ma'lumotlar, interfeys sozlamalari va xavfsizlik."
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Profil & Sozlamalar</h2>
          <p className="text-sm text-muted-foreground">
            Shaxsiy ma'lumotlaringiz, til, bildirishnomalar va xavfsizlik sozlamalari
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
        <TabsList className="bg-muted/70 p-1 rounded-2xl h-auto min-h-11 w-full sm:w-auto grid grid-cols-3 max-w-md shadow-xs">
          <TabsTrigger value="profile" className="rounded-xl text-xs sm:text-sm font-semibold gap-2">
            <User className="h-4 w-4" />
            <span>Profil</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="rounded-xl text-xs sm:text-sm font-semibold gap-2">
            <Settings className="h-4 w-4" />
            <span>Sozlamalar</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="rounded-xl text-xs sm:text-sm font-semibold gap-2">
            <Shield className="h-4 w-4" />
            <span>Xavfsizlik</span>
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: PROFIL */}
        <TabsContent value="profile" className="space-y-6 m-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Col: Identity Card */}
            <Card className="shadow-sm border-border/80 text-center p-6 flex flex-col items-center rounded-3xl relative">
              {isStudent && (
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarFileSelect}
                />
              )}

              <div className="relative group/avatar">
                <Avatar className="h-28 w-28 ring-4 ring-primary/30 shadow-xl mb-4">
                  <AvatarImage src={currentStudent?.avatar || avatarUrl} alt={displayName} />
                  <AvatarFallback className="bg-primary/10 text-primary font-bold text-3xl">
                    {displayName?.[0]?.toUpperCase() || 'T'}
                  </AvatarFallback>
                </Avatar>

                {isStudent && (
                  <div className="absolute -bottom-1 -right-1 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="p-2 rounded-full bg-primary text-white shadow-md hover:bg-primary/90 transition-transform hover:scale-110 cursor-pointer"
                      title="Yangi rasm yuklash"
                    >
                      <Camera className="h-3.5 w-3.5" />
                    </button>
                    {(currentStudent?.avatar || avatarUrl) && (
                      <button
                        type="button"
                        onClick={handleDeleteAvatar}
                        className="p-2 rounded-full bg-destructive text-white shadow-md hover:bg-destructive/90 transition-transform hover:scale-110 cursor-pointer"
                        title="Rasmni o'chirish"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              <h3 className="text-lg font-bold text-foreground">{displayName}</h3>
              <p className="text-xs text-primary font-semibold mt-0.5">
                @{currentStudent?.username || userInfo?.username || 'user'}
              </p>

              <div className="mt-4 flex flex-wrap gap-2 justify-center">
                {currentStudent?.group && (
                  <Badge variant="secondary" className="text-xs">
                    {isStudent ? `Guruh: ${currentStudent.group}` : currentStudent.group}
                  </Badge>
                )}
                {isStudent && currentStudent?.course ? (
                  <Badge variant="outline" className="text-xs">
                    {currentStudent.course}-kurs talabasi
                  </Badge>
                ) : null}
              </div>

              <div className="w-full mt-6 pt-6 border-t border-border/60 text-left space-y-3 text-xs">
                <div>
                  <span className="text-muted-foreground block text-[11px] uppercase font-semibold">
                    {isStudent ? "Yo'nalish:" : "Rol:"}
                  </span>
                  <span className="font-medium text-foreground">
                    {isStudent
                      ? currentStudent?.direction || currentStudent?.specialty || "Kiritilmagan"
                      : user?.role || userInfo?.role || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px] uppercase font-semibold">
                    {isStudent ? 'Talaba ID:' : 'Foydalanuvchi ID:'}
                  </span>
                  <span className="font-mono font-medium text-foreground">
                    {currentStudent?.student_id || `#${currentStudent?.id || userInfo?.id || '---'}`}
                  </span>
                </div>
              </div>
            </Card>

            {/* Right 2 Cols */}
            <div className="lg:col-span-2 space-y-6">
              {isStudent ? (
                <>
                  <Card className="shadow-sm rounded-3xl">
                    <CardHeader>
                      <CardTitle className="text-base font-bold">Shaxsiy ma'lumotlarni yangilash</CardTitle>
                      <CardDescription className="text-xs">
                        PATCH /api/me/ orqali ism, familiya va profil rasmini tahrirlang
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {profileError && (
                        <div className="mb-4 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs flex items-center gap-2">
                          <AlertCircle className="h-4 w-4" />
                          <span>{profileError}</span>
                        </div>
                      )}

                      {profileSuccess && (
                        <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Profil ma'lumotlari muvaffaqiyatli saqlandi!</span>
                        </div>
                      )}

                      {avatarSuccess && (
                        <div className="mb-4 p-3 rounded-xl bg-primary/10 border border-primary/20 text-primary text-xs flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>{avatarSuccess}</span>
                        </div>
                      )}

                      <form onSubmit={handleSaveProfile} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                              Ism
                            </label>
                            <Input
                              type="text"
                              value={firstName}
                              onChange={(e) => setFirstName(e.target.value)}
                              className="h-10 rounded-xl text-xs sm:text-sm bg-background/50"
                              required
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                              Familiya
                            </label>
                            <Input
                              type="text"
                              value={lastName}
                              onChange={(e) => setLastName(e.target.value)}
                              className="h-10 rounded-xl text-xs sm:text-sm bg-background/50"
                              required
                            />
                          </div>
                        </div>

                        <div className="p-4 rounded-2xl bg-muted/30 border border-border/80 space-y-3">
                          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                            Profil rasmi (Avatar)
                          </label>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => fileInputRef.current?.click()}
                              className="rounded-xl text-xs font-semibold gap-1.5 cursor-pointer"
                            >
                              <Upload className="h-3.5 w-3.5" />
                              Kompyuterdan rasm yuklash
                            </Button>

                            {(currentStudent?.avatar || avatarUrl) && (
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                onClick={handleDeleteAvatar}
                                className="rounded-xl text-xs font-semibold gap-1.5 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Rasmni o'chirish
                              </Button>
                            )}
                          </div>
                        </div>

                        <div className="pt-2 flex justify-end">
                          <Button
                            type="submit"
                            variant="gradient"
                            className="rounded-xl text-xs sm:text-sm font-semibold gap-2 shadow-md shadow-primary/20"
                            disabled={isSavingProfile}
                          >
                            <Save className="h-4 w-4" />
                            {isSavingProfile ? 'Saqlanmoqda...' : "O'zgarishlarni saqlash"}
                          </Button>
                        </div>
                      </form>
                    </CardContent>
                  </Card>

                  <Card className="shadow-sm rounded-3xl">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base font-bold flex items-center gap-2">
                        <GraduationCap className="h-4 w-4 text-primary" />
                        Akademik ma'lumotlar
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                      <div className="p-4 rounded-2xl bg-muted/30 border border-border/60">
                        <span className="text-xs text-muted-foreground block">Guruh</span>
                        <span className="text-lg font-bold text-foreground mt-1 block">
                          {currentStudent?.group || '—'}
                        </span>
                      </div>
                      <div className="p-4 rounded-2xl bg-muted/30 border border-border/60">
                        <span className="text-xs text-muted-foreground block">Kurs</span>
                        <span className="text-lg font-bold text-foreground mt-1 block">
                          {currentStudent?.course ? `${currentStudent.course}-kurs` : '—'}
                        </span>
                      </div>
                      <div className="p-4 rounded-2xl bg-muted/30 border border-border/60">
                        <span className="text-xs text-muted-foreground block">Talaba ID</span>
                        <span className="text-lg font-bold font-mono text-foreground mt-1 block">
                          {currentStudent?.student_id || '—'}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </>
              ) : (
                <Card className="shadow-sm rounded-3xl">
                  <CardHeader>
                    <CardTitle className="text-base font-bold">Hisob ma'lumotlari</CardTitle>
                    <CardDescription className="text-xs">
                      GET /api/auth/me/ orqali olingan foydalanuvchi ma'lumotlari
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4 text-sm">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-muted/30 border border-border/60">
                        <span className="text-xs text-muted-foreground block">Foydalanuvchi nomi</span>
                        <strong className="text-foreground mt-1 block">{userInfo?.username || user?.username}</strong>
                      </div>
                      <div className="p-4 rounded-2xl bg-muted/30 border border-border/60">
                        <span className="text-xs text-muted-foreground block">Tizimdagi roli</span>
                        <strong className="text-foreground mt-1 block uppercase">{userInfo?.role || user?.role}</strong>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Talaba profili tahrirlash (<code>/api/me/</code>) faqat talaba hisoblari uchun mavjud. Sozlamalar va parolni yangilash barcha rollar uchun ishlaydi.
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        {/* TAB 2: SOZLAMALAR */}
        <TabsContent value="settings" className="space-y-6 m-0">
          {settingsSaved && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              <span>Sozlamalar serverga saqlandi!</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Appearance & Language */}
            <div className="space-y-6">
              <Card className="shadow-sm rounded-3xl">
                <CardHeader>
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <Sun className="h-4 w-4 text-primary" />
                    Mavzuni tanlash (Dark / Light)
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Ilova ko'rinishini qulay rejimga sozlang (PATCH /api/settings/)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 min-[380px]:grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => handleThemeSelect('light')}
                      className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                        theme === 'light'
                          ? 'border-primary bg-primary/10 text-primary font-bold shadow-sm'
                          : 'border-border/80 text-muted-foreground hover:bg-muted/40'
                      }`}
                    >
                      <Sun className="h-6 w-6 text-amber-500" />
                      <span className="text-xs">Yorug' (Light)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleThemeSelect('dark')}
                      className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                        theme === 'dark'
                          ? 'border-primary bg-primary/10 text-primary font-bold shadow-sm'
                          : 'border-border/80 text-muted-foreground hover:bg-muted/40'
                      }`}
                    >
                      <Moon className="h-6 w-6 text-blue-400" />
                      <span className="text-xs">Qorong'i (Dark)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleThemeSelect('system')}
                      className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                        theme === 'system'
                          ? 'border-primary bg-primary/10 text-primary font-bold shadow-sm'
                          : 'border-border/80 text-muted-foreground hover:bg-muted/40'
                      }`}
                    >
                      <Monitor className="h-6 w-6 text-foreground" />
                      <span className="text-xs">Tizim (Auto)</span>
                    </button>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-sm rounded-3xl">
                <CardHeader>
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <Globe className="h-4 w-4 text-primary" />
                    Interfeys tili
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Tizim tilini tanlang (O'zbekcha / Русский / English)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-3">
                    {([
                      ['uz', "O'zbekcha"],
                      ['ru', 'Русский'],
                      ['en', 'English'],
                    ] as const).map(([code, label]) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => handleLanguageChange(code)}
                        className={`p-3 rounded-2xl border text-xs font-semibold transition-all cursor-pointer ${
                          settings.language === code
                            ? 'border-primary bg-primary/10 text-primary shadow-sm'
                            : 'border-border/80 text-muted-foreground hover:bg-muted/40'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Notification Preferences */}
            <Card className="shadow-sm rounded-3xl">
              <CardHeader>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Bell className="h-4 w-4 text-primary" />
                  Xabarnoma sozlamalari
                </CardTitle>
                <CardDescription className="text-xs">
                  Bildirishnomalarni qabul qilish parametrlarini sozlang
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-2 rounded-xl hover:bg-muted/30 transition-colors">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Barcha bildirishnomalar</p>
                    <p className="text-xs text-muted-foreground">Platforma ichidagi xabarnomalarni yoqish</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(settings.notifications_enabled)}
                    onChange={() => handleToggleSetting('notifications_enabled')}
                    className="h-4 w-4 rounded accent-primary cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-2 rounded-xl hover:bg-muted/30 transition-colors">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Email bildirishnomalari</p>
                    <p className="text-xs text-muted-foreground">Muhim xabarlarni elektron pochtaga yuborish</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(settings.email_notifications)}
                    onChange={() => handleToggleSetting('email_notifications')}
                    className="h-4 w-4 rounded accent-primary cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-2 rounded-xl hover:bg-muted/30 transition-colors">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Muddat eslatmalari</p>
                    <p className="text-xs text-muted-foreground">Topshiriq muddati yaqinlashganda eslatish</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(settings.deadline_reminders)}
                    onChange={() => handleToggleSetting('deadline_reminders')}
                    className="h-4 w-4 rounded accent-primary cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-2 rounded-xl hover:bg-muted/30 transition-colors">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Baho bildirishnomalari</p>
                    <p className="text-xs text-muted-foreground">Yangi baho qo'yilganda xabar berish</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(settings.grade_notifications)}
                    onChange={() => handleToggleSetting('grade_notifications')}
                    className="h-4 w-4 rounded accent-primary cursor-pointer"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* TAB 3: XAVFSIZLIK & PAROL */}
        <TabsContent value="security" className="space-y-6 m-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="shadow-sm rounded-3xl">
              <CardHeader>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-primary" />
                  Parolni o'zgartirish
                </CardTitle>
                <CardDescription className="text-xs">
                  POST /api/settings/change-password/ endpointi orqali parolni yangilash
                </CardDescription>
              </CardHeader>
              <CardContent>
                {passwordError && (
                  <div className="mb-4 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{passwordError}</span>
                  </div>
                )}

                {passwordSuccess && (
                  <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{passwordSuccess}</span>
                  </div>
                )}

                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Joriy parol
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        type={showOldPass ? 'text' : 'password'}
                        value={oldPassword}
                        onChange={(e) => setOldPassword(e.target.value)}
                        placeholder="••••••••"
                        className="pl-9 pr-10 h-10 rounded-xl text-xs sm:text-sm bg-background/50"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowOldPass(!showOldPass)}
                        className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                      >
                        {showOldPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Yangi parol
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        type={showNewPass ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="pl-9 pr-10 h-10 rounded-xl text-xs sm:text-sm bg-background/50"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPass(!showNewPass)}
                        className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                      >
                        {showNewPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Yangi parolni tasdiqlang
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="pl-9 h-10 rounded-xl text-xs sm:text-sm bg-background/50"
                        required
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <Button
                      type="submit"
                      variant="gradient"
                      className="w-full h-11 rounded-xl text-xs sm:text-sm font-semibold shadow-md shadow-primary/20"
                      disabled={isChangingPassword}
                    >
                      {isChangingPassword ? 'Yangilanmoqda...' : 'Parolni yangilash'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card className="shadow-sm rounded-3xl bg-gradient-to-br from-card to-muted/20 border-border/80">
              <CardHeader>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Shield className="h-4 w-4 text-emerald-500" />
                  Xavfsizlik choralari
                </CardTitle>
                <CardDescription className="text-xs">
                  Akkaunt xavfsizligini ta'minlash
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground">
                <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-muted/40 border border-border/60">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-foreground block">Murakkab parol</span>
                    Parolingizda katta va kichik harflar, raqamlar va maxsus belgilar qatnashishini ta'minlang.
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-muted/40 border border-border/60">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-foreground block">JWT Token sessiyasi</span>
                    Avtorizatsiya tokenlari har 401 xatoligida <code>/api/auth/refresh/</code> orqali avtomatik yangilanadi.
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
