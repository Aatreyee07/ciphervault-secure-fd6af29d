import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, ArrowRight } from "lucide-react";
import { toast } from "sonner";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email");
      return;
    }
    setSent(true);
    toast.success("Restoration code sent to " + email);
  };

  return (
    <div className="flex min-h-[calc(100vh-64px)] items-center justify-center px-4 py-16">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Shield className="mx-auto mb-4 h-10 w-10 text-primary" />
          <h1 className="font-display text-2xl font-bold text-foreground">
            {sent ? "Check Your Email" : "Forgot Password"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {sent ? `A restoration code has been sent to ${email}` : "Enter your email to receive a restoration code"}
          </p>
        </div>

        {!sent ? (
          <form onSubmit={handleSubmit} className="cyber-border rounded-lg bg-card p-6 space-y-4">
            <div>
              <label className="mb-1 block font-display text-xs text-muted-foreground">Email Address</label>
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-input bg-background px-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="agent@secureshare.io"
              />
            </div>
            <button type="submit" className="cyber-glow flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-display text-sm font-semibold text-primary-foreground">
              Send Restoration Code <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <div className="cyber-border rounded-lg bg-card p-6 text-center">
            <p className="mb-4 text-sm text-muted-foreground">Follow the instructions in the email to reset your password.</p>
            <Link to="/signin" className="font-display text-sm text-primary hover:underline">Back to Sign In</Link>
          </div>
        )}

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Remember your password? <Link to="/signin" className="font-display text-primary hover:underline">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
