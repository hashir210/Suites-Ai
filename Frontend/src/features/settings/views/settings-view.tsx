"use client";

import React, { useState } from "react";
import {
  User,
  Lock,
  Settings as SettingsIcon,
  Bell,
  Languages,
  ShieldCheck,
  Laptop,
  Smartphone,
  Save,
  Moon,
  KeyRound
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/auth-context";

export default function SettingsView() {
  const { user, updateProfilePicture } = useAuth();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Profile settings state
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [profilePhone, setProfilePhone] = useState("+1 (555) 019-2834");
  const [profileTitle, setProfileTitle] = useState("Counsel");

  React.useEffect(() => {
    if (user) {
      setProfileName(user.full_name);
      setProfileEmail(user.email);
      setProfileTitle(user.role.charAt(0) + user.role.slice(1).toLowerCase());
    }
  }, [user]);

  const handlePhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        await updateProfilePicture(file);
      } catch (err) {
        // Handled in context
      }
    }
  };

  // Security password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);

  // Preference state
  const [appTheme, setAppTheme] = useState("dark");
  const [appLanguage, setAppLanguage] = useState("en");
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifDesktop, setNotifDesktop] = useState(true);
  const [notifSMS, setNotifSMS] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Profile details saved successfully.");
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    toast.success("Password updated successfully.");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleSavePreferences = () => {
    toast.success("Preferences updated.");
  };

  const toggle2FA = () => {
    const nextState = !is2FAEnabled;
    setIs2FAEnabled(nextState);
    if (nextState) {
      toast.success("Two-Factor Authentication activated.");
    } else {
      toast.warning("Two-Factor Authentication deactivated.");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Settings & Preferences
          </h1>
          <p className="text-sm text-slate-555 dark:text-slate-400 mt-1">
            Manage your personal profile, security configuration, and application preferences.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="bg-slate-100/80 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 p-1 rounded-2xl w-full sm:w-[400px] grid grid-cols-3 h-auto mb-6 text-slate-600 dark:text-slate-400">
          <TabsTrigger value="profile" className="text-xs py-2 rounded-xl focus:bg-white focus:text-slate-900 dark:focus:bg-zinc-900 dark:focus:text-white data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-900 data-[state=active]:text-teal-650 dark:data-[state=active]:text-teal-500 font-semibold cursor-pointer">
            Profile
          </TabsTrigger>
          <TabsTrigger value="security" className="text-xs py-2 rounded-xl focus:bg-white focus:text-slate-900 dark:focus:bg-zinc-900 dark:focus:text-white data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-900 data-[state=active]:text-teal-650 dark:data-[state=active]:text-teal-500 font-semibold cursor-pointer">
            Security
          </TabsTrigger>
          <TabsTrigger value="preferences" className="text-xs py-2 rounded-xl focus:bg-white focus:text-slate-900 dark:focus:bg-zinc-900 dark:focus:text-white data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-900 data-[state=active]:text-teal-650 dark:data-[state=active]:text-teal-500 font-semibold cursor-pointer">
            Preferences
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: PROFILE */}
        <TabsContent value="profile">
          <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
            <CardHeader className="p-0 pb-6 border-b border-slate-100 dark:border-zinc-900">
              <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <User className="w-5 h-5 text-teal-600 dark:text-teal-500" />
                Profile Information
              </CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-slate-400">Update your public identification card details</CardDescription>
            </CardHeader>
            <CardContent className="p-0 pt-6">
              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                  />
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full border border-slate-200 dark:border-zinc-900 bg-slate-105 dark:bg-zinc-900/40 flex items-center justify-center font-bold text-xl text-teal-600 dark:text-teal-500 shadow-inner overflow-hidden">
                      <img src={user?.profile_picture_url ? `http://localhost:8000${user.profile_picture_url}` : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop"} alt="Avatar" className="w-full h-full object-cover" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-850 dark:text-slate-200">{user?.full_name || "Guest User"}</h3>
                    <p className="text-xs text-slate-505 dark:text-slate-500 mt-1">{user?.role} Account • {user?.email}</p>
                    <Button type="button" variant="outline" onClick={handlePhotoClick} className="mt-2.5 border-slate-200 dark:border-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-900 text-[10px] h-7 px-3 rounded-lg text-slate-600 dark:text-slate-350">
                      Change Photo
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Name</label>
                    <Input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="bg-slate-50 border-slate-200 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-slate-200 rounded-xl placeholder:text-slate-405 text-xs focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-teal-500 h-10"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Email Address</label>
                    <Input
                      type="email"
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      className="bg-slate-50 border-slate-200 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-slate-200 rounded-xl placeholder:text-slate-405 text-xs focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-teal-500 h-10"
                    />
                  </div>                  {/* Contact Phone */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Phone</label>
                    <Input
                      type="text"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      className="bg-slate-50 border-slate-200 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-slate-200 rounded-xl placeholder:text-slate-400 text-xs focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-teal-500 h-10"
                    />
                  </div>

                  {/* Counsel Title */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-550 dark:text-slate-400">Professional Title</label>
                    <Input
                      type="text"
                      value={profileTitle}
                      onChange={(e) => setProfileTitle(e.target.value)}
                      className="bg-slate-50 border-slate-200 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-slate-200 rounded-xl placeholder:text-slate-400 text-xs focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-teal-500 h-10"
                    />
                  </div>
                </div>                <div className="pt-2">
                  <Button type="submit" className="bg-gradient-to-r from-teal-500 to-teal-600 text-white dark:bg-none dark:bg-teal-600 dark:hover:bg-teal-700 dark:text-white font-bold rounded-xl text-xs px-4 py-2.5 h-auto flex items-center gap-1.5 transition-all shadow-sm">
                    <Save className="w-3.5 h-3.5" />
                    Save Profile
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* TAB 2: SECURITY */}
        <TabsContent value="security" className="space-y-6">
          <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
            <CardHeader className="p-0 pb-6 border-b border-slate-100 dark:border-zinc-900">
              <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-teal-600 dark:text-teal-500" />
                Change Password
              </CardTitle>
              <CardDescription className="text-xs text-slate-555 dark:text-slate-400">Regularly rotate your encryption key credentials</CardDescription>
            </CardHeader>
            <CardContent className="p-0 pt-6">
              <form onSubmit={handleUpdatePassword} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Current Password</label>
                    <Input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="bg-slate-50 border-slate-200 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-slate-200 rounded-xl placeholder:text-slate-400 text-xs focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-teal-500 h-10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">New Password</label>
                    <Input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="bg-slate-50 border-slate-200 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-slate-200 rounded-xl placeholder:text-slate-400 text-xs focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-teal-500 h-10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Confirm New Password</label>
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="bg-slate-50 border-slate-200 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-slate-200 rounded-xl placeholder:text-slate-400 text-xs focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-teal-500 h-10"
                    />
                  </div>
                </div>
                <div className="pt-2">
                  <Button type="submit" className="bg-gradient-to-r from-teal-500 to-teal-600 text-white dark:bg-teal-600 dark:hover:bg-teal-700 font-bold rounded-xl text-xs px-4 py-2.5 h-auto flex items-center gap-1.5 shadow-sm">
                    <KeyRound className="w-3.5 h-3.5" />
                    Update Password
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
          <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
            <CardHeader className="p-0 pb-4 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-teal-600 dark:text-teal-500" />
                  Two-Factor Authentication (2FA)
                </CardTitle>
                <CardDescription className="text-xs text-slate-500 dark:text-slate-400">Secure sign-in requests with secondary authentication verification</CardDescription>
              </div>
              <button
                onClick={toggle2FA}
                className={`w-12 h-6 rounded-full flex items-center p-1 transition-all cursor-pointer ${
                  is2FAEnabled ? "bg-teal-500 dark:bg-teal-500 justify-end" : "bg-slate-200 dark:bg-zinc-800 justify-start"
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-white dark:bg-zinc-905 shadow-md" />
              </button>
            </CardHeader>
          </Card>

          <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Active Login Sessions</CardTitle>
              <CardDescription className="text-xs text-slate-555 dark:text-slate-400">Devices currently logged into your account</CardDescription>
            </CardHeader>
            <CardContent className="p-0 space-y-3 mt-2">
              {[
                { device: "Chrome (Windows 11)", ip: "192.168.100.18", last: "Active now", icon: Laptop },
                { device: "Safari (iPhone 15 Pro)", ip: "172.56.21.90", last: "2 hours ago", icon: Smartphone },
              ].map((sess, i) => (
                <div
                  key={i}
                  className="p-3 border border-slate-100 bg-slate-50/50 dark:border-zinc-900 dark:bg-black/40 rounded-xl flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-100 border border-slate-200 dark:bg-zinc-900 dark:border-zinc-800 text-teal-600 dark:text-teal-500 rounded-lg shrink-0">
                      <sess.icon className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-200 block">{sess.device}</span>
                      <span className="text-[10px] text-slate-500 block">IP: {sess.ip} • {sess.last}</span>
                    </div>
                  </div>
                  <Button variant="ghost" className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 text-[10px] font-semibold h-8 rounded-lg">
                    Revoke
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: PREFERENCES */}
        <TabsContent value="preferences">
          <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
            <CardHeader className="p-0 pb-6 border-b border-slate-100 dark:border-zinc-900">
              <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <SettingsIcon className="w-5 h-5 text-teal-600 dark:text-teal-500" />
                Application Preferences
              </CardTitle>
              <CardDescription className="text-xs text-slate-555 dark:text-slate-400">Tailor app theme colors, language translation, and alert preferences</CardDescription>
            </CardHeader>
            <CardContent className="p-0 pt-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Theme selector */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Moon className="w-3.5 h-3.5 text-slate-400 dark:text-slate-505" />
                    Theme Mode
                  </label>
                  <Select value={appTheme} onValueChange={(val) => setAppTheme(val || "dark")}>
                    <SelectTrigger className="bg-slate-50 border-slate-200 text-slate-700 dark:bg-zinc-950 dark:border-zinc-900 dark:text-slate-200 rounded-xl focus:ring-0">
                      <SelectValue placeholder="Theme" />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-700 dark:text-slate-355 rounded-xl">
                      <SelectItem value="light">Light Mode</SelectItem>
                      <SelectItem value="dark">Dark Mode First</SelectItem>
                      <SelectItem value="system">Follow System</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Language translation */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Languages className="w-3.5 h-3.5 text-slate-400 dark:text-slate-505" />
                    Language
                  </label>
                  <Select value={appLanguage} onValueChange={(val) => setAppLanguage(val || "en")}>
                    <SelectTrigger className="bg-slate-50 border-slate-200 text-slate-700 dark:bg-zinc-950 dark:border-zinc-900 dark:text-slate-300 rounded-xl focus:ring-0">
                      <SelectValue placeholder="Language" />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-700 dark:text-slate-350 rounded-xl">
                      <SelectItem value="en">English (US)</SelectItem>
                      <SelectItem value="es">Español (ES)</SelectItem>
                      <SelectItem value="fr">Français (FR)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Notification Toggles */}
              <div className="space-y-3.5 pt-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-teal-655 dark:text-teal-500 animate-pulse-slow" />
                  Notifications Toggles
                </span>

                <div className="space-y-2">
                  {[
                    { label: "Email Summaries", desc: "Weekly digests and urgent case timeline notifications", state: notifEmail, set: setNotifEmail },
                    { label: "Desktop Push Alerts", desc: "Live popups when judge schedules trials or uploads occur", state: notifDesktop, set: setNotifDesktop },
                    { label: "SMS Urgent Alerts", desc: "Direct cell notification for trial warnings scheduled within 24h", state: notifSMS, set: setNotifSMS },
                  ].map((notif, idx) => (
                    <div
                      key={idx}
                      className="p-3 border border-slate-100 bg-slate-50/50 dark:border-zinc-900 dark:bg-black/40 rounded-xl flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200 block">{notif.label}</span>
                        <span className="text-[10px] text-slate-500 block leading-normal mt-0.5">{notif.desc}</span>
                      </div>
                      <button
                        onClick={() => notif.set(!notif.state)}
                        className={`w-10 h-5 rounded-full flex items-center p-1 transition-all cursor-pointer ${
                          notif.state ? "bg-teal-500 dark:bg-teal-500 justify-end" : "bg-slate-200 dark:bg-zinc-800 justify-start"
                        }`}
                      >
                        <span className="w-3 h-3 rounded-full bg-white dark:bg-zinc-950 shadow-md" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <Button onClick={handleSavePreferences} className="bg-gradient-to-r from-teal-500 to-teal-600 text-white dark:bg-none dark:bg-teal-600 dark:hover:bg-teal-700 dark:text-white font-bold rounded-xl text-xs px-4 py-2.5 h-auto flex items-center gap-1.5 shadow-sm">
                  <Save className="w-3.5 h-3.5" />
                  Save Preferences
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
