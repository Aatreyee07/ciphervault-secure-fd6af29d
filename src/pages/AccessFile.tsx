import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield, Link as LinkIcon, Download, Lock, Eye, Edit3,
  AlertTriangle, CheckCircle2, X, Send, FileText, Clock
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useFiles, hashPassword } from "@/contexts/FileContext";
import { toast } from "sonner";

const AccessFile = () => {
  const { user } = useAuth();
  const { getFileByLink, addComment, updateFile } = useFiles();
  const [linkInput, setLinkInput] = useState("");
  const [foundFile, setFoundFile] = useState<ReturnType<typeof getFileByLink>>(undefined);
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordVerified, setPasswordVerified] = useState(false);
  const [showPasswordPrompt, setShowPasswordPrompt] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [searching, setSearching] = useState(false);

  const handleSearch = async () => {
    if (!linkInput.trim()) return toast.error("Paste an access link");
    setSearching(true);
    setPasswordVerified(false);
    setShowPasswordPrompt(false);
    setPasswordInput("");

    // Simulate network delay
    await new Promise(r => setTimeout(r, 800));

    const file = getFileByLink(linkInput.trim());
    setSearching(false);

    if (!file) {
      setFoundFile(undefined);
      return toast.error("File not found or link expired");
    }

    if (file.isOneTimeDownload && file.downloaded) {
      setFoundFile(undefined);
      return toast.error("This one-time download link has already been used");
    }

    setFoundFile(file);

    if (file.isSensitive) {
      setShowPasswordPrompt(true);
    } else {
      setPasswordVerified(true);
    }

    toast.success("File located");
  };

  const handlePasswordCheck = async () => {
    if (!foundFile || !passwordInput) return;
    const hash = await hashPassword(passwordInput);
    if (hash === foundFile.passwordHash) {
      setPasswordVerified(true);
      setShowPasswordPrompt(false);
      toast.success("Password verified — access granted");
    } else {
      toast.error("Incorrect password");
    }
  };

  const handleDownload = () => {
    if (!foundFile || !foundFile.blob) return toast.error("File data unavailable");

    const url = URL.createObjectURL(foundFile.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = foundFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    if (foundFile.isOneTimeDownload) {
      updateFile(foundFile.id, { downloaded: true });
      toast.success("File downloaded — one-time link is now expired");
    } else {
      toast.success("File downloaded successfully");
    }
  };

  const handleAddComment = () => {
    if (!foundFile || !newComment.trim()) return;
    addComment(foundFile.id, `${user?.username || "Anonymous"}: ${newComment}`);
    setNewComment("");
    // Re-fetch to get updated comments
    const updated = getFileByLink(linkInput.trim());
    if (updated) setFoundFile(updated);
    toast.success("Comment added");
  };

  const isMember = user?.role === "member";
  const isViewer = user?.role === "viewer";

  return (
    <div className="min-h-[calc(100vh-64px)] py-8 relative">
      {/* Scan-line overlay */}
      <div className="scan-line-overlay pointer-events-none fixed inset-0 z-10" />

      <div className="container mx-auto px-4 max-w-2xl relative z-20">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="mb-8 text-center"
        >
          <motion.div
            animate={{ rotateY: [0, 360] }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="inline-block mb-4"
          >
            <Shield className="h-12 w-12 text-primary" />
          </motion.div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Access Secure File
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isMember ? "Paste an access link to view & comment on files" :
             isViewer ? "Paste an access link to view files" :
             "Paste an access link to access shared files"}
          </p>
        </motion.div>

        {/* Link Input */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <div className="flex gap-2">
            <div className="relative flex-1">
              <LinkIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={linkInput}
                onChange={e => setLinkInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSearch()}
                placeholder="Paste access link here (e.g. ss_abc123...)"
                className="w-full rounded-lg border border-input bg-background py-3 pl-10 pr-4 font-display text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleSearch}
              disabled={searching}
              className="cyber-glow rounded-lg bg-primary px-5 py-3 font-display text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              {searching ? (
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                  <Shield className="h-4 w-4" />
                </motion.div>
              ) : "Find"}
            </motion.button>
          </div>
        </motion.div>

        {/* Password Prompt for Sensitive Files */}
        <AnimatePresence>
          {showPasswordPrompt && foundFile && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 overflow-hidden"
            >
              <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                  >
                    <AlertTriangle className="h-6 w-6 text-destructive" />
                  </motion.div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-foreground">Sensitive File — Password Required</h3>
                    <p className="text-xs text-muted-foreground">This file is protected. Enter the password provided by the owner.</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={e => setPasswordInput(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && handlePasswordCheck()}
                      placeholder="Enter file password"
                      className="w-full rounded-lg border border-input bg-background py-3 pl-10 pr-4 font-display text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handlePasswordCheck}
                    className="rounded-lg bg-primary px-5 py-3 font-display text-sm font-semibold text-primary-foreground"
                  >
                    Verify
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* File Result */}
        <AnimatePresence>
          {foundFile && passwordVerified && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            >
              <div className="rounded-xl border border-primary/30 bg-card p-6 shadow-lg">
                {/* File info header */}
                <div className="flex items-center gap-4 mb-4">
                  <motion.div
                    whileHover={{ rotate: [0, -10, 10, 0] }}
                    className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10"
                  >
                    <FileText className="h-6 w-6 text-primary" />
                  </motion.div>
                  <div className="flex-1">
                    <h3 className="font-display text-lg font-bold text-foreground">{foundFile.name}</h3>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                      <span>{foundFile.size}</span>
                      <span>{foundFile.uploadedAt}</span>
                      {foundFile.isSensitive && (
                        <span className="rounded bg-destructive/10 px-2 py-0.5 font-display text-destructive">SENSITIVE</span>
                      )}
                      {foundFile.isOneTimeDownload && (
                        <span className="rounded bg-cyber-warning/10 px-2 py-0.5 font-display text-cyber-warning">ONE-TIME</span>
                      )}
                    </div>
                  </div>
                  <CheckCircle2 className="h-6 w-6 text-primary" />
                </div>

                {/* Encryption badge */}
                <div className="mb-4 rounded-lg border border-primary/20 bg-primary/5 p-3">
                  <p className="flex items-center gap-2 font-display text-xs text-primary">
                    <Lock className="h-3 w-3" /> File verified — AES-256-GCM encrypted
                  </p>
                </div>

                {/* Download button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleDownload}
                  disabled={foundFile.isOneTimeDownload && foundFile.downloaded}
                  className="cyber-glow w-full rounded-lg bg-primary px-4 py-4 font-display text-sm font-semibold text-primary-foreground flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mb-4"
                >
                  <Download className="h-5 w-5" />
                  {foundFile.isOneTimeDownload && foundFile.downloaded ? "Link Expired" : "Download File"}
                </motion.button>

                {foundFile.isOneTimeDownload && !foundFile.downloaded && (
                  <div className="mb-4 rounded-lg border border-cyber-warning/30 bg-cyber-warning/5 p-3">
                    <p className="flex items-center gap-2 font-display text-xs text-cyber-warning">
                      <Clock className="h-3 w-3" /> Warning: This download link will expire after use
                    </p>
                  </div>
                )}

                {/* Member: Comment section */}
                {isMember && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="mt-4 border-t border-border pt-4"
                  >
                    <h4 className="font-display text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                      <Edit3 className="h-4 w-4 text-primary" /> Comments
                    </h4>

                    {/* Existing comments */}
                    <div className="space-y-2 mb-3 max-h-48 overflow-y-auto">
                      {foundFile.comments.length === 0 ? (
                        <p className="text-xs text-muted-foreground italic">No comments yet</p>
                      ) : (
                        foundFile.comments.map((c, i) => (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="rounded-lg bg-secondary/50 p-2"
                          >
                            <p className="text-xs text-foreground">{c}</p>
                          </motion.div>
                        ))
                      )}
                    </div>

                    {/* Add comment */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newComment}
                        onChange={e => setNewComment(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && handleAddComment()}
                        placeholder="Add a comment..."
                        className="flex-1 rounded-lg border border-input bg-background py-2 px-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={handleAddComment}
                        className="rounded-lg bg-primary p-2 text-primary-foreground"
                      >
                        <Send className="h-4 w-4" />
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {/* Viewer: Read-only notice */}
                {isViewer && (
                  <div className="mt-4 rounded-lg border border-border bg-secondary/30 p-3">
                    <p className="flex items-center gap-2 font-display text-xs text-muted-foreground">
                      <Eye className="h-3 w-3" /> You have view-only access to this file
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Searching animation */}
        <AnimatePresence>
          {searching && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-16 text-center"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
              >
                <Shield className="mx-auto h-12 w-12 text-primary" />
              </motion.div>
              <p className="mt-4 font-display text-sm text-muted-foreground">
                Searching encrypted file registry...
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AccessFile;
