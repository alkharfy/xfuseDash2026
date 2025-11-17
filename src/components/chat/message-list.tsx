'use client';

/**
 * MESSAGE LIST COMPONENT
 * 
 * Displays chat messages in a scrollable container.
 * 
 * Features:
 * - Auto-scrolls to latest message on new message
 * - Groups consecutive messages from same sender
 * - Shows sender avatar for first message in group
 * - Renders different message types:
 *   * Text messages: Simple text display
 *   * Image messages: Inline image with optional caption
 *   * File messages: Download link with file icon
 * - Shows timestamps for each message
 * - Different styling for current user vs others
 * 
 * Layout:
 * - Current user messages: Right-aligned, primary color
 * - Other users messages: Left-aligned, accent color
 */

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { FileIcon, ImageIcon } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface Message {
  id: string;
  content: string;
  type: 'text' | 'file' | 'image';
  file_url?: string;
  file_name?: string;
  created_at: string;
  sender_id: string;
  users: {
    id: string;
    name: string;
    photo_url?: string;
  };
}

interface MessageListProps {
  messages: Message[];
  currentUserId: string;
}

export function MessageList({ messages, currentUserId }: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const getInitials = (name: string) => {
    const names = name.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const renderMessageContent = (message: Message) => {
    if (message.type === 'image' && message.file_url) {
      return (
        <div className="space-y-2">
          <img
            src={message.file_url}
            alt={message.file_name || 'صورة'}
            className="rounded-lg max-w-sm max-h-64 object-cover"
          />
          {message.content && (
            <p className="text-sm whitespace-pre-wrap break-words">
              {message.content}
            </p>
          )}
        </div>
      );
    }

    if (message.type === 'file' && message.file_url) {
      return (
        <div className="space-y-2">
          <a
            href={message.file_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 p-3 rounded-lg bg-accent hover:bg-accent/80 transition-colors"
          >
            <FileIcon className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium">
              {message.file_name || 'ملف'}
            </span>
          </a>
          {message.content && (
            <p className="text-sm whitespace-pre-wrap break-words">
              {message.content}
            </p>
          )}
        </div>
      );
    }

    return (
      <p className="text-sm whitespace-pre-wrap break-words">
        {message.content}
      </p>
    );
  };

  if (messages.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <ImageIcon className="h-12 w-12 text-muted-foreground/20 mx-auto mb-4" />
          <p className="text-muted-foreground">لا توجد رسائل بعد</p>
          <p className="text-sm text-muted-foreground">ابدأ المحادثة بإرسال رسالة</p>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="flex-1 p-4" ref={scrollRef}>
      <div className="space-y-4">
        {messages.map((message, index) => {
          const isCurrentUser = message.sender_id === currentUserId;
          const showAvatar =
            index === 0 ||
            messages[index - 1].sender_id !== message.sender_id;
          const showName = !isCurrentUser && showAvatar;

          return (
            <div
              key={message.id}
              className={cn(
                'flex gap-3',
                isCurrentUser ? 'flex-row-reverse' : 'flex-row'
              )}
            >
              {/* Avatar */}
              <div className="flex-shrink-0">
                {showAvatar ? (
                  <Avatar className="h-8 w-8">
                    <AvatarImage
                      src={message.users.photo_url}
                      alt={message.users.name}
                    />
                    <AvatarFallback>
                      {getInitials(message.users.name)}
                    </AvatarFallback>
                  </Avatar>
                ) : (
                  <div className="h-8 w-8" />
                )}
              </div>

              {/* Message */}
              <div
                className={cn(
                  'flex flex-col gap-1 max-w-[70%]',
                  isCurrentUser ? 'items-end' : 'items-start'
                )}
              >
                {showName && (
                  <span className="text-xs font-medium text-muted-foreground px-3">
                    {message.users.name}
                  </span>
                )}

                <div
                  className={cn(
                    'rounded-2xl px-4 py-2',
                    isCurrentUser
                      ? 'bg-primary text-primary-foreground rounded-tr-sm'
                      : 'bg-accent rounded-tl-sm'
                  )}
                >
                  {renderMessageContent(message)}
                </div>

                <span className="text-xs text-muted-foreground px-3">
                  {format(new Date(message.created_at), 'HH:mm', { locale: ar })}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}
