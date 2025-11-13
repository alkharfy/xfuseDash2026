'use client';

import { useState } from 'react';
import { createBrowserClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface UseFileUploadOptions {
  bucket: string;
  path?: string;
  onSuccess?: (url: string, path: string) => void | Promise<void>;
  onError?: (error: Error) => void;
  maxSize?: number; // in bytes, default 100MB
  allowedTypes?: string[]; // e.g., ['image/png', 'image/jpeg', 'application/pdf']
  showToast?: boolean;
  multiple?: boolean; // Support multiple file uploads
}

interface UseFileUploadResult {
  upload: (file: File) => Promise<{ url: string; path: string } | null>;
  uploadMultiple: (files: File[]) => Promise<Array<{ url: string; path: string } | null>>;
  remove: (filePath: string) => Promise<void>;
  getPublicUrl: (filePath: string) => string;
  isUploading: boolean;
  progress: number;
  error: Error | null;
}

/**
 * Custom hook for uploading files to Supabase Storage
 *
 * @example
 * const { upload, uploadMultiple, remove, isUploading, progress } = useFileUpload({
 *   bucket: 'client-documents',
 *   path: 'market-research',
 *   maxSize: 100 * 1024 * 1024, // 100MB
 *   allowedTypes: ['image/png', 'image/jpeg', 'application/pdf', 'application/msword'],
 *   onSuccess: (url) => console.log('File uploaded:', url),
 *   multiple: true
 * });
 *
 * // Upload single file
 * const result = await upload(file);
 * if (result) {
 *   console.log('URL:', result.url);
 * }
 *
 * // Upload multiple files
 * const results = await uploadMultiple([file1, file2, file3]);
 */
export function useFileUpload(
  options: UseFileUploadOptions
): UseFileUploadResult {
  const supabase = createBrowserClient();
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<Error | null>(null);

  const showToast = options.showToast !== false; // Default to true
  const maxSize = options.maxSize || 100 * 1024 * 1024; // Default 100MB

  const validateFile = (file: File): boolean => {
    // Check file size
    if (file.size > maxSize) {
      const error = new Error(
        `حجم الملف كبير جداً. الحد الأقصى هو ${(maxSize / 1024 / 1024).toFixed(0)} ميغابايت`
      );
      setError(error);
      if (showToast) {
        toast({
          title: 'خطأ',
          description: error.message,
          variant: 'destructive',
        });
      }
      if (options.onError) {
        options.onError(error);
      }
      return false;
    }

    // Check file type
    if (options.allowedTypes && !options.allowedTypes.includes(file.type)) {
      // Get file extension as fallback
      const fileExt = file.name.split('.').pop()?.toLowerCase();
      const allowedExts = [
        'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx',
        'png', 'jpg', 'jpeg', 'webp', 'gif'
      ];

      // Check if file extension is allowed even if MIME type is not recognized
      if (!fileExt || !allowedExts.includes(fileExt)) {
        const error = new Error(
          `نوع الملف غير مدعوم (${file.type}). الملف: ${file.name}`
        );
        setError(error);
        console.error('❌ File validation failed:', {
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
          allowedTypes: options.allowedTypes
        });
        if (showToast) {
          toast({
            title: 'خطأ في نوع الملف',
            description: 'يُرجى رفع ملفات PDF أو Word أو Excel أو PowerPoint أو صور فقط',
            variant: 'destructive',
          });
        }
        if (options.onError) {
          options.onError(error);
        }
        return false;
      }

      // Log warning but allow if extension is valid
      console.warn('⚠️ File MIME type not in allowed list but extension is valid:', {
        fileName: file.name,
        fileType: file.type,
        fileExt,
        willProceed: true
      });
    }

    return true;
  };

  const upload = async (
    file: File
  ): Promise<{ url: string; path: string } | null> => {
    if (!validateFile(file)) {
      return null;
    }

    try {
      setIsUploading(true);
      setError(null);
      setProgress(0);

      // Generate unique file name
      const timestamp = Date.now();
      const randomStr = Math.random().toString(36).substring(2, 15);
      const fileExt = file.name.split('.').pop();
      const fileName = `${timestamp}_${randomStr}.${fileExt}`;
      const filePath = options.path
        ? `${options.path}/${fileName}`
        : fileName;

      // Simulate progress (Supabase doesn't provide upload progress natively)
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) return prev;
          return prev + 10;
        });
      }, 100);

      console.log('📤 Uploading file:', {
        bucket: options.bucket,
        filePath,
        fileName: file.name,
        fileType: file.type,
        fileSize: `${(file.size / 1024 / 1024).toFixed(2)} MB`
      });

      const { data, error: uploadError } = await supabase.storage
        .from(options.bucket)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      clearInterval(progressInterval);
      setProgress(100);

      if (uploadError) {
        console.error('❌ Supabase upload error:', {
          message: uploadError.message,
          statusCode: uploadError.statusCode,
          error: uploadError,
          file: {
            name: file.name,
            type: file.type,
            size: file.size
          }
        });
        throw uploadError;
      }

      console.log('✅ Upload successful:', {
        path: filePath,
        fileName: file.name
      });

      // Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from(options.bucket).getPublicUrl(filePath);

      if (showToast) {
        toast({
          title: 'نجح',
          description: 'تم رفع الملف بنجاح',
        });
      }

      if (options.onSuccess) {
        await options.onSuccess(publicUrl, filePath);
      }

      return { url: publicUrl, path: filePath };
    } catch (err) {
      const error = err as Error;
      setError(error);

      if (showToast) {
        toast({
          title: 'خطأ',
          description: error.message || 'فشل رفع الملف',
          variant: 'destructive',
        });
      }

      if (options.onError) {
        options.onError(error);
      }

      return null;
    } finally {
      setIsUploading(false);
      setTimeout(() => setProgress(0), 1000);
    }
  };

  const remove = async (filePath: string) => {
    try {
      setError(null);

      const { error: deleteError } = await supabase.storage
        .from(options.bucket)
        .remove([filePath]);

      if (deleteError) throw deleteError;

      if (showToast) {
        toast({
          title: 'نجح',
          description: 'تم حذف الملف بنجاح',
        });
      }
    } catch (err) {
      const error = err as Error;
      setError(error);

      if (showToast) {
        toast({
          title: 'خطأ',
          description: error.message || 'فشل حذف الملف',
          variant: 'destructive',
        });
      }

      throw error;
    }
  };

  const getPublicUrl = (filePath: string): string => {
    const {
      data: { publicUrl },
    } = supabase.storage.from(options.bucket).getPublicUrl(filePath);
    return publicUrl;
  };

  const uploadMultiple = async (
    files: File[]
  ): Promise<Array<{ url: string; path: string } | null>> => {
    const results: Array<{ url: string; path: string } | null> = [];

    for (const file of files) {
      const result = await upload(file);
      results.push(result);
    }

    return results;
  };

  return {
    upload,
    uploadMultiple,
    remove,
    getPublicUrl,
    isUploading,
    progress,
    error,
  };
}
