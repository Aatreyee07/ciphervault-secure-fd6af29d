import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Eye, EyeOff, ArrowRight, AlertTriangle } from "lucide-react";
import { useAuth, type UserRole } from "@/contexts/AuthContext";
import { toast } from "sonner";

const SignUp = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    employeeId: "",
    role: "member" as UserRole,
    isExternal: false,
    externalRole: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"form" | "otp">("form");
  const [otp, setOtp] = useState("");

  const passwordStrength = (pw: string) => {
    let score = 0;
    if (pw.length > 6) score++;
    if (pw.length > 10) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score;
  };

  const strength = passwordStrength(form.password);
  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong", "Very Strong"][strength] || "";
  const strengthColor = ["", "bg-destructive", "bg-cyber-warning", "bg-cyber-accent", "bg-primary", "bg-primary"][strength] || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password.length < 7) {
      toast.error("Password must be more than 6 characters");
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await signup({
        username: form.username,
        email: form.email,
        password: form.password,
        employeeId: form.isExternal ? form.externalRole : form.employeeId,
        role: form.role,
      });
      toast.success("OTP sent to your email!");
      setStep("otp");
    } catch {
      toast.error("Signup failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length < 6) {
      toast.error("Enter the 6-digit OTP");
      return;
    }
    toast.success("Account verified! Welcome to SecureShare.");
    navigate("/dashboard");
  };

  const update = (key: string, value: string | boolean) => setForm((p) => ({ ...p, [key]: value }));

  if (step === "otp") {
    return (
      <div className="flex min-h-[calc(100vh-64px)] items-center justify-center px-4 py-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="mb-8 text-center">
            <Shield className="mx-auto mb-4 h-10 w-10 text-primary" />
            <h1 className="font-display text-2xl font-bold text-foreground">Verify Your Identity</h1>
            <p className="mt-2 text-sm text-muted-foreground">Enter the 6-digit OTP sent to {form.email}</p>
          </div>
          <div className="cyber-border rounded-lg bg-card p-6 space-y-4">
            <input
              type="text"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              className="w-full rounded-lg border border-input bg-background px-4 py-4 text-center font-display text-2xl tracking-[0.5em] text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="000000"
            />
            <button
              onClick={handleVerifyOtp}
              className="cyber-glow flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-display text-sm font-semibold text-primary-foreground"
            >
              Verify & Continue <ArrowRight className="h-4 w-4" />
            </button>
            <p className="text-center text-xs text-muted-foreground">
              Didn't receive it? <button className="text-primary hover:underline">Resend OTP</button>
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-64px)] items-center justify-center px-4 py-16">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Shield className="mx-auto mb-4 h-10 w-10 text-primary" />
          <h1 className="font-display text-2xl font-bold text-foreground">Create Your Vault</h1>
          <p className="mt-2 text-sm text-muted-foreground">Set up your secure file sharing account</p>
        </div>

        <form onSubmit={handleSubmit} className="cyber-border rounded-lg bg-card p-6 space-y-4">
          <div>
            <label className="mb-1 block font-display text-xs text-muted-foreground">Username</label>
            <input type="text" value={form.username} onChange={(e) => update("username", e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" placeholder="cyberAgent42" />
          </div>

          <div>
            <label className="mb-1 block font-display text-xs text-muted-foreground">Email Address</label>
            <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" placeholder="agent@secureshare.io" />
          </div>

          <div>
            <div className="mb-1 flex items-center gap-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.isExternal} onChange={(e) => update("isExternal", e.target.checked)}
                  className="h-3 w-3 rounded border-input accent-primary" />
                <span className="font-display text-xs text-muted-foreground">External User</span>
              </label>
            </div>
            {form.isExternal ? (
              <input type="text" value={form.externalRole} onChange={(e) => update("externalRole", e.target.value)}
                className="w-full rounded-lg border border-input bg-background px-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" placeholder="Your current role (e.g., Consultant)" />
            ) : (
              <input type="text" value={form.employeeId} onChange={(e) => update("employeeId", e.target.value)}
                className="w-full rounded-lg border border-input bg-background px-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" placeholder="Employee ID (e.g., EMP-12345)" />
            )}
          </div>

          <div>
            <label className="mb-1 block font-display text-xs text-muted-foreground">Password (7+ characters)</label>
            <div className="relative">
              <input type={showPassword ? "text" : "password"} value={form.password} onChange={(e) => update("password", e.target.value)}
                className="w-full rounded-lg border border-input bg-background px-4 py-3 pr-10 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" placeholder="Enter a strong password" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {form.password && (
              <div className="mt-2 flex items-center gap-2">
                <div className="flex h-1.5 flex-1 gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className={`h-full flex-1 rounded-full ${i <= strength ? strengthColor : "bg-border"}`} />
                  ))}
                </div>
                <span className="font-display text-xs text-muted-foreground">{strengthLabel}</span>
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block font-display text-xs text-muted-foreground">Confirm Password</label>
            <input type="password" value={form.confirmPassword} onChange={(e) => update("confirmPassword", e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" placeholder="Re-enter your password" />
            {form.confirmPassword && form.password !== form.confirmPassword && (
              <p className="mt-1 flex items-center gap-1 text-xs text-destructive">
                <AlertTriangle className="h-3 w-3" /> Passwords do not match
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block font-display text-xs text-muted-foreground">Role</label>
            <select value={form.role} onChange={(e) => update("role", e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-4 py-3 font-body text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
              <option value="owner">Owner — Full control</option>
              <option value="member">Member — Upload & edit</option>
              <option value="viewer">Viewer — View only</option>
            </select>
          </div>

          <button type="submit" disabled={loading}
            className="cyber-glow flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-display text-sm font-semibold text-primary-foreground transition-all hover:brightness-110 disabled:opacity-50">
            {loading ? "Creating vault..." : "Create Vault"} <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account? <Link to="/signin" className="font-display text-primary hover:underline">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default SignUp;
