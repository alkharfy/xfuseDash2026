'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import type { Client, User as CustomUser } from '@/lib/types';
import type { User } from '@supabase/supabase-js';
import { createBrowserClient } from '@/lib/supabase/client';
import { toast } from 'sonner';

// Form Schema
const ideaFormSchema = z.object({
  // 1. التخطيط والمعلومات الأساسية
  clientId: z.string().min(1, 'يجب اختيار العميل'),
  date: z.date({ required_error: 'يجب تحديد التاريخ' }),
  title: z.string().min(1, 'العنوان مطلوب'),
  platform: z.string().min(1, 'يجب اختيار المنصة'),
  contentType: z.string().min(1, 'يجب اختيار نوع المحتوى'),
  postGoal: z.string().min(1, 'يجب اختيار هدف البوست'),
  contentPillar: z.string().min(1, 'يجب اختيار ركيزة المحتوى'),
  language: z.string().min(1, 'يجب اختيار اللغة'),
  campaign: z.string().optional(),
  targetAudience: z.string().optional(),

  // 2. تفاصيل الكرييتيف والنسخ
  caption: z.string().optional(),
  cta: z.string().optional(),
  hashtags: z.string().optional(),
  designNotes: z.string().optional(),
  referenceUrl: z.string().url('رابط غير صحيح').optional().or(z.literal('')),
  hasLogo: z.boolean().default(false),
  hasBrandGuide: z.boolean().default(false),
  hasRawImages: z.boolean().default(false),
  hasProductLibrary: z.boolean().default(false),

  // 3. المواصفات الفنية
  aspectRatio: z.string().optional(),
  videoDuration: z.string().optional(),
  exportSettings: z.string().optional(),
  hasSubtitles: z.boolean().default(false),

  // 4. سير العمل والتسليمات
  writerId: z.string().optional(),
  designerId: z.string().optional(),
  approvalStatus: z.string().default('draft'),

  // 5. النشر والترويج
  publishMethod: z.string().optional(),
  schedulingTool: z.string().optional(),
  postUrl: z.string().url('رابط غير صحيح').optional().or(z.literal('')),
  hasBoost: z.boolean().default(false),
  utmParameters: z.string().optional(),

  // 6. قياس الأداء
  reach: z.string().optional(),
  impressions: z.string().optional(),
  likes: z.string().optional(),
  comments: z.string().optional(),
  shares: z.string().optional(),
  saves: z.string().optional(),
  ctr: z.string().optional(),
  cpc: z.string().optional(),
  cpl: z.string().optional(),
  roas: z.string().optional(),
  performanceNotes: z.string().optional(),
});

type IdeaFormValues = z.infer<typeof ideaFormSchema>;

interface CalendarEntry {
  id: string;
  date: string;
  title: string;
  platform: string;
  status: string;
  clientId: string;
  clientName: string;
  [key: string]: any;
}

interface AddIdeaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDate: Date | null;
  clients: Client[];
  users: CustomUser[];
  currentUser: User;
  editingEntry?: CalendarEntry | null;
  editingClient?: Client | null;
}

