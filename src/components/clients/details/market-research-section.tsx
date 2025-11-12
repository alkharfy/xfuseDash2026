'use client';

import { useState } from 'react';
import { Client, User } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { FileText, Upload, Download, Trash2, Eye } from 'lucide-react';
import { useFileUpload } from '@/hooks/supabase/use-file-upload';
import { useSupabaseMutation } from '@/hooks/supabase/use-supabase-mutation';
import { formatDistanceToNow } from 'date-fns';
import { ar } from 'date-fns/locale';

interface MarketResearchFile {
  id: string;
  file_name: string;
  file_url: string;
  file_size?: number;
  uploaded_by?: string;
  uploaded_at: string;
  notes?: string;
}

interface MarketResearchSectionProps {
  client: Client;
  currentUser: User;
  onUpdate?: () => void;
}

export function MarketResearchSection({ client, currentUser, onUpdate }: MarketResearchSectionProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState('');

  const canEdit =
    currentUser.role === 'admin' ||
    currentUser.role === 'moderator' ||
    currentUser.role === 'market_researcher';

  const { uploadMultiple, isUploading, progress } = useFileUpload({
    bucket: 'client-documents',
    path: `market-research/${client.id}`,
    maxSize: 100 * 1024 * 1024, // 100MB
    allowedTypes: [
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/webp',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ],
    multiple: true,
  });

  const { update, isLoading } = useSupabaseMutation({
    table: 'clients',
    successMessage: 'تم رفع الملفات بنجاح',
    onSuccess: () => {
      setIsDialogOpen(false);
      setSelectedFiles([]);
      setNotes('');
      onUpdate?.();
    },
  });

  const files: MarketResearchFile[] = client.market_research_files || [];

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (fileList) {
      setSelectedFiles(Array.from(fileList));
    }
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    try {
      // Debug: Log currentUser
      console.log('🔍 currentUser:', currentUser);
      console.log('🔍 currentUser.id:', currentUser?.id);
      console.log('🔍 currentUser.uid:', currentUser?.uid);
      console.log('🔍 typeof currentUser:', typeof currentUser);
      console.log('🔍 typeof currentUser.id:', typeof currentUser?.id);

      // Upload all files to Supabase Storage
      const results = await uploadMultiple(selectedFiles);

      const newFiles: MarketResearchFile[] = [];

      // Process successful uploads
      results.forEach((result, index) => {
        if (result) {
          // Get user ID safely
          const userId = typeof currentUser === 'object' && currentUser !== null
            ? (currentUser.uid || currentUser.id || '')
            : String(currentUser || '');

          console.log('🔍 Using userId:', userId, 'Type:', typeof userId);

          const newFile: MarketResearchFile = {
            id: crypto.randomUUID(),
            file_name: selectedFiles[index].name,
            file_url: result.url,
            file_size: selectedFiles[index].size,
            uploaded_by: userId || undefined,
            uploaded_at: new Date().toISOString(),
            notes,
          };
          newFiles.push(newFile);
        }
      });

      if (newFiles.length > 0) {
        const updatedFiles = [...files, ...newFiles];

        // Update client record
        await update(
          { market_research_files: updatedFiles },
          { id: client.id }
        );
      }
    } catch (error) {
      console.error('Error uploading files:', error);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    const updatedFiles = files.filter((f) => f.id !== fileId);
    await update(
      { market_research_files: updatedFiles },
      { id: client.id }
    );
    onUpdate?.();
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>أبحاث السوق</CardTitle>
            <CardDescription>ملفات البحث والتحليل التسويقي</CardDescription>
          </div>
          {canEdit && (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Upload className="ml-2 h-4 w-4" />
                  رفع ملف
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>رفع ملف بحث سوق</DialogTitle>
                  <DialogDescription>
                    اختر ملف PDF أو Word أو Excel للرفع. يمكنك رفع أكثر من ملف (حد أقصى 100 ميجا لكل ملف)
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="file">الملف</Label>
                    <Input
                      id="file"
                      type="file"
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.webp"
                      onChange={handleFileSelect}
                      multiple
                    />
                    {selectedFiles.length > 0 && (
                      <div className="space-y-1">
                        {selectedFiles.map((file, index) => (
                          <p key={index} className="text-sm text-muted-foreground">
                            {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                          </p>
                        ))}
                        <p className="text-xs text-primary font-medium">
                          إجمالي: {selectedFiles.length} ملف
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">ملاحظات (اختياري)</Label>
                    <Textarea
                      id="notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="أضف ملاحظات حول هذا الملف..."
                      rows={3}
                    />
                  </div>

                  {isUploading && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>جاري الرفع...</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <Button
                    onClick={handleUpload}
                    disabled={selectedFiles.length === 0 || isUploading || isLoading}
                    className="w-full"
                  >
                    {isUploading
                      ? `جاري رفع ${selectedFiles.length} ملف...`
                      : `رفع ${selectedFiles.length > 0 ? selectedFiles.length : ''} ${selectedFiles.length === 1 ? 'ملف' : 'ملفات'}`}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {files.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
            <FileText className="h-12 w-12 mx-auto mb-3 opacity-20" />
            <p className="text-sm font-medium">لا توجد ملفات بعد</p>
            <p className="text-xs mt-1">قم برفع ملفات أبحاث السوق هنا</p>
          </div>
        ) : (
          <div className="space-y-3">
            {files.map((file) => (
              <div
                key={file.id}
                className="flex items-start justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-start gap-3 flex-1">
                  <FileText className="h-5 w-5 mt-0.5 text-primary" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{file.file_name}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      {file.file_size && (
                        <span>{(file.file_size / 1024).toFixed(1)} KB</span>
                      )}
                      <span>
                        {formatDistanceToNow(new Date(file.uploaded_at), {
                          locale: ar,
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                    {file.notes && (
                      <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                        {file.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => window.open(file.file_url, '_blank')}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    asChild
                  >
                    <a href={file.file_url} download>
                      <Download className="h-4 w-4" />
                    </a>
                  </Button>
                  {canEdit && (
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleDeleteFile(file.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {client.market_research_summary && (
          <div className="mt-6 p-4 bg-primary/5 border border-primary/10 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              <h4 className="font-semibold text-sm">ملخص ذكي</h4>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {client.market_research_summary}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
