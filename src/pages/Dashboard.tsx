import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Upload, FileText, Image, File, Trash2, Edit3, Link as LinkIcon, Eye, Lock, Unlock, Clock, AlertTriangle, Search, Filter, Plus } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

type Permission = "full" | "read" | "preview";

interface SecureFile {
  id: string;
  name: string;
  type: string;
  size: string;
  permission: Permission;
  isSensitive: boolean;
  uploadedAt: string;
  accessKeyGenerated: boolean;
  encrypted: boolean;
}

const mockFiles: SecureFile[] = [
  { id: "1", name: "Q4_Financial_Report.pdf", type: "doc", size: "2.4 MB", permission: "full", isSensitive: false, uploadedAt: "2024-03-15", accessKeyGenerated: true, encrypted: true },
  { id: "2", name: "product_roadmap.pptx", type: "ppt", size: "8.1 MB", permission: "read", isSensitive: false, uploadedAt: "2024-03-14", accessKeyGenerated: true, encrypted: true },
  { id: "3", name: "confidential_blueprint.png", type: "image", size: "4.7 MB", permission: "preview", isSensitive: true, uploadedAt: "2024-03-12", accessKeyGenerated: false, encrypted: true },
  { id: "4", name: "employee_data.xlsx", type: "doc", size: "1.2 MB", permission: "full", isSensitive: true, uploadedAt: "2024-03-10", accessKeyGenerated: true, encrypted: true },
];

const permissionConfig: Record<Permission, { label: string; color: string; icon: typeof Unlock }> = {
  full: { label: "Full Access", color: "text-primary", icon: Unlock },
  read: { label: "Read Only", color: "text-cyber-accent", icon: Eye },
  preview: { label: "Preview Only", color: "text-cyber-warning", icon: Eye },
};

const fileTypeIcon = (type: string) => {
  switch (type) {
    case "doc": return FileText;
    case "ppt": return File;
    case "image": return Image;
    default: return File;
  }
};