export function AddIdeaDialog({
  open,
  onOpenChange,
  selectedDate,
  clients,
  users,
  currentUser,
  editingEntry,
  editingClient
}: AddIdeaDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const supabase = createBrowserClient();
  const router = useRouter();
  const isEditing = !!editingEntry;

  const form = useForm<IdeaFormValues>({
    resolver: zodResolver(ideaFormSchema),
    defaultValues: {
      date: selectedDate || new Date(),
      approvalStatus: 'draft',
      hasLogo: false,
      hasBrandGuide: false,
      hasRawImages: false,
      hasProductLibrary: false,
      hasSubtitles: false,
      hasBoost: false,
    },
  });

  // Load editing data when dialog opens
  useEffect(() => {
    if (open && editingEntry && editingClient) {
      // تحميل جميع بيانات الفكرة للتعديل
      form.reset({
        clientId: editingClient.id,
        date: new Date(editingEntry.date),
        title: editingEntry.title || '',
        platform: editingEntry.platform || '',
        contentType: editingEntry.contentType || '',
        postGoal: editingEntry.postGoal || '',
        contentPillar: editingEntry.contentPillar || '',
        language: editingEntry.language || '',
        campaign: editingEntry.campaign || '',
        targetAudience: editingEntry.targetAudience || '',
        caption: editingEntry.caption || '',
        cta: editingEntry.cta || '',
        hashtags: editingEntry.hashtags || '',
        designNotes: editingEntry.designNotes || '',
        referenceUrl: editingEntry.referenceUrl || '',
        hasLogo: editingEntry.hasLogo || false,
        hasBrandGuide: editingEntry.hasBrandGuide || false,
        hasRawImages: editingEntry.hasRawImages || false,
        hasProductLibrary: editingEntry.hasProductLibrary || false,
        aspectRatio: editingEntry.aspectRatio || '',
        videoDuration: editingEntry.videoDuration || '',
        exportSettings: editingEntry.exportSettings || '',
        hasSubtitles: editingEntry.hasSubtitles || false,
        writerId: editingEntry.writerId || '',
        designerId: editingEntry.designerId || '',
        approvalStatus: editingEntry.approvalStatus || 'draft',
        publishMethod: editingEntry.publishMethod || '',
        schedulingTool: editingEntry.schedulingTool || '',
        postUrl: editingEntry.postUrl || '',
        hasBoost: editingEntry.hasBoost || false,
        utmParameters: editingEntry.utmParameters || '',
        reach: editingEntry.reach || '',
        impressions: editingEntry.impressions || '',
        likes: editingEntry.likes || '',
        comments: editingEntry.comments || '',
        shares: editingEntry.shares || '',
        saves: editingEntry.saves || '',
        ctr: editingEntry.ctr || '',
        cpc: editingEntry.cpc || '',
        cpl: editingEntry.cpl || '',
        roas: editingEntry.roas || '',
        performanceNotes: editingEntry.performanceNotes || '',
      });
    } else if (open && !editingEntry) {
      // إعادة تعيين النموذج لإضافة فكرة جديدة
      form.reset({
        date: selectedDate || new Date(),
        approvalStatus: 'draft',
        hasLogo: false,
        hasBrandGuide: false,
        hasRawImages: false,
        hasProductLibrary: false,
        hasSubtitles: false,
        hasBoost: false,
      });
    }
  }, [open, editingEntry, editingClient, selectedDate, form]);

  const onSubmit = async (values: IdeaFormValues) => {
    try {
      setIsSubmitting(true);

      // Get the selected client
      const client = clients.find(c => c.id === values.clientId);
      if (!client) {
        toast.error('العميل غير موجود');
        return;
      }

      // Prepare entry data
      // Fix timezone issue - use local date parts
      const localDate = new Date(values.date);
      const year = localDate.getFullYear();
      const month = String(localDate.getMonth() + 1).padStart(2, '0');
      const day = String(localDate.getDate()).padStart(2, '0');
      const dateString = `${year}-${month}-${day}`;

      const entryData = {
        id: isEditing ? editingEntry!.id : crypto.randomUUID(),
        date: dateString,
        title: values.title,
        platform: values.platform,
        contentType: values.contentType,
        postGoal: values.postGoal,
        contentPillar: values.contentPillar,
        language: values.language,
        campaign: values.campaign,
        targetAudience: values.targetAudience,
        caption: values.caption,
        cta: values.cta,
        hashtags: values.hashtags,
        designNotes: values.designNotes,
        referenceUrl: values.referenceUrl,
        hasLogo: values.hasLogo,
        hasBrandGuide: values.hasBrandGuide,
        hasRawImages: values.hasRawImages,
        hasProductLibrary: values.hasProductLibrary,
        aspectRatio: values.aspectRatio,
        videoDuration: values.videoDuration,
        exportSettings: values.exportSettings,
        hasSubtitles: values.hasSubtitles,
        writerId: values.writerId,
        designerId: values.designerId,
        approvalStatus: values.approvalStatus,
        publishMethod: values.publishMethod,
        schedulingTool: values.schedulingTool,
        postUrl: values.postUrl,
        hasBoost: values.hasBoost,
        utmParameters: values.utmParameters,
        reach: values.reach,
        impressions: values.impressions,
        likes: values.likes,
        comments: values.comments,
        shares: values.shares,
        saves: values.saves,
        ctr: values.ctr,
        cpc: values.cpc,
        cpl: values.cpl,
        roas: values.roas,
        performanceNotes: values.performanceNotes,
        createdAt: isEditing ? editingEntry!.createdAt : new Date().toISOString(),
        createdBy: isEditing ? editingEntry!.createdBy : currentUser.id,
        updatedAt: new Date().toISOString(),
        updatedBy: currentUser.id,
      };

      // Get existing calendar or initialize
      const currentCalendar = client.content_calendar || [];

      let updatedCalendar;
      if (isEditing) {
        // تحديث الفكرة الموجودة
        updatedCalendar = currentCalendar.map((entry: any) =>
          entry.id === editingEntry!.id ? entryData : entry
        );
      } else {
        // إضافة فكرة جديدة
        updatedCalendar = [...currentCalendar, entryData];
      }

      // Update client in database
      const { error } = await supabase
        .from('clients')
        .update({ content_calendar: updatedCalendar })
        .eq('id', values.clientId);

      if (error) throw error;

      toast.success(isEditing ? 'تم تحديث الفكرة بنجاح' : 'تم إضافة الفكرة بنجاح');

      // Refresh the page data
      router.refresh();

      // Close dialog and reset form
      onOpenChange(false);
      form.reset();

    } catch (error: any) {
      console.error('Error adding idea:', error);
      toast.error(error.message || 'حدث خطأ أثناء إضافة الفكرة');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter users by role
  const writers = users.filter(u => ['content', 'creative'].includes(u.role));
  const designers = users.filter(u => ['designer', 'creative'].includes(u.role));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'تعديل الفكرة' : 'إضافة فكرة جديدة'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'قم بتعديل تفاصيل الفكرة الإبداعية.'
              : 'أدخل تفاصيل الفكرة الإبداعية الجديدة لتقويم المحتوى.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Tabs defaultValue="planning" className="w-full">
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="planning">التخطيط</TabsTrigger>
                <TabsTrigger value="creative">الإبداع</TabsTrigger>
                <TabsTrigger value="technical">التقني</TabsTrigger>
                <TabsTrigger value="workflow">العمل</TabsTrigger>
                <TabsTrigger value="publishing">النشر</TabsTrigger>
                <TabsTrigger value="performance">الأداء</TabsTrigger>
              </TabsList>

              {/* Tab 1: التخطيط والمعلومات الأساسية */}
              <TabsContent value="planning" className="space-y-4">
                <h3 className="text-lg font-semibold">1. التخطيط والمعلومات الأساسية</h3>

                <FormField
                  control={form.control}
                  name="clientId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>العميل *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر العميل..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {clients.map(client => (
                            <SelectItem key={client.id} value={client.id}>
                              {client.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>التاريخ *</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              className={cn(
                                'w-full pl-3 text-right font-normal',
                                !field.value && 'text-muted-foreground'
                              )}
                            >
                              {field.value ? (
                                format(field.value, 'PPP', { locale: ar })
                              ) : (
                                <span>اختر التاريخ</span>
                              )}
                              <CalendarIcon className="mr-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => date < new Date('1900-01-01')}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>العنوان/الفكرة الأساسية *</FormLabel>
                      <FormControl>
                        <Input placeholder="مثال: عرض خاص على منتجات الصيف" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="platform"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>المنصّة *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="اختر المنصة..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="facebook">Facebook</SelectItem>
                            <SelectItem value="instagram">Instagram</SelectItem>
                            <SelectItem value="twitter">Twitter/X</SelectItem>
                            <SelectItem value="linkedin">LinkedIn</SelectItem>
                            <SelectItem value="tiktok">TikTok</SelectItem>
                            <SelectItem value="snapchat">Snapchat</SelectItem>
                            <SelectItem value="youtube">YouTube</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="contentType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>نوع المحتوى *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="اختر النوع..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="image">صورة</SelectItem>
                            <SelectItem value="carousel">كاروسيل</SelectItem>
                            <SelectItem value="video">فيديو</SelectItem>
                            <SelectItem value="reel">ريل</SelectItem>
                            <SelectItem value="story">ستوري</SelectItem>
                            <SelectItem value="article">مقال</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="postGoal"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>هدف البوست *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="اختر الهدف..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="awareness">وعي بالعلامة</SelectItem>
                            <SelectItem value="engagement">تفاعل</SelectItem>
                            <SelectItem value="traffic">زيارات</SelectItem>
                            <SelectItem value="leads">عملاء محتملون</SelectItem>
                            <SelectItem value="sales">مبيعات</SelectItem>
                            <SelectItem value="education">تثقيف</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="contentPillar"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ركيزة المحتوى *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="اختر الركيزة..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="product">منتج</SelectItem>
                            <SelectItem value="service">خدمة</SelectItem>
                            <SelectItem value="tips">نصائح</SelectItem>
                            <SelectItem value="story">قصة</SelectItem>
                            <SelectItem value="testimonial">شهادة عميل</SelectItem>
                            <SelectItem value="behind-scenes">خلف الكواليس</SelectItem>
                            <SelectItem value="promotion">عرض</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="language"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>اللغة *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="اختر اللغة..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="ar">العربية</SelectItem>
                            <SelectItem value="en">English</SelectItem>
                            <SelectItem value="ar-en">ثنائي اللغة</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="campaign"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>الحملة/الكامبين</FormLabel>
                        <FormControl>
                          <Input placeholder="اسم الحملة التابع لها البوست..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="targetAudience"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الجمهور المستهدف</FormLabel>
                      <FormControl>
                        <Input placeholder="مثال: سيدات 18-24، مهتمون بالجمال..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>

              {/* Tab 2: تفاصيل الكرييتيف والنسخ */}
              <TabsContent value="creative" className="space-y-4">
                <h3 className="text-lg font-semibold">2. تفاصيل الكرييتيف والنسخ</h3>

                <FormField
                  control={form.control}
                  name="caption"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>النص/الكابتشن</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="اكتب النص الكامل للمنشور..."
                          className="min-h-[100px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="cta"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>CTA</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر CTA..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="shop-now">تسوق الآن</SelectItem>
                          <SelectItem value="learn-more">اعرف المزيد</SelectItem>
                          <SelectItem value="sign-up">سجل الآن</SelectItem>
                          <SelectItem value="contact-us">تواصل معنا</SelectItem>
                          <SelectItem value="download">حمّل الآن</SelectItem>
                          <SelectItem value="watch-now">شاهد الآن</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="hashtags"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الهاشتاجات</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="#هاشتاج1 #هاشتاج2 #هاشتاج3"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="designNotes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ملاحظات التصميم</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="أي ملاحظات أو تعليمات للمصمم..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="referenceUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>المراجع/الريفرنس (URL)</FormLabel>
                      <FormControl>
                        <Input
                          type="url"
                          placeholder="https://example.com/reference"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-2">
                  <FormLabel>الأصول المتاحة</FormLabel>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="hasLogo"
                      render={({ field }) => (
                        <FormItem className="flex items-center space-x-2 space-x-reverse">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <FormLabel className="!mt-0 cursor-pointer">لوجو</FormLabel>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="hasBrandGuide"
                      render={({ field }) => (
                        <FormItem className="flex items-center space-x-2 space-x-reverse">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <FormLabel className="!mt-0 cursor-pointer">دليل هوية</FormLabel>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="hasRawImages"
                      render={({ field }) => (
                        <FormItem className="flex items-center space-x-2 space-x-reverse">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <FormLabel className="!mt-0 cursor-pointer">صور خام</FormLabel>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="hasProductLibrary"
                      render={({ field }) => (
                        <FormItem className="flex items-center space-x-2 space-x-reverse">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <FormLabel className="!mt-0 cursor-pointer">مكتبة منتجات</FormLabel>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </TabsContent>

              {/* Tab 3: المواصفات الفنية */}
              <TabsContent value="technical" className="space-y-4">
                <h3 className="text-lg font-semibold">3. المواصفات الفنية</h3>

                <FormField
                  control={form.control}
                  name="aspectRatio"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>المقاس/النسبة</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر المقاس..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1:1">1:1 (مربع)</SelectItem>
                          <SelectItem value="4:5">4:5 (عمودي)</SelectItem>
                          <SelectItem value="9:16">9:16 (ستوري/ريل)</SelectItem>
                          <SelectItem value="16:9">16:9 (أفقي)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="videoDuration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>مدة الفيديو (ثوانٍ)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="30" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="exportSettings"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>إعداد التصدير</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الإعداد..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="hd-1080p">HD 1080p</SelectItem>
                          <SelectItem value="hd-720p">HD 720p</SelectItem>
                          <SelectItem value="4k">4K</SelectItem>
                          <SelectItem value="optimized">محسّن للويب</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="hasSubtitles"
                  render={({ field }) => (
                    <FormItem className="flex items-center space-x-2 space-x-reverse">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <FormLabel className="!mt-0 cursor-pointer">الترجمة/Subtitles</FormLabel>
                    </FormItem>
                  )}
                />
              </TabsContent>

              {/* Tab 4: سير العمل والتسليمات */}
              <TabsContent value="workflow" className="space-y-4">
                <h3 className="text-lg font-semibold">4. سير العمل والتسليمات</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="writerId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>المسؤول عن الكتابة</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="اختر مستخدم..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {writers.map(user => (
                              <SelectItem key={user.id} value={user.id}>
                                {user.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="designerId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>المسؤول عن التصميم</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="اختر مستخدم..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {designers.map(user => (
                              <SelectItem key={user.id} value={user.id}>
                                {user.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="approvalStatus"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>حالة الموافقة</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="draft">مسودة (Draft)</SelectItem>
                          <SelectItem value="pending">قيد المراجعة</SelectItem>
                          <SelectItem value="approved">معتمد</SelectItem>
                          <SelectItem value="rejected">مرفوض</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>

              {/* Tab 5: النشر والترويج */}
              <TabsContent value="publishing" className="space-y-4">
                <h3 className="text-lg font-semibold">5. النشر والترويج</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="publishMethod"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>طريقة النشر</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="اختر الطريقة..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="manual">يدوي</SelectItem>
                            <SelectItem value="scheduled">مجدول</SelectItem>
                            <SelectItem value="automated">تلقائي</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="schedulingTool"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>أداة الجدولة</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="اختر الأداة..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="meta-business">Meta Business Suite</SelectItem>
                            <SelectItem value="hootsuite">Hootsuite</SelectItem>
                            <SelectItem value="buffer">Buffer</SelectItem>
                            <SelectItem value="later">Later</SelectItem>
                            <SelectItem value="sprout">Sprout Social</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="postUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>رابط المنشور بعد النشر</FormLabel>
                      <FormControl>
                        <Input
                          type="url"
                          placeholder="https://..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="hasBoost"
                  render={({ field }) => (
                    <FormItem className="flex items-center space-x-2 space-x-reverse">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <FormLabel className="!mt-0 cursor-pointer">Boost/Ads</FormLabel>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="utmParameters"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>UTM Parameters</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="utm_source=..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>

              {/* Tab 6: قياس الأداء */}
              <TabsContent value="performance" className="space-y-4">
                <h3 className="text-lg font-semibold">6. قياس الأداء</h3>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="reach"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Reach</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="0" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="impressions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Impressions</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="0" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="likes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Likes</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="0" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="comments"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Comments</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="0" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="shares"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Shares</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="0" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="saves"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Saves</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="0" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="ctr"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>CTR (%)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" placeholder="0.00" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="cpc"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>CPC</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" placeholder="0.00" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="cpl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>CPL</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" placeholder="0.00" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="roas"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ROAS</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" placeholder="0.00" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="performanceNotes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ملاحظات الأداء</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="أي ملاحظات حول أداء المنشور..."
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </TabsContent>
            </Tabs>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                إلغاء
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEditing ? 'تحديث الفكرة' : 'إضافة الفكرة'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
