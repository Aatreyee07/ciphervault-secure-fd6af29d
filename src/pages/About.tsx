import { motion } from "framer-motion";
import { Shield, Lock, Key, Server, Database, Eye, FileCheck, AlertTriangle } from "lucide-react";

const About = () => {
  return (
    <div className="min-h-screen py-16">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-4xl"
        >
          <div className="mb-12 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-2">
              <Shield className="h-4 w-4 text-primary" />
              <span className="font-display text-sm text-primary">About SecureShare</span>
            </div>
            <h1 className="mb-4 font-display text-4xl font-bold text-foreground">
              Zero-Knowledge File Security
            </h1>
            <p className="text-lg text-muted-foreground">
              SecureShare was built on the principle that your files should be invisible to everyone — including us.
            </p>
          </div>

          {/* Architecture */}
          <div className="mb-16 space-y-8">
            <h2 className="font-display text-2xl font-bold text-foreground">How It Works</h2>
            <div className="grid gap-6 md:grid-cols-2">
              {[
                { icon: Lock, title: "Client-Side Encryption", desc: "Files are encrypted in your browser using AES-256-GCM before upload. The plaintext never touches our servers." },
                { icon: Key, title: "PBKDF2 Key Derivation", desc: "Your password is strengthened through 600,000+ iterations of PBKDF2 before being used as an encryption key." },
                { icon: Server, title: "Zero-Knowledge Storage", desc: "Our servers store encrypted blobs. Without your key, the data is computationally indistinguishable from random noise." },
                { icon: Eye, title: "SHA-256 Integrity", desc: "Every file upload includes a cryptographic hash to verify no tampering occurred during transit or storage." },
                { icon: FileCheck, title: "Dual Key Architecture", desc: "Access key for sharing, restoration key for emergencies. Both are encrypted in a dedicated key vault — never stored as plaintext." },
                { icon: Database, title: "Immutable Audit Logs", desc: "Every action — uploads, downloads, access attempts, permission changes — is logged permanently in your database." },
              ].map((item, i) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="rounded-lg border border-border bg-card p-6"
                >
                  <item.icon className="mb-3 h-6 w-6 text-primary" />
                  <h3 className="mb-2 font-display text-base font-semibold text-foreground">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Security Promise */}
          <div className="rounded-lg border border-cyber-warning/30 bg-cyber-warning/5 p-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-cyber-warning" />
              <div>
                <h3 className="mb-2 font-display text-base font-semibold text-foreground">Security Promise</h3>
                <p className="text-sm text-muted-foreground">
                  Even if our servers are fully compromised, your files remain safe. Client-side encryption means
                  the decryption keys never leave your device. An attacker would need to brute-force AES-256 —
                  which would take longer than the age of the universe with current technology.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default About;
