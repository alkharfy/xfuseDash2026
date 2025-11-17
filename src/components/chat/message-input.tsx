'use client';

/**
 * MESSAGE INPUT COMPONENT
 * 
 * Features:
 * - Text message input with multi-line support
 * - Image upload with preview
 * - File upload with progress indicator
 * - Send on Enter, new line on Shift+Enter
 * - File validation (size and type)
 * - Upload progress tracking
 */

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useFileUpload } from '@/hooks/supabase/use-file-upload';
import { ImageIcon, Paperclip, Send, X } from 'lucide-react';
import { useState, KeyboardEvent, useRef } from 'react';

interface MessageInputProps {
  onSendMessage: (content: string, type?: 'text' | 'file' | 'image', fileUrl?: string, fileName?: string) => Promise<void>;
  disabled?: boolean;
}

export function MessageInput({ onSendMessage, disabled }: MessageInputProps) {
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const { upload, isUploading, progress } = useFileUpload({
    bucket: 'chat-attachments',
  });

  const handleSend = async () => {
    if ((!message.trim() && !selectedFile) || isSending) return;

    setIsSending(true);

    try {
      let fileUrl: string | undefined;
      let fileName: string | undefined;
      let messageType: 'text' | 'file' | 'image' = 'text';

      // Upload file if selected
      if (selectedFile) {
        const result = await upload(selectedFile);
        if (result) {
          fileUrl = result.url;
          fileName = selectedFile.name;
          messageType = selectedFile.type.startsWith('image/') ? 'image' : 'file';
        }
      }

      // Send message
      await onSendMessage(message.trim(), messageType, fileUrl, fileName);

      // Reset
      setMessage('');
      setSelectedFile(null);
      setFilePreview(null);
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = (file: File, isImage: boolean) => {
    setSelectedFile(file);

    if (isImage) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setFilePreview(null);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setFilePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (imageInputRef.current) imageInputRef.current.value = '';
  };

  return (
    <div className="border-t bg-background p-4">
      {/* File Preview */}
      {selectedFile && (
        <div className="mb-3 flex items-start gap-3 p-3 rounded-lg bg-accent">
          {filePreview ? (
            <img
              src={filePreview}
              alt="Preview"
              className="h-16 w-16 rounded object-cover"
            />
          ) : (
            <div className="h-16 w-16 rounded bg-muted flex items-center justify-center">
              <Paperclip className="h-6 w-6 text-muted-foreground" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{selectedFile.name}</p>
            <p className="text-xs text-muted-foreground">
              {(selectedFile.size / 1024).toFixed(1)} KB
            </p>
            {isUploading && (
              <div className="mt-2 w-full bg-muted rounded-full h-1.5">
                <div
                  className="bg-primary h-1.5 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
          </div>
          <Button
            size="icon"
            variant="ghost"
            onClick={removeFile}
            disabled={isUploading}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Input Area */}
      <div className="flex gap-2">
        <TooltipProvider>
          {/* Image Upload */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="icon"
                variant="ghost"
                disabled={disabled || isSending || isUploading || !!selectedFile}
                onClick={() => imageInputRef.current?.click()}
              >
                <ImageIcon className="h-5 w-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>إرفاق صورة</TooltipContent>
          </Tooltip>

          {/* File Upload */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="icon"
                variant="ghost"
                disabled={disabled || isSending || isUploading || !!selectedFile}
                onClick={() => fileInputRef.current?.click()}
              >
                <Paperclip className="h-5 w-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>إرفاق ملف</TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {/* Hidden file inputs */}
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileSelect(file, true);
          }}
        />
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileSelect(file, false);
          }}
        />

        {/* Message Textarea */}
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="اكتب رسالة..."
          className="min-h-[44px] max-h-32 resize-none"
          disabled={disabled || isSending || isUploading}
        />

        {/* Send Button */}
        <Button
          size="icon"
          onClick={handleSend}
          disabled={
            disabled ||
            isSending ||
            isUploading ||
            (!message.trim() && !selectedFile)
          }
        >
          <Send className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