const Dashboard = () => {
  const { user } = useAuth();
  const [files, setFiles] = useState<SecureFile[]>(mockFiles);
  const [showUpload, setShowUpload] = useState(false);
  const [search, setSearch] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [editingPermission, setEditingPermission] = useState<string | null>(null);

  const filteredFiles = files.filter((f) => f.name.toLowerCase().includes(search.toLowerCase()));

  const handleUpload = () => {
    const newFile: SecureFile = {
      id: crypto.randomUUID(),
      name: "new_encrypted_file.pdf",
      type: "doc",
      size: "1.0 MB",
      permission: "read",
      isSensitive: false,
      uploadedAt: new Date().toISOString().split("T")[0],
      accessKeyGenerated: false,
      encrypted: true,
    };
    setFiles((prev) => [newFile, ...prev]);
    setShowUpload(false);
    toast.success("File encrypted and uploaded");
  };

  const handleDelete = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    setDeleteConfirm(null);
    toast.success("File permanently removed from system");
  };

  const handleGenerateKey = (id: string) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, accessKeyGenerated: true } : f)));
    toast.success("Access key generated: ak_" + crypto.randomUUID().slice(0, 8));
  };

  const handlePermissionChange = (id: string, perm: Permission) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, permission: perm } : f)));
    setEditingPermission(null);
    toast.success("Permission updated");
  };

  return (
    <div className="min-h-[calc(100vh-64px)] py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">Dashboard</h1>
            <p className="text-sm text-muted-foreground">Welcome, {user?.username}. Role: <span className="text-primary">{user?.role}</span></p>
          </div>
          {user?.role === "owner" && (
            <button
              onClick={() => setShowUpload(true)}
              className="cyber-glow inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 font-display text-sm font-semibold text-primary-foreground"
            >
              <Upload className="h-4 w-4" /> Upload File
            </button>
          )}
        </div>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { label: "Total Files", value: files.length, icon: FileText },
            { label: "Encrypted", value: files.filter((f) => f.encrypted).length, icon: Lock },
            { label: "Sensitive", value: files.filter((f) => f.isSensitive).length, icon: AlertTriangle },
            { label: "Keys Generated", value: files.filter((f) => f.accessKeyGenerated).length, icon: LinkIcon },
          ].map((stat) => (
            <div key={stat.label} className="rounded-lg border border-border bg-card p-4">
              <stat.icon className="mb-2 h-5 w-5 text-primary" />
              <p className="font-display text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="mb-6 flex items-center gap-3">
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
          <button className="rounded-lg border border-input p-3 text-muted-foreground hover:border-primary hover:text-primary">
            <Filter className="h-4 w-4" />
          </button>
        </div>

        {/* Files List */}
        <div className="space-y-3">
          <AnimatePresence>
            {filteredFiles.map((file) => {
              const Icon = fileTypeIcon(file.type);
              const perm = permissionConfig[file.permission];
              const PermIcon = perm.icon;

              return (
                <motion.div
                  key={file.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  className="group rounded-lg border border-border bg-card p-4 transition-all hover:border-primary/30"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate font-display text-sm font-medium text-foreground">{file.name}</h3>
                        {file.isSensitive && (
                          <span className="shrink-0 rounded bg-cyber-warning/10 px-2 py-0.5 font-display text-xs text-cyber-warning">SENSITIVE</span>
                        )}
                        <Lock className="h-3 w-3 shrink-0 text-primary" />
                      </div>
                      <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                        <span>{file.size}</span>
                        <span>{file.uploadedAt}</span>
                        <span className="relative">
                          <button onClick={() => setEditingPermission(editingPermission === file.id ? null : file.id)} className={`inline-flex items-center gap-1 ${perm.color}`}>
                            <PermIcon className="h-3 w-3" /> {perm.label}
                          </button>
                          {editingPermission === file.id && (
                            <div className="absolute left-0 top-6 z-10 w-40 rounded-lg border border-border bg-card p-1 shadow-lg">
                              {(["full", "read", "preview"] as Permission[]).map((p) => (
                                <button key={p} onClick={() => handlePermissionChange(file.id, p)}
                                  className={`w-full rounded px-3 py-1.5 text-left text-xs transition-colors hover:bg-secondary ${file.permission === p ? "text-primary" : "text-foreground"}`}>
                                  {permissionConfig[p].label}
                                </button>
                              ))}
                            </div>
                          )}
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {!file.accessKeyGenerated && user?.role === "owner" && (
                        <button onClick={() => handleGenerateKey(file.id)} className="rounded-lg border border-input p-2 text-muted-foreground transition-colors hover:border-primary hover:text-primary" title="Generate access key">
                          <LinkIcon className="h-4 w-4" />
                        </button>
                      )}
                      {user?.role === "owner" && (
                        <>
                          <button className="rounded-lg border border-input p-2 text-muted-foreground transition-colors hover:border-primary hover:text-primary" title="Edit file">
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button onClick={() => setDeleteConfirm(file.id)} className="rounded-lg border border-input p-2 text-muted-foreground transition-colors hover:border-destructive hover:text-destructive" title="Delete file">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Delete confirmation */}
                  {deleteConfirm === file.id && (
                    <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} className="mt-3 overflow-hidden rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                      <p className="mb-2 text-sm text-foreground">Permanently remove <strong>{file.name}</strong>? This cannot be undone.</p>
                      <div className="flex gap-2">
                        <button onClick={() => handleDelete(file.id)} className="rounded bg-destructive px-3 py-1.5 font-display text-xs text-destructive-foreground">Confirm Delete</button>
                        <button onClick={() => setDeleteConfirm(null)} className="rounded border border-input px-3 py-1.5 font-display text-xs text-foreground">Cancel</button>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>

          {filteredFiles.length === 0 && (
            <div className="py-16 text-center">
              <Shield className="mx-auto mb-4 h-12 w-12 text-muted-foreground/30" />
              <p className="font-display text-muted-foreground">No files found</p>
            </div>
          )}
        </div>
      </div>

      {/* Upload Modal */}
      <AnimatePresence>
        {showUpload && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
            onClick={() => setShowUpload(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-lg border border-border bg-card p-6"
            >
              <h2 className="mb-4 font-display text-lg font-bold text-foreground">Upload Encrypted File</h2>
              <div className="mb-4 flex h-32 items-center justify-center rounded-lg border-2 border-dashed border-input bg-background transition-colors hover:border-primary">
                <div className="text-center">
                  <Plus className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
                  <p className="font-display text-sm text-muted-foreground">Drop file or click to browse</p>
                  <p className="text-xs text-muted-foreground">DOC, PPT, Images, and more</p>
                </div>
              </div>
              <div className="mb-4 rounded-lg border border-primary/20 bg-primary/5 p-3">
                <p className="flex items-center gap-2 font-display text-xs text-primary">
                  <Lock className="h-3 w-3" /> File will be encrypted client-side with AES-256-GCM before upload
                </p>
              </div>
              <div className="mb-4">
                <label className="mb-1 block font-display text-xs text-muted-foreground">Mark as Sensitive</label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="h-3 w-3 accent-primary" />
                  <span className="text-sm text-foreground">Enable one-time download links</span>
                </label>
              </div>
              <div className="flex gap-2">
                <button onClick={handleUpload} className="cyber-glow flex-1 rounded-lg bg-primary px-4 py-3 font-display text-sm font-semibold text-primary-foreground">
                  Encrypt & Upload
                </button>
                <button onClick={() => setShowUpload(false)} className="rounded-lg border border-input px-4 py-3 font-display text-sm text-foreground">
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;
