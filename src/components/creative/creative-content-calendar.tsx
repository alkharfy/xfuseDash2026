'use client';

import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ChevronLeft, ChevronRight, Plus, Settings2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Client, User as CustomUser } from '@/lib/types';
import type { User } from '@supabase/supabase-js';
import { AddIdeaDialog } from './add-idea-dialog';
import { ClientDetailsSheet } from './client-details-sheet';

interface CreativeContentCalendarProps {
  clients: Client[];
  users: CustomUser[];
  currentUser: User;
}

interface CalendarEntry {
  id: string;
  date: string;
  title: string;
  platform: string;
  status: string;
  clientId: string;
  clientName: string;
}

export function CreativeContentCalendar({
  clients,
  users,
  currentUser
}: CreativeContentCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedClient, setSelectedClient] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isAddIdeaDialogOpen, setIsAddIdeaDialogOpen] = useState(false);
  const [selectedClientForDetails, setSelectedClientForDetails] = useState<Client | null>(null);
  const [selectedEntryForEdit, setSelectedEntryForEdit] = useState<CalendarEntry | null>(null);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  // Extract calendar entries from all clients
  const allEntries = useMemo(() => {
    const entries: CalendarEntry[] = [];

    clients.forEach(client => {
      if (client.content_calendar && Array.isArray(client.content_calendar)) {
        client.content_calendar.forEach((entry: any) => {
          entries.push({
            id: entry.id || '',
            date: entry.date || '',
            title: entry.title || entry.idea || '',
            platform: entry.platform || '',
            status: entry.approvalStatus || 'draft',
            clientId: client.id,
            clientName: client.name,
          });
        });
      }
    });

    return entries;
  }, [clients]);

  // Filter entries by selected client
  const filteredEntries = useMemo(() => {
    if (selectedClient === 'all') return allEntries;
    return allEntries.filter(entry => entry.clientId === selectedClient);
  }, [allEntries, selectedClient]);

  // Get calendar days for current month
  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    // First day of the month
    const firstDay = new Date(year, month, 1);
    // Last day of the month
    const lastDay = new Date(year, month + 1, 0);

    // Get day of week for first day (0 = Sunday)
    const firstDayOfWeek = firstDay.getDay();
    // Adjust for Arabic calendar (Saturday = 0)
    const adjustedFirstDay = firstDayOfWeek === 6 ? 0 : firstDayOfWeek + 1;

    const days: Date[] = [];

    // Add previous month days
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = adjustedFirstDay - 1; i >= 0; i--) {
      days.push(new Date(year, month - 1, prevMonthLastDay - i));
    }

    // Add current month days
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }

    // Add next month days to complete the grid
    const remainingDays = 42 - days.length; // 6 rows × 7 days
    for (let i = 1; i <= remainingDays; i++) {
      days.push(new Date(year, month + 1, i));
    }

    return days;
  }, [currentDate]);

  // Get entries for a specific date
  const getEntriesForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return filteredEntries.filter(entry => entry.date === dateStr);
  };

  // Navigation handlers
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    setSelectedEntryForEdit(null);
    setEditingClient(null);
    setIsAddIdeaDialogOpen(true);
  };

  const handleEntryClick = (e: React.MouseEvent, entry: CalendarEntry) => {
    e.stopPropagation(); // منع فتح dialog اليوم

    // البحث عن العميل والفكرة
    const client = clients.find(c => c.id === entry.clientId);
    if (client) {
      setEditingClient(client);
      setSelectedEntryForEdit(entry);
      setSelectedDate(new Date(entry.date));
      setIsAddIdeaDialogOpen(true);
    }
  };

  // Month/Year name in Arabic
  const monthNames = [
    'يناير', 'فبراير', 'مارس', 'إبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];

  const dayNames = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isCurrentMonth = (date: Date) => {
    return date.getMonth() === currentDate.getMonth();
  };

  return (
    <div className="space-y-4">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-bold">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              onClick={goToPreviousMonth}
              className="h-8 w-8"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={goToToday}
              className="h-8"
            >
              اليوم
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={goToNextMonth}
              className="h-8 w-8"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Select value={selectedClient} onValueChange={setSelectedClient}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="كل العملاء" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل العملاء</SelectItem>
              {clients.map(client => (
                <SelectItem key={client.id} value={client.id}>
                  {client.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10"
          >
            <Settings2 className="h-4 w-4" />
          </Button>

          <Button
            onClick={() => {
              setSelectedDate(new Date());
              setIsAddIdeaDialogOpen(true);
            }}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            إضافة جديد
          </Button>
        </div>
      </div>

      {/* Calendar Grid */}
      <Card className="p-4">
        {/* Day Names Header */}
        <div className="grid grid-cols-7 gap-2 mb-2">
          {dayNames.map(day => (
            <div
              key={day}
              className="text-center text-sm font-semibold text-muted-foreground py-2"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-2">
          {calendarDays.map((date, index) => {
            const entries = getEntriesForDate(date);
            const isTodayDate = isToday(date);
            const isCurrentMonthDate = isCurrentMonth(date);

            return (
              <div
                key={index}
                onClick={() => handleDateClick(date)}
                className={cn(
                  'min-h-[100px] p-2 border rounded-lg cursor-pointer transition-colors hover:bg-accent/50',
                  !isCurrentMonthDate && 'bg-muted/30 text-muted-foreground',
                  isTodayDate && 'ring-2 ring-primary'
                )}
              >
                <div className={cn(
                  'text-sm font-medium mb-1',
                  isTodayDate && 'text-primary font-bold'
                )}>
                  {date.getDate()}
                </div>

                {/* Entries for this date */}
                <div className="space-y-1" onClick={(e) => e.stopPropagation()}>
                  {entries.slice(0, 3).map(entry => (
                    <div
                      key={entry.id}
                      onClick={(e) => handleEntryClick(e, entry)}
                      className={cn(
                        'text-xs p-1.5 rounded cursor-pointer hover:opacity-80 transition-opacity',
                        entry.status === 'approved' && 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300',
                        entry.status === 'pending' && 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300',
                        entry.status === 'draft' && 'bg-gray-100 dark:bg-gray-800/50 text-gray-800 dark:text-gray-300'
                      )}
                      title={`${entry.clientName} - ${entry.title} (انقر للتعديل)`}
                    >
                      <div className="font-semibold truncate">{entry.clientName}</div>
                      <div className="truncate opacity-90">{entry.title}</div>
                    </div>
                  ))}
                  {entries.length > 3 && (
                    <div className="text-xs text-muted-foreground px-1">
                      +{entries.length - 3} المزيد
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Legend */}
      <div className="flex items-center gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-green-100 dark:bg-green-900/30 border border-green-300" />
          <span>معتمد</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-300" />
          <span>قيد المراجعة</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-gray-100 dark:bg-gray-800/50 border border-gray-300" />
          <span>مسودة</span>
        </div>
      </div>

      {/* Add/Edit Idea Dialog */}
      <AddIdeaDialog
        open={isAddIdeaDialogOpen}
        onOpenChange={setIsAddIdeaDialogOpen}
        selectedDate={selectedDate}
        clients={clients}
        users={users}
        currentUser={currentUser}
        editingEntry={selectedEntryForEdit}
        editingClient={editingClient}
      />

      {/* Client Details Sheet */}
      {selectedClientForDetails && (
        <ClientDetailsSheet
          client={selectedClientForDetails}
          onClose={() => setSelectedClientForDetails(null)}
        />
      )}
    </div>
  );
}
