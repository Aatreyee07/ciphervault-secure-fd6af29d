import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Lock, Key, FileCheck, ArrowRight, Eye, Server, Database } from "lucide-react";

const features = [
  { icon: Lock, title: "AES-256-GCM Encryption", desc: "Military-grade client-side encryption before upload. Your data stays invisible to servers." },
  { icon: Key, title: "Dual Key System", desc: "Access key for sharing, restoration key for emergency recovery. Both encrypted, never plaintext." },
  { icon: Eye, title: "Zero-Knowledge Architecture", desc: "Server stores encrypted blobs. No key, no content — even if compromised." },
  { icon: FileCheck, title: "Granular Permissions", desc: "Full access, read-only, or preview-only. One-time links for sensitive files." },
  { icon: Server, title: "Self-Destructing Links", desc: "Sensitive file links expire after one use or time limit. No traces left." },
  { icon: Database, title: "Complete Audit Logs", desc: "Every access, download, and modification tracked and stored in your database." },
];

const Index = () => {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        <div className="cyber-grid scanline absolute inset-0" />
        <div className="container relative mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mx-auto max-w-4xl text-center"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-2">
              <Shield className="h-4 w-4 text-primary" />
              <span className="font-display text-sm text-primary">End-to-End Encrypted File Sharing</span>
            </div>
            <h1 className="mb-6 font-display text-4xl font-bold leading-tight text-foreground md:text-6xl lg:text-7xl">
              Share Files.
              <br />
              <span className="text-primary cyber-glow-text">Stay Secure.</span>
            </h1>
            <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground">
              Client-side encryption ensures your files are protected before they ever leave your device.
              Zero-knowledge architecture means even our servers can't read your data.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                to="/signup"
                className="cyber-glow inline-flex items-center gap-2 rounded-lg bg-primary px-8 py-4 font-display text-sm font-semibold text-primary-foreground transition-all hover:brightness-110"
              >
                Get Started <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-lg border border-border px-8 py-4 font-display text-sm text-foreground transition-colors hover:border-primary hover:bg-primary/5"
              >
                Learn More
              </Link>
            </div>
          </motion.div>

          {/* Terminal-style preview */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mx-auto mt-16 max-w-3xl"
          >
            <div className="cyber-border rounded-lg bg-card p-1">
              <div className="flex items-center gap-2 border-b border-border px-4 py-2">
                <div className="h-3 w-3 rounded-full bg-destructive/60" />
                <div className="h-3 w-3 rounded-full bg-cyber-warning/60" />
                <div className="h-3 w-3 rounded-full bg-primary/60" />
                <span className="ml-2 font-display text-xs text-muted-foreground">secureshare://terminal</span>
              </div>
              <div className="space-y-2 p-4 font-display text-sm">
                <p className="text-muted-foreground">$ secureshare --encrypt document.pdf</p>
                <p className="text-primary">→ Generating AES-256-GCM key...</p>
                <p className="text-primary">→ Encrypting with PBKDF2 key derivation...</p>
                <p className="text-primary">→ SHA-256 integrity hash computed</p>
                <p className="text-cyber-accent">✓ File encrypted client-side</p>
                <p className="text-cyber-accent">✓ Uploading encrypted blob to server</p>
                <p className="text-cyber-accent">✓ Access key generated: ak_7f3x...9kp2</p>
                <p className="text-cyber-warning">✓ Restoration key stored in encrypted vault</p>
                <p className="animate-pulse-glow text-primary">█</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-border py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mb-16 text-center"
          >
            <h2 className="mb-4 font-display text-3xl font-bold text-foreground">Security Architecture</h2>
            <p className="text-muted-foreground">Built with zero-trust principles from the ground up.</p>
          </motion.div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group rounded-lg border border-border bg-card p-6 transition-all hover:border-primary/50 hover:cyber-glow"
              >
                <feature.icon className="mb-4 h-8 w-8 text-primary" />
                <h3 className="mb-2 font-display text-lg font-semibold text-foreground">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-4 font-display text-3xl font-bold text-foreground">Ready to secure your files?</h2>
          <p className="mb-8 text-muted-foreground">No compromises. Your data, your keys, your control.</p>
          <Link
            to="/signup"
            className="cyber-glow inline-flex items-center gap-2 rounded-lg bg-primary px-8 py-4 font-display text-sm font-semibold text-primary-foreground transition-all hover:brightness-110"
          >
            Create Your Vault <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="container mx-auto flex items-center justify-between px-4">
          <div className="flex items-center gap-2 font-display text-sm text-muted-foreground">
            <Shield className="h-4 w-4 text-primary" />
            SecureShare &copy; {new Date().getFullYear()}
          </div>
          <div className="flex gap-4">
            <Link to="/about" className="text-sm text-muted-foreground hover:text-primary">About</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
