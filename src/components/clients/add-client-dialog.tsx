'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus, Loader2, Sparkles } from 'lucide-react';
import { createBrowserClient } from '@/lib/supabase/client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const clientSchema = z.object({
  name: z.string().min(2, 'الاسم يجب أن يكون حرفين على الأقل'),
  phone: z.string().min(11, 'رقم الهاتف يجب أن يكون 11 رقم'),
  business_name: z.string().optional(),
  business_field: z.string().optional(),
});

export function AddClientDialog() {
  const { toast } = useToast();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [aiText, setAiText] = useState('');
  const [isProcessingAI, setIsProcessingAI] = useState(false);

  const form = useForm<z.infer<typeof clientSchema>>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      name: '',
      phone: '',
      business_name: '',
      business_field: '',
    },
  });

  const onSubmit = async (values: z.infer<typeof clientSchema>) => {
    setIsLoading(true);
    const supabase = createBrowserClient();

    // Get current user
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    if (!authUser) {
      toast({
        title: 'خطأ',
        description: 'يجب تسجيل الدخول أولاً',
        variant: 'destructive',
      });
      setIsLoading(false);
      return;
    }

    // Get user details
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('uid', authUser.id)
      .single();

    if (!user) {
      toast({
        title: 'خطأ',
        description: 'لم يتم العثور على بيانات المستخدم',
        variant: 'destructive',
      });
      setIsLoading(false);
      return;
    }

    // Insert client
    const { data: client, error } = await supabase
      .from('clients')
      .insert({
        name: values.name,
        phone: values.phone,
        business_name: values.business_name || null,
        business_field: values.business_field || null,
        registered_by: user.id,
        registered_at: new Date().toISOString(),
        status: 'pending',
        service_requests: {
          marketResearch: false,
          content: false,
          creative: false,
        },
      })
      .select()
      .single();

    setIsLoading(false);

    if (error) {
      toast({
        title: 'خطأ',
        description: 'فشل إضافة العميل',
        variant: 'destructive',
      });
      return;
    }

    toast({
      title: 'نجح',
      description: 'تم إضافة العميل بنجاح',
    });

    setOpen(false);
    form.reset();
    router.refresh();

    // Navigate to client details
    if (client) {
      router.push(`/clients/${client.id}`);
    }
  };

  const handleAIExtract = async () => {
    if (!aiText.trim()) {
      toast({
        title: 'خطأ',
        description: 'الرجاء إدخال نص لتحليله',
        variant: 'destructive',
      });
      return;
    }

    setIsProcessingAI(true);

    try {
      // TODO: Call AI API to extract client data
      // For now, we'll do a simple manual parsing
      const lines = aiText.split('\n');
      let name = '';
      let phone = '';
      let businessName = '';
      let businessField = '';

      lines.forEach((line) => {
        const lower = line.toLowerCase();
        if (lower.includes('اسم') || lower.includes('name')) {
          name = line.split(':')[1]?.trim() || line.trim();
        } else if (lower.includes('تليفون') || lower.includes('هاتف') || lower.includes('phone')) {
          const match = line.match(/\d{11}/);
          if (match) phone = match[0];
        } else if (lower.includes('نشاط') || lower.includes('business')) {
          businessName = line.split(':')[1]?.trim() || '';
        } else if (lower.includes('مجال') || lower.includes('field')) {
          businessField = line.split(':')[1]?.trim() || '';
        }
      });

      // Extract phone numbers from text
      if (!phone) {
        const phoneMatch = aiText.match(/\d{11}/);
        if (phoneMatch) phone = phoneMatch[0];
      }

      // Set form values
      if (name) form.setValue('name', name);
      if (phone) form.setValue('phone', phone);
      if (businessName) form.setValue('business_name', businessName);
      if (businessField) form.setValue('business_field', businessField);

      toast({
        title: 'نجح',
        description: 'تم استخراج البيانات بنجاح',
      });

      setAiText('');
    } catch (error) {
      toast({
        title: 'خطأ',
        description: 'فشل استخراج البيانات',
        variant: 'destructive',
      });
    } finally {
      setIsProcessingAI(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="ml-2 h-4 w-4" />
          إضافة عميل
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>إضافة عميل جديد</DialogTitle>
          <DialogDescription>أضف عميل جديد يدوياً أو باستخدام الذكاء الاصطناعي</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="manual" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="manual">يدوي</TabsTrigger>
            <TabsTrigger value="ai">
              <Sparkles className="ml-2 h-4 w-4" />
              AI
            </TabsTrigger>
          </TabsList>

          {/* Manual Entry */}
          <TabsContent value="manual">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الاسم *</FormLabel>
                      <FormControl>
                        <Input placeholder="أحمد محمد" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>رقم الهاتف *</FormLabel>
                      <FormControl>
                        <Input placeholder="01012345678" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="business_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>اسم النشاط (اختياري)</FormLabel>
                      <FormControl>
                        <Input placeholder="شركة أحمد للتجارة" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="business_field"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>مجال النشاط (اختياري)</FormLabel>
                      <FormControl>
                        <Input placeholder="التجارة الإلكترونية" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                    إلغاء
                  </Button>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                    إضافة عميل
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </TabsContent>

          {/* AI Entry */}
          <TabsContent value="ai" className="space-y-4">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">الصق النص هنا</label>
                <Textarea
                  placeholder="الصق معلومات العميل هنا... مثال:
الاسم: أحمد محمد
الهاتف: 01012345678
النشاط: متجر إلكتروني
المجال: التجارة الإلكترونية"
                  value={aiText}
                  onChange={(e) => setAiText(e.target.value)}
                  rows={8}
                  className="mt-2"
                />
              </div>

              <Button
                type="button"
                onClick={handleAIExtract}
                disabled={isProcessingAI}
                className="w-full"
              >
                {isProcessingAI ? (
                  <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="ml-2 h-4 w-4" />
                )}
                استخراج البيانات بالـ AI
              </Button>

              <div className="border-t pt-4">
                <p className="text-sm text-muted-foreground mb-4">
                  البيانات المستخرجة (تحقق منها وعدّلها إذا لزم الأمر):
                </p>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>الاسم *</FormLabel>
                          <FormControl>
                            <Input placeholder="أحمد محمد" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>رقم الهاتف *</FormLabel>
                          <FormControl>
                            <Input placeholder="01012345678" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="business_name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>اسم النشاط</FormLabel>
                          <FormControl>
                            <Input placeholder="شركة أحمد للتجارة" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="business_field"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>مجال النشاط</FormLabel>
                          <FormControl>
                            <Input placeholder="التجارة الإلكترونية" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                        إلغاء
                      </Button>
                      <Button type="submit" disabled={isLoading}>
                        {isLoading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                        إضافة عميل
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
