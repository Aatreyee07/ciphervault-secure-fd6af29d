import { useState } from "react";
import { motion } from "framer-motion";
import { Shield, User, Key, Trash2, Palette, Link as LinkIcon, Lock, ChevronRight, AlertTriangle, CheckCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { toast } from "sonner";

type SettingsTab = "account" | "security" | "theme" | "access" | "restoration";

const Settings = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<SettingsTab>("account");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");

  const tabs: { id: SettingsTab; label: string; icon: typeof User }[] = [
    { id: "account", label: "Account", icon: User },
    { id: "security", label: "Security & OTP", icon: Key },
    { id: "theme", label: "Site Theme", icon: Palette },
    { id: "access", label: "Access Settings", icon: LinkIcon },
    { id: "restoration", label: "Restoration Key", icon: Lock },
  ];

  const handleSendOtp = () => {
    setOtpSent(true);
    toast.success("OTP sent to " + user?.email);
  };

  const handleVerifyOtp = () => {
    if (otp.length >= 6) {
      toast.success("Account verified successfully!");
      setOtpSent(false);
      setOtp("");
    }
  };

  const handleDeactivate = () => {
    toast.error("Account deactivation requires admin confirmation");
  };

  const handleRequestRestorationKey = () => {
    toast.success("Restoration key request sent. Check your email for verification.");
  };

  return (
    <div className="min-h-[calc(100vh-64px)] py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="font-display text-2xl font-bold text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground">Manage your account, security, and preferences</p>
        </div>

        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Sidebar */}
          <div className="w-full shrink-0 lg:w-64">
            <div className="rounded-lg border border-border bg-card p-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left font-display text-sm transition-colors ${
                    activeTab === tab.id ? "bg-primary/10 text-primary" : "text-foreground hover:bg-secondary"
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                  <ChevronRight className="ml-auto h-3 w-3" />
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <motion.div key={activeTab} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="flex-1">
            {activeTab === "account" && (
              <div className="space-y-6">
                <div className="rounded-lg border border-border bg-card p-6">
                  <h2 className="mb-4 font-display text-lg font-semibold text-foreground">Account Information</h2>
                  <div className="space-y-4">
                    <div>
                      <label className="mb-1 block font-display text-xs text-muted-foreground">Username</label>
                      <input type="text" defaultValue={user?.username} className="w-full rounded-lg border border-input bg-background px-4 py-3 font-body text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
                    </div>
                    <div>
                      <label className="mb-1 block font-display text-xs text-muted-foreground">Email</label>
                      <input type="email" defaultValue={user?.email} disabled className="w-full rounded-lg border border-input bg-muted px-4 py-3 font-body text-sm text-muted-foreground" />
                    </div>
                    <div>
                      <label className="mb-1 block font-display text-xs text-muted-foreground">Role</label>
                      <div className="rounded-lg border border-input bg-muted px-4 py-3">
                        <span className="rounded bg-primary/10 px-2 py-0.5 font-display text-xs text-primary">{user?.role}</span>
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block font-display text-xs text-muted-foreground">Verification Status</label>
                      <div className="flex items-center gap-2">
                        {user?.isVerified ? (
                          <><CheckCircle className="h-4 w-4 text-primary" /><span className="text-sm text-primary">Verified</span></>
                        ) : (
                          <><AlertTriangle className="h-4 w-4 text-cyber-warning" /><span className="text-sm text-cyber-warning">Unverified</span></>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6">
                  <h3 className="mb-2 flex items-center gap-2 font-display text-base font-semibold text-destructive">
                    <Trash2 className="h-4 w-4" /> Deactivate Account
                  </h3>
                  <p className="mb-4 text-sm text-muted-foreground">
                    This will permanently disable your account and remove all your encrypted files.
                  </p>
                  <button onClick={handleDeactivate} className="rounded-lg bg-destructive px-4 py-2 font-display text-sm text-destructive-foreground">
                    Deactivate Account
                  </button>
                </div>
              </div>
            )}

            {activeTab === "security" && (
              <div className="rounded-lg border border-border bg-card p-6">
                <h2 className="mb-4 font-display text-lg font-semibold text-foreground">OTP Verification</h2>
                <p className="mb-4 text-sm text-muted-foreground">
                  Verify your identity by requesting a one-time password sent to your registered email.
                </p>
                {!otpSent ? (
                  <button onClick={handleSendOtp} className="cyber-glow rounded-lg bg-primary px-6 py-3 font-display text-sm font-semibold text-primary-foreground">
                    Send OTP to {user?.email}
                  </button>
                ) : (
                  <div className="space-y-3">
                    <input
                      type="text" maxLength={6} value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                      className="w-full rounded-lg border border-input bg-background px-4 py-4 text-center font-display text-2xl tracking-[0.5em] text-foreground focus:border-primary focus:outline-none"
                      placeholder="000000"
                    />
                    <button onClick={handleVerifyOtp} className="w-full rounded-lg bg-primary px-4 py-3 font-display text-sm text-primary-foreground">
                      Verify OTP
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === "theme" && (
              <div className="rounded-lg border border-border bg-card p-6">
                <h2 className="mb-4 font-display text-lg font-semibold text-foreground">Site Theme</h2>
                <div className="flex gap-4">
                  <button
                    onClick={() => { if (theme !== "light") toggleTheme(); }}
                    className={`flex-1 rounded-lg border p-6 text-center transition-all ${theme === "light" ? "border-primary bg-primary/10" : "border-input hover:border-primary/50"}`}
                  >
                    <div className="mx-auto mb-2 h-16 w-16 rounded-lg border border-border bg-background" />
                    <p className="font-display text-sm text-foreground">Light Mode</p>
                  </button>
                  <button
                    onClick={() => { if (theme !== "dark") toggleTheme(); }}
                    className={`flex-1 rounded-lg border p-6 text-center transition-all ${theme === "dark" ? "border-primary bg-primary/10" : "border-input hover:border-primary/50"}`}
                  >
                    <div className="mx-auto mb-2 h-16 w-16 rounded-lg bg-foreground/90" />
                    <p className="font-display text-sm text-foreground">Dark Mode</p>
                  </button>
                </div>
              </div>
            )}

            {activeTab === "access" && (
              <div className="rounded-lg border border-border bg-card p-6">
                <h2 className="mb-4 font-display text-lg font-semibold text-foreground">Shared Link Access Settings</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between rounded-lg border border-input p-4">
                    <div>
                      <p className="font-display text-sm text-foreground">Default Permission for New Links</p>
                      <p className="text-xs text-muted-foreground">Applied when generating new sharing links</p>
                    </div>
                    <select className="rounded-lg border border-input bg-background px-3 py-2 font-display text-sm text-foreground focus:border-primary focus:outline-none">
                      <option>Preview Only</option>
                      <option>Read Only</option>
                      <option>Full Access</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-input p-4">
                    <div>
                      <p className="font-display text-sm text-foreground">Link Expiration</p>
                      <p className="text-xs text-muted-foreground">Auto-expire shared links after a set duration</p>
                    </div>
                    <select className="rounded-lg border border-input bg-background px-3 py-2 font-display text-sm text-foreground focus:border-primary focus:outline-none">
                      <option>24 hours</option>
                      <option>7 days</option>
                      <option>30 days</option>
                      <option>Never</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-input p-4">
                    <div>
                      <p className="font-display text-sm text-foreground">One-Time Links for Sensitive Files</p>
                      <p className="text-xs text-muted-foreground">Links are automatically destroyed after first access</p>
                    </div>
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input type="checkbox" defaultChecked className="peer sr-only" />
                      <div className="h-6 w-11 rounded-full border border-input bg-muted after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-foreground after:transition-all peer-checked:bg-primary peer-checked:after:translate-x-full peer-checked:after:bg-primary-foreground" />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "restoration" && (
              <div className="space-y-4">
                <div className="rounded-lg border border-cyber-warning/30 bg-cyber-warning/5 p-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-cyber-warning" />
                    <div>
                      <h3 className="font-display text-sm font-semibold text-foreground">Critical Security Feature</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        The restoration key is a one-time-use emergency key. If a file's access password is forgotten,
                        this key can restore access <strong>exactly once</strong>. After use, the file is permanently locked
                        if the password is forgotten again.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-card p-6">
                  <h2 className="mb-4 font-display text-lg font-semibold text-foreground">Request Restoration Key</h2>
                  <p className="mb-4 text-sm text-muted-foreground">
                    Only the file owner can request this. You'll need to verify your identity via email and account ID.
                  </p>
                  <ul className="mb-4 space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2"><Shield className="h-3 w-3 text-primary" /> Owner-only access</li>
                    <li className="flex items-center gap-2"><Shield className="h-3 w-3 text-primary" /> Requires email + ID verification</li>
                    <li className="flex items-center gap-2"><Shield className="h-3 w-3 text-primary" /> One-time use per file</li>
                    <li className="flex items-center gap-2"><Shield className="h-3 w-3 text-destructive" /> File locked permanently after second loss</li>
                  </ul>
                  {user?.role === "owner" ? (
                    <button onClick={handleRequestRestorationKey} className="cyber-glow rounded-lg bg-primary px-6 py-3 font-display text-sm font-semibold text-primary-foreground">
                      Request Restoration Key
                    </button>
                  ) : (
                    <p className="text-sm text-destructive">Only file owners can request restoration keys.</p>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
