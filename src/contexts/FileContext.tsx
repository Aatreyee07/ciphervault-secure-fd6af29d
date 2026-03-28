import React, { createContext, useContext, useState, useCallback } from "react";

export type Permission = "full" | "read" | "preview";

export interface SecureFile {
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
  passwordHash: string;
  blob: Blob | null;
  comments: string[];
  ownerId: string;
}

interface FileContextType {
  files: SecureFile[];
  addFile: (file: SecureFile) => void;
  removeFile: (id: string) => void;
  updateFile: (id: string, updates: Partial<SecureFile>) => void;
  getFileByLink: (linkCode: string) => SecureFile | undefined;
  addComment: (fileId: string, comment: string) => void;
}

const FileContext = createContext<FileContextType | undefined>(undefined);

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");
}

export { hashPassword };

export const FileProvider = ({ children }: { children: React.ReactNode }) => {
  const [files, setFiles] = useState<SecureFile[]>([]);

  const addFile = useCallback((file: SecureFile) => {
    setFiles(prev => [file, ...prev]);
  }, []);

  const removeFile = useCallback((id: string) => {
    setFiles(prev => {
      const file = prev.find(f => f.id === id);
      if (file?.blob) URL.revokeObjectURL(URL.createObjectURL(file.blob));
      return prev.filter(f => f.id !== id);
    });
  }, []);

  const updateFile = useCallback((id: string, updates: Partial<SecureFile>) => {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
  }, []);

  const getFileByLink = useCallback((linkCode: string) => {
    return files.find(f => f.accessLink === linkCode);
  }, [files]);

  const addComment = useCallback((fileId: string, comment: string) => {
    setFiles(prev => prev.map(f =>
      f.id === fileId ? { ...f, comments: [...f.comments, comment] } : f
    ));
  }, []);

  return (
    <FileContext.Provider value={{ files, addFile, removeFile, updateFile, getFileByLink, addComment }}>
      {children}
    </FileContext.Provider>
  );
};

export const useFiles = () => {
  const context = useContext(FileContext);
  if (!context) throw new Error("useFiles must be used within FileProvider");
  return context;
};
