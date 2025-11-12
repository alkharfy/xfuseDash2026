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
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calendar,
  Plus,
  Download,
  Filter,
} from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

export default function AccountsPage() {
  const [activeTab, setActiveTab] = useState('overview');

  // Mock data - سيتم استبداله ببيانات حقيقية
  const transactions = [
    {
      id: '1',
      type: 'income',
      category: 'payment',
      client: 'شركة XYZ',
      amount: 15000,
      date: '2024-01-15',
      description: 'دفعة خدمة التسويق - يناير',
      status: 'completed',
    },
    {
      id: '2',
      type: 'expense',
      category: 'ads',
      client: null,
      amount: 5000,
      date: '2024-01-14',
      description: 'ميزانية إعلانات فيسبوك',
      status: 'completed',
    },
    {
      id: '3',
      type: 'income',
      category: 'payment',
      client: 'مؤسسة ABC',
      amount: 8000,
      date: '2024-01-12',
      description: 'دفعة خدمة المحتوى',
      status: 'pending',
    },
    {
      id: '4',
      type: 'expense',
      category: 'salary',
      client: null,
      amount: 12000,
      date: '2024-01-10',
      description: 'رواتب الموظفين',
      status: 'completed',
    },
  ];

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netProfit = totalIncome - totalExpense;

  const pendingAmount = transactions
    .filter((t) => t.status === 'pending')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="الحسابات والمالية"
        description="إدارة المعاملات المالية والتقارير"
      >
        <div className="flex gap-2">
          <Button variant="outline">
            <Filter className="ml-2 h-4 w-4" />
            تصفية
          </Button>
          <Button variant="outline">
            <Download className="ml-2 h-4 w-4" />
            تصدير
          </Button>
          <Button>
            <Plus className="ml-2 h-4 w-4" />
            إضافة معاملة
          </Button>
        </div>
      </PageHeader>

      {/* Financial Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الإيرادات</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ${totalIncome.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {transactions.filter((t) => t.type === 'income').length} معاملة
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">المصروفات</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              ${totalExpense.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {transactions.filter((t) => t.type === 'expense').length} معاملة
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">صافي الربح</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                netProfit >= 0 ? 'text-green-600' : 'text-red-600'
              }`}
            >
              ${netProfit.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {((netProfit / totalIncome) * 100).toFixed(1)}% هامش ربح
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">معلقة</CardTitle>
            <Calendar className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              ${pendingAmount.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {transactions.filter((t) => t.status === 'pending').length} معاملة
              معلقة
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Transactions Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">جميع المعاملات</TabsTrigger>
          <TabsTrigger value="income">الإيرادات</TabsTrigger>
          <TabsTrigger value="expenses">المصروفات</TabsTrigger>
          <TabsTrigger value="pending">المعلقة</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>جميع المعاملات</CardTitle>
              <CardDescription>
                {transactions.length} معاملة مالية
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {transactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold">
                          {transaction.description}
                        </h3>
                        <Badge
                          variant={
                            transaction.status === 'completed'
                              ? 'default'
                              : transaction.status === 'pending'
                              ? 'secondary'
                              : 'outline'
                          }
                        >
                          {transaction.status === 'completed'
                            ? 'مكتملة'
                            : transaction.status === 'pending'
                            ? 'معلقة'
                            : 'ملغاة'}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        {transaction.client && (
                          <>
                            <span>{transaction.client}</span>
                            <span>•</span>
                          </>
                        )}
                        <span>
                          {format(new Date(transaction.date), 'dd MMMM yyyy', {
                            locale: ar,
                          })}
                        </span>
                      </div>
                    </div>
                    <div className="text-left">
                      <div
                        className={`text-lg font-bold ${
                          transaction.type === 'income'
                            ? 'text-green-600'
                            : 'text-red-600'
                        }`}
                      >
                        {transaction.type === 'income' ? '+' : '-'}$
                        {transaction.amount.toLocaleString()}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {transaction.type === 'income' ? 'إيراد' : 'مصروف'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="income">
          <Card>
            <CardHeader>
              <CardTitle>الإيرادات</CardTitle>
              <CardDescription>
                {transactions.filter((t) => t.type === 'income').length} معاملة
                إيرادات
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {transactions
                  .filter((t) => t.type === 'income')
                  .map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between rounded-lg border p-4"
                    >
                      <div>
                        <h3 className="font-semibold">
                          {transaction.description}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {transaction.client} •{' '}
                          {format(new Date(transaction.date), 'dd MMM yyyy', {
                            locale: ar,
                          })}
                        </p>
                      </div>
                      <div className="text-lg font-bold text-green-600">
                        +${transaction.amount.toLocaleString()}
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expenses">
          <Card>
            <CardHeader>
              <CardTitle>المصروفات</CardTitle>
              <CardDescription>
                {transactions.filter((t) => t.type === 'expense').length} معاملة
                مصروفات
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {transactions
                  .filter((t) => t.type === 'expense')
                  .map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between rounded-lg border p-4"
                    >
                      <div>
                        <h3 className="font-semibold">
                          {transaction.description}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(transaction.date), 'dd MMM yyyy', {
                            locale: ar,
                          })}
                        </p>
                      </div>
                      <div className="text-lg font-bold text-red-600">
                        -${transaction.amount.toLocaleString()}
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pending">
          <Card>
            <CardHeader>
              <CardTitle>المعاملات المعلقة</CardTitle>
              <CardDescription>
                {transactions.filter((t) => t.status === 'pending').length}{' '}
                معاملة معلقة
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {transactions
                  .filter((t) => t.status === 'pending')
                  .map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between rounded-lg border border-orange-200 bg-orange-50 p-4"
                    >
                      <div>
                        <h3 className="font-semibold">
                          {transaction.description}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {transaction.client} •{' '}
                          {format(new Date(transaction.date), 'dd MMM yyyy', {
                            locale: ar,
                          })}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div
                          className={`text-lg font-bold ${
                            transaction.type === 'income'
                              ? 'text-green-600'
                              : 'text-red-600'
                          }`}
                        >
                          {transaction.type === 'income' ? '+' : '-'}$
                          {transaction.amount.toLocaleString()}
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm">تأكيد</Button>
                          <Button size="sm" variant="outline">
                            إلغاء
                          </Button>
                        </div>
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
