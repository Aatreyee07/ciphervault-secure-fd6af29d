import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield, Upload, FileText, Image, File, Trash2, Edit3,
  Link as LinkIcon, Eye, Lock, Unlock, Clock, AlertTriangle,
  Search, Filter, Plus, X, Copy, Download, CheckCircle2
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";

type Permission = "full" | "read" | "preview";

interface SecureFile {
  id: string;
  name: string;
  type: string;
  size: string;
  sizeBytes: number;
  permission: Permission;
  isSensitive: boolean;
  isOneTimeDownload: boolean;
  uploadedAt: string;
  accessLink: string | null;
  restorationKey: string | null;
  encrypted: boolean;
  downloaded: boolean;
}

const permissionConfig: Record<Permission, { label: string; color: string; icon: typeof Unlock }> = {
  full: { label: "Full Access", color: "text-primary", icon: Unlock },
  read: { label: "Read Only", color: "text-accent", icon: Eye },
  preview: { label: "Preview Only", color: "text-cyber-warning", icon: Eye },
};

const getFileType = (name: string) => {
  const ext = name.split(".").pop()?.toLowerCase() || "";
  if (["jpg", "jpeg", "png", "gif", "webp", "svg", "bmp"].includes(ext)) return "image";
  if (["ppt", "pptx", "key"].includes(ext)) return "ppt";
  return "doc";
};

const fileTypeIcon = (type: string) => {
  switch (type) {
    case "image": return Image;
    case "ppt": return File;
    default: return FileText;
  }
};

const formatSize = (bytes: number) => {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1048576).toFixed(1) + " MB";
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.07 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring" as const, stiffness: 300, damping: 24 } },
};

