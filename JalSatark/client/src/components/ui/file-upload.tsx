import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function FileUpload() {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('idProof', file);
      
      const response = await fetch('/api/upload/id-proof', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      
      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`${response.status}: ${errorData}`);
      }
      
      return await response.json();
    },
    onSuccess: (data) => {
      setUploadedFile(data.url);
      toast({
        title: "Upload Successful",
        description: "Your ID proof has been uploaded successfully.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Upload Failed",
        description: "Failed to upload file. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Please select a file smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Invalid File Type",
        description: "Please select a PDF or image file.",
        variant: "destructive",
      });
      return;
    }

    uploadMutation.mutate(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  // Check if user already has uploaded ID proof
  const hasExistingFile = (user as any)?.governmentIdProofUrl || uploadedFile;

  return (
    <div
      className={`border-2 border-dashed rounded-md p-4 text-center transition-colors cursor-pointer ${
        isDragging 
          ? 'border-primary bg-primary/5' 
          : hasExistingFile
          ? 'border-green-500 bg-green-50'
          : 'border-border hover:border-primary'
      }`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => document.getElementById('file-input')?.click()}
      data-testid="file-upload-area"
    >
      <input
        id="file-input"
        type="file"
        className="hidden"
        accept=".pdf,.jpg,.png,.jpeg"
        onChange={handleFileInputChange}
        data-testid="input-file"
      />
      
      {uploadMutation.isPending ? (
        <>
          <i className="fas fa-spinner fa-spin text-2xl text-muted-foreground mb-2"></i>
          <p className="text-sm text-muted-foreground">Uploading...</p>
        </>
      ) : hasExistingFile ? (
        <>
          <i className="fas fa-check-circle text-2xl text-green-500 mb-2"></i>
          <p className="text-sm text-green-600 font-medium">ID Proof Uploaded</p>
          <p className="text-xs text-muted-foreground">Click to replace</p>
        </>
      ) : (
        <>
          <i className="fas fa-cloud-upload-alt text-2xl text-muted-foreground mb-2"></i>
          <p className="text-sm text-muted-foreground">Drop ID proof here or click to upload</p>
          <p className="text-xs text-muted-foreground mt-1">PDF, JPG, PNG up to 5MB</p>
        </>
      )}
    </div>
  );
}
