'use client';

/**
 * CONVERSATION LIST COMPONENT
 * 
 * Displays a list of user's conversations in the sidebar.
 * 
 * Features:
 * - Shows conversation title or participant names
 * - Displays last message preview
 * - Shows relative timestamps (e.g., "منذ دقيقتين")
 * - Highlights selected conversation
 * - Shows avatar for direct messages
 * - Empty state when no conversations exist
 * 
 * Data Structure:
 * - Direct messages: Uses other participant's name and avatar
 * - Group chats: Uses group title and generic icon
 */

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { ar } from 'date-fns/locale';
import { MessageSquare } from 'lucide-react';

interface Message {
  id: string;
  content: string;
  created_at: string;
  sender_id: string;
}

interface Participant {
  user_id: string;
  users: {
    id: string;
    name: string;
    photo_url?: string;
  };
}

interface Conversation {
  id: string;
  title?: string;
  type: 'direct' | 'group';
  updated_at: string;
  messages: Message[];
  conversation_participants: Participant[];
  unread_count?: number;
}

interface ConversationListProps {
  conversations: Conversation[];
  currentUserId: string;
  selectedConversationId?: string;
  onSelectConversation: (conversationId: string) => void;
}

export function ConversationList({
  conversations,
  currentUserId,
  selectedConversationId,
  onSelectConversation,
}: ConversationListProps) {
  const getConversationTitle = (conversation: Conversation) => {
    if (conversation.title) {
      return conversation.title;
    }

    if (conversation.type === 'direct') {
      const otherParticipant = conversation.conversation_participants.find(
        (p) => p.user_id !== currentUserId
      );
      return otherParticipant?.users.name || 'محادثة مباشرة';
    }

    return 'محادثة جماعية';
  };

  const getConversationAvatar = (conversation: Conversation) => {
    if (conversation.type === 'direct') {
      const otherParticipant = conversation.conversation_participants.find(
        (p) => p.user_id !== currentUserId
      );
      return otherParticipant?.users.photo_url;
    }
    return undefined;
  };

  const getInitials = (name: string) => {
    const names = name.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getLastMessage = (conversation: Conversation) => {
    // Messages are ordered by created_at DESC in the main query
    // so the first message is the latest one
    if (conversation.messages && conversation.messages.length > 0) {
      // Sort to get the most recent message
      const sortedMessages = [...conversation.messages].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      return sortedMessages[0];
    }
    return null;
  };

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-6">
        <MessageSquare className="h-12 w-12 text-muted-foreground/20 mb-4" />
        <h3 className="text-lg font-semibold mb-2">لا توجد محادثات</h3>
        <p className="text-sm text-muted-foreground">
          ابدأ محادثة جديدة للتواصل مع الفريق
        </p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="space-y-1 p-2">
        {conversations.map((conversation) => {
          const title = getConversationTitle(conversation);
          const avatarUrl = getConversationAvatar(conversation);
          const lastMessage = getLastMessage(conversation);
          const isSelected = conversation.id === selectedConversationId;

          return (
            <button
              key={conversation.id}
              onClick={() => onSelectConversation(conversation.id)}
              className={cn(
                'w-full flex items-start gap-3 p-3 rounded-lg hover:bg-accent transition-colors text-right',
                isSelected && 'bg-accent'
              )}
            >
              <Avatar className="h-10 w-10 flex-shrink-0">
                <AvatarImage src={avatarUrl} alt={title} />
                <AvatarFallback>{getInitials(title)}</AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-sm font-semibold truncate">{title}</h4>
                  {lastMessage && (
                    <span className="text-xs text-muted-foreground flex-shrink-0 mr-2">
                      {formatDistanceToNow(new Date(lastMessage.created_at), {
                        locale: ar,
                        addSuffix: true,
                      })}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2">
                  {lastMessage ? (
                    <p className="text-sm text-muted-foreground truncate">
                      {lastMessage.content}
                    </p>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">
                      لا توجد رسائل
                    </p>
                  )}

                  {conversation.unread_count && conversation.unread_count > 0 && (
                    <Badge
                      variant="default"
                      className="flex-shrink-0 h-5 min-w-5 flex items-center justify-center rounded-full"
                    >
                      {conversation.unread_count}
                    </Badge>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </ScrollArea>
  );
}