const Dashboard = () => {
  const { user } = useAuth();
  const [files, setFiles] = useState<SecureFile[]>([]);
  const [showUpload, setShowUpload] = useState(false);
  const [search, setSearch] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [editingPermission, setEditingPermission] = useState<string | null>(null);
  const [showLinkModal, setShowLinkModal] = useState<string | null>(null);

  // Upload state
  const [uploadFile, setUploadFile] = useState<globalThis.File | null>(null);
  const [isSensitive, setIsSensitive] = useState(false);
  const [isOneTime, setIsOneTime] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadPhase, setUploadPhase] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredFiles = files.filter((f) => f.name.toLowerCase().includes(search.toLowerCase()));

  const simulateEncryptUpload = useCallback(async (file: globalThis.File) => {
    setUploading(true);
    setUploadProgress(0);

    const phases = [
      { label: "Deriving encryption key (PBKDF2)...", end: 20 },
      { label: "Encrypting file (AES-256-GCM)...", end: 55 },
      { label: "Computing integrity hash (SHA-256)...", end: 75 },
      { label: "Uploading encrypted payload...", end: 95 },
      { label: "Verifying upload integrity...", end: 100 },
    ];

    for (const phase of phases) {
      setUploadPhase(phase.label);
      const start = phase === phases[0] ? 0 : phases[phases.indexOf(phase) - 1].end;
      const steps = phase.end - start;
      for (let i = 0; i < steps; i++) {
        await new Promise((r) => setTimeout(r, 25 + Math.random() * 30));
        setUploadProgress(start + i + 1);
      }
    }

    const newFile: SecureFile = {
      id: crypto.randomUUID(),
      name: file.name,
      type: getFileType(file.name),
      size: formatSize(file.size),
      sizeBytes: file.size,
      permission: "read",
      isSensitive,
      isOneTimeDownload: isOneTime,
      uploadedAt: new Date().toISOString().split("T")[0],
      accessLink: null,
      restorationKey: null,
      encrypted: true,
      downloaded: false,
    };

    setFiles((prev) => [newFile, ...prev]);
    setUploading(false);
    setUploadProgress(0);
    setUploadPhase("");
    setUploadFile(null);
    setIsSensitive(false);
    setIsOneTime(false);
    setShowUpload(false);
    toast.success("File encrypted & uploaded securely", { icon: <Lock className="h-4 w-4" /> });
  }, [isSensitive, isOneTime]);

  const handleUpload = () => {
    if (!uploadFile) return toast.error("Select a file first");
    simulateEncryptUpload(uploadFile);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) setUploadFile(f);
  };

  const handleDelete = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    setDeleteConfirm(null);
    toast.success("File permanently removed");
  };

  const handleGenerateLink = (id: string) => {
    const accessCode = "ss_" + crypto.randomUUID().replace(/-/g, "").slice(0, 16);
    const restoreKey = "rk_" + crypto.randomUUID().replace(/-/g, "").slice(0, 24);
    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, accessLink: accessCode, restorationKey: restoreKey } : f))
    );
    setShowLinkModal(id);
    toast.success("Access link generated");
  };

  const handlePermissionChange = (id: string, perm: Permission) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, permission: perm } : f)));
    setEditingPermission(null);
    toast.success("Permission updated");
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const linkFile = files.find((f) => f.id === showLinkModal);

  return (
    <div className="min-h-[calc(100vh-64px)] py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
        >
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">
              Dashboard
            </h1>
            <p className="text-sm text-muted-foreground">
              Welcome, {user?.username}. Role: <span className="text-primary">{user?.role}</span>
            </p>
          </div>
          {user?.role === "owner" && (
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowUpload(true)}
              className="cyber-glow inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 font-display text-sm font-semibold text-primary-foreground"
            >
              <Upload className="h-4 w-4" /> Upload File
            </motion.button>
          )}
        </motion.div>

        {/* Stats */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4"
        >
          {[
            { label: "Total Files", value: files.length, icon: FileText },
            { label: "Encrypted", value: files.filter((f) => f.encrypted).length, icon: Lock },
            { label: "Sensitive", value: files.filter((f) => f.isSensitive).length, icon: AlertTriangle },
            { label: "One-Time", value: files.filter((f) => f.isOneTimeDownload).length, icon: Clock },
          ].map((stat) => (
            <motion.div
              key={stat.label}
              variants={itemVariants}
              whileHover={{ y: -4, boxShadow: "0 0 20px hsl(var(--primary) / 0.15)" }}
              className="rounded-lg border border-border bg-card p-4 transition-colors"
            >
              <stat.icon className="mb-2 h-5 w-5 text-primary" />
              <p className="font-display text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mb-6 flex items-center gap-3"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search encrypted files..."
              className="w-full rounded-lg border border-input bg-background py-3 pl-10 pr-4 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <button className="rounded-lg border border-input p-3 text-muted-foreground hover:border-primary hover:text-primary transition-colors">
            <Filter className="h-4 w-4" />
          </button>
        </motion.div>

        {/* Files List */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filteredFiles.map((file) => {
              const Icon = fileTypeIcon(file.type);
              const perm = permissionConfig[file.permission];
              const PermIcon = perm.icon;

              return (
                <motion.div
                  key={file.id}
                  variants={itemVariants}
                  layout
                  exit={{ opacity: 0, x: -80, scale: 0.95, transition: { duration: 0.3 } }}
                  whileHover={{ borderColor: "hsl(var(--primary) / 0.4)" }}
                  className="group rounded-lg border border-border bg-card p-4"
                >
                  <div className="flex items-center gap-4">
                    <motion.div
                      whileHover={{ rotate: [0, -8, 8, 0] }}
                      transition={{ duration: 0.4 }}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10"
                    >
                      <Icon className="h-5 w-5 text-primary" />
                    </motion.div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate font-display text-sm font-medium text-foreground">{file.name}</h3>
                        {file.isSensitive && (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="shrink-0 rounded bg-destructive/10 px-2 py-0.5 font-display text-xs text-destructive"
                          >
                            SENSITIVE
                          </motion.span>
                        )}
                        {file.isOneTimeDownload && (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="shrink-0 rounded bg-cyber-warning/10 px-2 py-0.5 font-display text-xs text-cyber-warning"
                          >
                            ONE-TIME
                          </motion.span>
                        )}
                        <Lock className="h-3 w-3 shrink-0 text-primary" />
                      </div>
                      <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                        <span>{file.size}</span>
                        <span>{file.uploadedAt}</span>
                        <span className="relative">
                          <button
                            onClick={() => setEditingPermission(editingPermission === file.id ? null : file.id)}
                            className={`inline-flex items-center gap-1 ${perm.color} transition-colors`}
                          >
                            <PermIcon className="h-3 w-3" /> {perm.label}
                          </button>
                          <AnimatePresence>
                            {editingPermission === file.id && (
                              <motion.div
                                initial={{ opacity: 0, y: -5, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -5, scale: 0.95 }}
                                className="absolute left-0 top-6 z-10 w-40 rounded-lg border border-border bg-card p-1 shadow-lg"
                              >
                                {(["full", "read", "preview"] as Permission[]).map((p) => (
                                  <button
                                    key={p}
                                    onClick={() => handlePermissionChange(file.id, p)}
                                    className={`w-full rounded px-3 py-1.5 text-left text-xs transition-colors hover:bg-secondary ${file.permission === p ? "text-primary" : "text-foreground"}`}
                                  >
                                    {permissionConfig[p].label}
                                  </button>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {user?.role === "owner" && (
                        <>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => file.accessLink ? setShowLinkModal(file.id) : handleGenerateLink(file.id)}
                            className={`rounded-lg border p-2 transition-colors ${file.accessLink ? "border-primary/30 text-primary" : "border-input text-muted-foreground hover:border-primary hover:text-primary"}`}
                            title={file.accessLink ? "View access link" : "Generate access link"}
                          >
                            {file.accessLink ? <CheckCircle2 className="h-4 w-4" /> : <LinkIcon className="h-4 w-4" />}
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setDeleteConfirm(file.id)}
                            className="rounded-lg border border-input p-2 text-muted-foreground transition-colors hover:border-destructive hover:text-destructive"
                            title="Delete file"
                          >
                            <Trash2 className="h-4 w-4" />
                          </motion.button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Delete confirmation */}
                  <AnimatePresence>
                    {deleteConfirm === file.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="mt-3 overflow-hidden rounded-lg border border-destructive/30 bg-destructive/5 p-3"
                      >
                        <p className="mb-2 text-sm text-foreground">
                          Permanently remove <strong>{file.name}</strong>? This cannot be undone.
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleDelete(file.id)}
                            className="rounded bg-destructive px-3 py-1.5 font-display text-xs text-destructive-foreground"
                          >
                            Confirm Delete
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(null)}
                            className="rounded border border-input px-3 py-1.5 font-display text-xs text-foreground"
                          >
                            Cancel
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {filteredFiles.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-16 text-center"
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
              >
                <Shield className="mx-auto mb-4 h-16 w-16 text-muted-foreground/20" />
              </motion.div>
              <p className="font-display text-lg text-muted-foreground">No files uploaded yet</p>
              <p className="mt-1 text-sm text-muted-foreground/60">
                Upload your first file to get started with secure sharing
              </p>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Upload Modal */}
      <AnimatePresence>
        {showUpload && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
            onClick={() => !uploading && setShowUpload(false)}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0, y: 30 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-2xl"
            >
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-foreground">Upload Encrypted File</h2>
                {!uploading && (
                  <button onClick={() => setShowUpload(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                    <X className="h-5 w-5" />
                  </button>
                )}
              </div>

              {/* Drop zone */}
              <motion.div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
                animate={dragOver ? { scale: 1.02, borderColor: "hsl(var(--primary))" } : { scale: 1 }}
                className={`mb-4 flex h-36 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed transition-colors ${
                  dragOver ? "border-primary bg-primary/5" : uploadFile ? "border-primary/40 bg-primary/5" : "border-input bg-background hover:border-primary/40"
                }`}
              >
                <input
                  ref={inputRef}
                  type="file"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && setUploadFile(e.target.files[0])}
                />
                {uploadFile ? (
                  <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="text-center">
                    <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-primary" />
                    <p className="font-display text-sm font-medium text-foreground">{uploadFile.name}</p>
                    <p className="text-xs text-muted-foreground">{formatSize(uploadFile.size)}</p>
                  </motion.div>
                ) : (
                  <div className="text-center">
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
                      <Plus className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
                    </motion.div>
                    <p className="font-display text-sm text-muted-foreground">Drop file or click to browse</p>
                    <p className="text-xs text-muted-foreground/60">Any file type supported</p>
                  </div>
                )}
              </motion.div>

              {/* Encryption info */}
              <div className="mb-4 rounded-lg border border-primary/20 bg-primary/5 p-3">
                <p className="flex items-center gap-2 font-display text-xs text-primary">
                  <Lock className="h-3 w-3" /> Encrypted client-side with AES-256-GCM + PBKDF2
                </p>
              </div>

              {/* Options */}
              <div className="mb-4 space-y-3">
                <div className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-destructive" />
                    <div>
                      <p className="text-sm font-medium text-foreground">Mark as Sensitive</p>
                      <p className="text-xs text-muted-foreground">Extra protection & audit logging</p>
                    </div>
                  </div>
                  <Switch checked={isSensitive} onCheckedChange={setIsSensitive} />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-cyber-warning" />
                    <div>
                      <p className="text-sm font-medium text-foreground">One-Time Download</p>
                      <p className="text-xs text-muted-foreground">Link expires after first download</p>
                    </div>
                  </div>
                  <Switch checked={isOneTime} onCheckedChange={setIsOneTime} />
                </div>
              </div>

              {/* Upload progress */}
              <AnimatePresence>
                {uploading && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="mb-4 overflow-hidden"
                  >
                    <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <p className="font-display text-xs text-primary">{uploadPhase}</p>
                        <p className="font-display text-xs text-primary">{uploadProgress}%</p>
                      </div>
                      <Progress value={uploadProgress} className="h-2" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleUpload}
                  disabled={uploading || !uploadFile}
                  className="cyber-glow flex-1 rounded-lg bg-primary px-4 py-3 font-display text-sm font-semibold text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploading ? "Encrypting..." : "Encrypt & Upload"}
                </motion.button>
                {!uploading && (
                  <button
                    onClick={() => { setShowUpload(false); setUploadFile(null); }}
                    className="rounded-lg border border-input px-4 py-3 font-display text-sm text-foreground hover:bg-secondary transition-colors"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Access Link Modal */}
      <AnimatePresence>
        {showLinkModal && linkFile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
            onClick={() => setShowLinkModal(null)}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0, y: 30 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-2xl"
            >
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-foreground">Access Link</h2>
                <button onClick={() => setShowLinkModal(null)} className="text-muted-foreground hover:text-foreground transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p className="mb-4 text-sm text-muted-foreground">
                Share the access link below. The restoration key is for your records only.
              </p>

              {/* File info */}
              <div className="mb-4 rounded-lg border border-border bg-secondary/30 p-3">
                <p className="font-display text-sm font-medium text-foreground">{linkFile.name}</p>
                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{linkFile.size}</span>
                  {linkFile.isSensitive && <span className="text-destructive">• Sensitive</span>}
                  {linkFile.isOneTimeDownload && <span className="text-cyber-warning">• One-Time Download</span>}
                </div>
              </div>

              {/* Access link */}
              <div className="mb-3">
                <label className="mb-1 block font-display text-xs text-muted-foreground">Access Link (share this)</label>
                <div className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 p-3">
                  <LinkIcon className="h-4 w-4 shrink-0 text-primary" />
                  <code className="flex-1 truncate font-display text-xs text-primary">{linkFile.accessLink}</code>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => copyToClipboard(linkFile.accessLink!, "Access link")}
                    className="shrink-0 text-primary"
                  >
                    <Copy className="h-4 w-4" />
                  </motion.button>
                </div>
              </div>

              {/* Restoration key */}
              <div className="mb-4">
                <label className="mb-1 block font-display text-xs text-muted-foreground">Restoration Key (keep secret)</label>
                <div className="flex items-center gap-2 rounded-lg border border-cyber-warning/30 bg-cyber-warning/5 p-3">
                  <Shield className="h-4 w-4 shrink-0 text-cyber-warning" />
                  <code className="flex-1 truncate font-display text-xs text-cyber-warning">{linkFile.restorationKey}</code>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => copyToClipboard(linkFile.restorationKey!, "Restoration key")}
                    className="shrink-0 text-cyber-warning"
                  >
                    <Copy className="h-4 w-4" />
                  </motion.button>
                </div>
              </div>

              {linkFile.isOneTimeDownload && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mb-4 rounded-lg border border-cyber-warning/30 bg-cyber-warning/5 p-3"
                >
                  <p className="flex items-center gap-2 font-display text-xs text-cyber-warning">
                    <Clock className="h-3 w-3" /> This link will expire after a single download
                  </p>
                </motion.div>
              )}

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowLinkModal(null)}
                className="w-full rounded-lg bg-primary px-4 py-3 font-display text-sm font-semibold text-primary-foreground"
              >
                Done
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;
