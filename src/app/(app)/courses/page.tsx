'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  BookOpen,
  Users,
  Clock,
  Play,
  CheckCircle2,
  Plus,
  GraduationCap,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function CoursesPage() {
  const [activeTab, setActiveTab] = useState('all');

  // Mock data - سيتم استبداله ببيانات حقيقية
  const courses = [
    {
      id: '1',
      title: 'أساسيات التسويق الرقمي',
      description: 'دورة شاملة لتعلم أساسيات التسويق الرقمي ووسائل التواصل الاجتماعي',
      instructor: 'أحمد محمد',
      duration: '12 ساعة',
      lessons: 24,
      enrolled: 15,
      completed: 8,
      progress: 45,
      category: 'تسويق',
      level: 'مبتدئ',
      thumbnail: null,
    },
    {
      id: '2',
      title: 'تصميم الجرافيك باستخدام Photoshop',
      description: 'تعلم تصميم الجرافيك الاحترافي من البداية إلى الاحتراف',
      instructor: 'فاطمة علي',
      duration: '18 ساعة',
      lessons: 36,
      enrolled: 12,
      completed: 5,
      progress: 30,
      category: 'تصميم',
      level: 'متوسط',
      thumbnail: null,
    },
    {
      id: '3',
      title: 'إدارة الحملات الإعلانية',
      description: 'احترف إدارة الحملات الإعلانية على Facebook و Instagram',
      instructor: 'محمد سعيد',
      duration: '10 ساعات',
      lessons: 20,
      enrolled: 18,
      completed: 12,
      progress: 75,
      category: 'إعلانات',
      level: 'متقدم',
      thumbnail: null,
    },
  ];

  const enrolledStudents = [
    {
      id: '1',
      name: 'عبدالله أحمد',
      avatar: null,
      course: 'أساسيات التسويق الرقمي',
      progress: 65,
      lastActivity: '2024-01-15',
    },
    {
      id: '2',
      name: 'نورة محمد',
      avatar: null,
      course: 'تصميم الجرافيك',
      progress: 40,
      lastActivity: '2024-01-14',
    },
  ];

  const totalCourses = courses.length;
  const totalEnrolled = courses.reduce((sum, c) => sum + c.enrolled, 0);
  const totalCompleted = courses.reduce((sum, c) => sum + c.completed, 0);
  const avgProgress =
    courses.reduce((sum, c) => sum + c.progress, 0) / courses.length;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="إدارة الدورات التدريبية"
        description="إدارة ومتابعة الدورات التدريبية للموظفين"
      >
        <Button>
          <Plus className="ml-2 h-4 w-4" />
          إضافة دورة جديدة
        </Button>
      </PageHeader>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الدورات</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCourses}</div>
            <p className="text-xs text-muted-foreground">دورة متاحة</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">المسجلون</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalEnrolled}</div>
            <p className="text-xs text-muted-foreground">طالب مسجل</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">المكتملة</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCompleted}</div>
            <p className="text-xs text-muted-foreground">دورة مكتملة</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">متوسط التقدم</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgProgress.toFixed(0)}%</div>
            <p className="text-xs text-muted-foreground">نسبة الإكمال</p>
          </CardContent>
        </Card>
      </div>

      {/* Courses Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">جميع الدورات</TabsTrigger>
          <TabsTrigger value="active">قيد التنفيذ</TabsTrigger>
          <TabsTrigger value="completed">مكتملة</TabsTrigger>
          <TabsTrigger value="students">الطلاب</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <Card key={course.id} className="overflow-hidden">
                <div className="h-40 bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
                  <BookOpen className="h-16 w-16 text-primary/30" />
                </div>
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg">{course.title}</CardTitle>
                    <Badge variant="outline">{course.level}</Badge>
                  </div>
                  <CardDescription className="line-clamp-2">
                    {course.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {course.duration}
                    </div>
                    <div className="flex items-center gap-1">
                      <Play className="h-4 w-4" />
                      {course.lessons} درس
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {course.enrolled}
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="text-muted-foreground">التقدم</span>
                      <span className="font-medium">{course.progress}%</span>
                    </div>
                    <Progress value={course.progress} />
                  </div>

                  <div className="flex gap-2">
                    <Button className="flex-1" size="sm">
                      عرض الدورة
                    </Button>
                    <Button variant="outline" size="sm">
                      <Play className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="active">
          <Card>
            <CardHeader>
              <CardTitle>الدورات قيد التنفيذ</CardTitle>
              <CardDescription>
                {courses.filter((c) => c.progress > 0 && c.progress < 100).length}{' '}
                دورة
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {courses
                  .filter((c) => c.progress > 0 && c.progress < 100)
                  .map((course) => (
                    <div
                      key={course.id}
                      className="flex items-center justify-between rounded-lg border p-4"
                    >
                      <div className="flex-1 space-y-2">
                        <h3 className="font-semibold">{course.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {course.enrolled} طالب • {course.lessons} درس
                        </p>
                        <div>
                          <div className="mb-1 flex justify-between text-sm">
                            <span className="text-muted-foreground">التقدم</span>
                            <span>{course.progress}%</span>
                          </div>
                          <Progress value={course.progress} />
                        </div>
                      </div>
                      <Button size="sm" className="mr-4">
                        <Play className="ml-1 h-4 w-4" />
                        متابعة
                      </Button>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="completed">
          <Card>
            <CardHeader>
              <CardTitle>الدورات المكتملة</CardTitle>
              <CardDescription>
                {courses.filter((c) => c.progress === 100).length} دورة مكتملة
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="py-10 text-center text-muted-foreground">
                لا توجد دورات مكتملة حالياً
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="students">
          <Card>
            <CardHeader>
              <CardTitle>الطلاب المسجلون</CardTitle>
              <CardDescription>
                {enrolledStudents.length} طالب مسجل
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {enrolledStudents.map((student) => (
                  <div
                    key={student.id}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="flex items-center gap-4">
                      <Avatar>
                        <AvatarImage src={student.avatar || undefined} />
                        <AvatarFallback>
                          {student.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold">{student.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {student.course}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-32">
                        <div className="mb-1 flex justify-between text-xs">
                          <span className="text-muted-foreground">التقدم</span>
                          <span>{student.progress}%</span>
                        </div>
                        <Progress value={student.progress} />
                      </div>
                      <Button size="sm" variant="outline">
                        عرض التفاصيل
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
