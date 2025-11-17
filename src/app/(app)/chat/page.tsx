'use client';

/**
 * CHAT SYSTEM - Main Page
 * 
 * Architecture Overview:
 * =====================
 * 
 * Data Models:
 * -----------
 * 1. conversations: Stores conversation metadata (title, type, timestamps)
 *    - type: 'direct' (1-to-1) or 'group' (multiple participants)
 *    - title: Required for groups, null for direct messages
 * 
 * 2. conversation_participants: Junction table linking users to conversations
 *    - Ensures users only see conversations they're part of
 *    - Each user added to conversation gets a participant record
 * 
 * 3. messages: Individual messages within conversations
 *    - type: 'text', 'file', or 'image'
 *    - soft delete support via deleted_at field
 * 
 * Real-time Updates:
 * -----------------
 * - Conversations list updates in real-time via Supabase subscriptions
 * - Messages update in real-time when new messages arrive
 * - Uses useSupabaseQuery hook with realtime: true
 * 
 * Security:
 * --------
 * - Row Level Security (RLS) enabled on all tables
 * - Security Definer functions prevent infinite recursion
 * - Users can only view/send messages in conversations they participate in
 * 
 * Features:
 * --------
 * - Create direct messages (1-to-1) or group chats
 * - Send text messages, images, and files
 * - Real-time message delivery
 * - Conversation search
 * - File upload to chat-attachments bucket
 */

import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ConversationList } from '@/components/chat/conversation-list';
import { MessageList } from '@/components/chat/message-list';
import { MessageInput } from '@/components/chat/message-input';
import { useSupabaseQuery } from '@/hooks/supabase/use-supabase-query';
import { useSupabaseMutation } from '@/hooks/supabase/use-supabase-mutation';
import { createBrowserClient } from '@/lib/supabase/client';
import { Plus, Search, Users, MessageSquare } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { User } from '@/lib/types';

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
}

export default function ChatPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedConversationId, setSelectedConversationId] = useState<string>();
  const [searchQuery, setSearchQuery] = useState('');
  const [newConversationType, setNewConversationType] = useState<'direct' | 'group'>('direct');
  const [newConversationTitle, setNewConversationTitle] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  // Get current user
  useEffect(() => {
    const getUser = async () => {
      const supabase = createBrowserClient();
      const { data: { user: authUser } } = await supabase.auth.getUser();

      if (authUser) {
        const { data: userData } = await supabase
          .from('users')
          .select('*')
          .eq('uid', authUser.id)
          .single();

        if (userData) {
          // Store both auth uid and user id for proper RLS
          setCurrentUser({
            ...userData,
            auth_uid: authUser.id, // Add auth.uid for RLS
          });
        }
      }
    };
    getUser();
  }, []);

  // Fetch user's conversation participations first
  // This gets all conversation IDs where the user is a participant
  const { data: userParticipations } = useSupabaseQuery<{ conversation_id: string }>({
    table: 'conversation_participants',
    select: 'conversation_id',
    filters: currentUser
      ? [{ column: 'user_id', operator: 'eq', value: currentUser.id }]
      : undefined,
    enabled: !!currentUser,
  });

  // Get conversation IDs from participations
  const conversationIds = userParticipations?.map((p) => p.conversation_id) || [];

  // Fetch conversations with messages and participants
  // Only fetch if user has participations to avoid empty IN clause error
  const shouldFetchConversations = !!currentUser && conversationIds.length > 0;
  const { data: conversations, refetch: refetchConversations } = useSupabaseQuery<Conversation>({
    table: 'conversations',
    select: `
      *,
      messages:messages!messages_conversation_id_fkey(
        id,
        content,
        type,
        file_url,
        file_name,
        created_at,
        sender_id,
        users:sender_id(id, name, photo_url)
      ),
      conversation_participants!conversation_participants_conversation_id_fkey(
        user_id,
        users:user_id(id, name, photo_url)
      )
    `,
    order: { column: 'updated_at', ascending: false },
    realtime: true,
    filters: [{ column: 'id', operator: 'in', value: conversationIds }],
    enabled: shouldFetchConversations,
  });

  // Fetch messages for selected conversation with real-time updates
  const { data: messages, refetch: refetchMessages } = useSupabaseQuery<Message>({
    table: 'messages',
    select: `
      *,
      users:sender_id!messages_sender_id_fkey(id, name, photo_url)
    `,
    filters: selectedConversationId
      ? [
          { column: 'conversation_id', operator: 'eq', value: selectedConversationId },
          { column: 'deleted_at', operator: 'eq', value: null }
        ]
      : undefined,
    order: { column: 'created_at', ascending: true },
    realtime: true,
    enabled: !!selectedConversationId,
  });

  // Fetch all users for creating conversations
  const { data: allUsers } = useSupabaseQuery<User>({
    table: 'users',
    select: 'id, name, photo_url, role',
    filters: currentUser
      ? [{ column: 'id', operator: 'neq', value: currentUser.id }]
      : undefined,
    enabled: !!currentUser,
  });

  const { insert: insertConversation } = useSupabaseMutation({
    table: 'conversations',
    successMessage: 'تم إنشاء المحادثة بنجاح',
    onSuccess: () => {
      refetchConversations();
      setIsDialogOpen(false);
      setNewConversationTitle('');
      setSelectedUsers([]);
    },
  });

  const { insert: insertParticipant } = useSupabaseMutation({
    table: 'conversation_participants',
  });

  const { insert: insertMessage } = useSupabaseMutation({
    table: 'messages',
    successMessage: '',
    onSuccess: () => {
      refetchMessages();
      refetchConversations();
    },
  });

  const handleCreateConversation = async () => {
    if (!currentUser) return;

    // Validate group title
    if (newConversationType === 'group' && !newConversationTitle.trim()) {
      toast({
        title: 'خطأ',
        description: 'يرجى إدخال عنوان المحادثة الجماعية',
        variant: 'destructive',
      });
      return;
    }

    // Validate participant selection
    if (selectedUsers.length === 0) {
      toast({
        title: 'خطأ',
        description: 'يرجى اختيار مستخدم واحد على الأقل',
        variant: 'destructive',
      });
      return;
    }

    // For direct messages, only allow one participant
    if (newConversationType === 'direct' && selectedUsers.length > 1) {
      toast({
        title: 'خطأ',
        description: 'المحادثة المباشرة تسمح بمستخدم واحد فقط',
        variant: 'destructive',
      });
      return;
    }

    try {
      console.log('[Chat] Creating conversation:', {
        type: newConversationType,
        title: newConversationType === 'group' ? newConversationTitle.trim() : null,
        created_by: currentUser.id,
        selectedUsers,
      });

      // Create conversation
      const conversation = await insertConversation({
        title: newConversationType === 'group' ? newConversationTitle.trim() : null,
        type: newConversationType,
        created_by: currentUser.id,
      });

      console.log('[Chat] Conversation created:', conversation);

      if (conversation) {
        // Add current user as participant
        console.log('[Chat] Adding current user as participant');
        await insertParticipant({
          conversation_id: conversation.id,
          user_id: currentUser.id,
        });

        // Add selected users as participants
        console.log('[Chat] Adding selected users as participants:', selectedUsers);
        for (const userId of selectedUsers) {
          await insertParticipant({
            conversation_id: conversation.id,
            user_id: userId,
          });
        }

        // Select the new conversation
        setSelectedConversationId(conversation.id);
        
        console.log('[Chat] Conversation creation completed successfully');
        toast({
          title: 'نجح',
          description: 'تم إنشاء المحادثة بنجاح',
        });
      } else {
        console.error('[Chat] Conversation creation returned null/undefined');
        toast({
          title: 'خطأ',
          description: 'فشل إنشاء المحادثة - لم يتم إرجاع بيانات',
          variant: 'destructive',
        });
      }
    } catch (error) {
      // Enhanced error logging
      console.error('[Chat] Error creating conversation:', {
        error,
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        errorObject: JSON.stringify(error, null, 2),
      });
      
      // Extract meaningful error message
      let errorMessage = 'حدث خطأ أثناء إنشاء المحادثة';
      if (error instanceof Error) {
        errorMessage = error.message || errorMessage;
      }
      
      toast({
        title: 'خطأ',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  const handleSendMessage = async (
    content: string,
    type: 'text' | 'file' | 'image' = 'text',
    fileUrl?: string,
    fileName?: string
  ) => {
    if (!currentUser || !selectedConversationId) return;

    try {
      await insertMessage({
        conversation_id: selectedConversationId,
        sender_id: currentUser.id,
        content,
        type,
        file_url: fileUrl,
        file_name: fileName,
      });
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: 'خطأ',
        description: 'حدث خطأ أثناء إرسال الرسالة',
        variant: 'destructive',
      });
    }
  };

  const selectedConversation = conversations?.find(
    (c) => c.id === selectedConversationId
  );

  const filteredConversations = conversations?.filter((conversation) => {
    if (!searchQuery) return true;

    const title = conversation.title || '';
    const participants = conversation.conversation_participants
      .map((p) => p.users.name)
      .join(' ');

    return (
      title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      participants.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }) || [];

  if (!currentUser) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen">
      <PageHeader title="المحادثات" description="تواصل مع فريقك">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="ml-2 h-4 w-4" />
              محادثة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>إنشاء محادثة جديدة</DialogTitle>
              <DialogDescription>
                ابدأ محادثة مباشرة أو أنشئ مجموعة
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>نوع المحادثة</Label>
                <Select
                  value={newConversationType}
                  onValueChange={(value: 'direct' | 'group') =>
                    setNewConversationType(value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="direct">محادثة مباشرة</SelectItem>
                    <SelectItem value="group">محادثة جماعية</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {newConversationType === 'group' && (
                <div className="space-y-2">
                  <Label>عنوان المجموعة</Label>
                  <Input
                    value={newConversationTitle}
                    onChange={(e) => setNewConversationTitle(e.target.value)}
                    placeholder="مثال: فريق التسويق"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label>المشاركون</Label>
                <Select
                  value={selectedUsers[selectedUsers.length - 1] || ''}
                  onValueChange={(userId) => {
                    if (newConversationType === 'direct') {
                      setSelectedUsers([userId]);
                    } else {
                      if (!selectedUsers.includes(userId)) {
                        setSelectedUsers([...selectedUsers, userId]);
                      }
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر المستخدمين" />
                  </SelectTrigger>
                  <SelectContent>
                    {allUsers?.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {selectedUsers.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedUsers.map((userId) => {
                      const user = allUsers?.find((u) => u.id === userId);
                      return (
                        <div
                          key={userId}
                          className="flex items-center gap-2 px-3 py-1 bg-accent rounded-full text-sm"
                        >
                          <span>{user?.name}</span>
                          <button
                            onClick={() =>
                              setSelectedUsers(selectedUsers.filter((id) => id !== userId))
                            }
                            className="hover:text-destructive"
                          >
                            ×
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <Button onClick={handleCreateConversation} className="w-full">
                إنشاء المحادثة
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </PageHeader>

      <div className="flex-1 flex overflow-hidden">
        {/* Conversations Sidebar */}
        <Card className="w-80 flex flex-col border-r rounded-none">
          <div className="p-4 border-b">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="بحث في المحادثات..."
                className="pr-10"
              />
            </div>
          </div>

          <ConversationList
            conversations={filteredConversations || []}
            currentUserId={currentUser.id}
            selectedConversationId={selectedConversationId}
            onSelectConversation={setSelectedConversationId}
          />
        </Card>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="border-b bg-background p-4">
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <h3 className="font-semibold">
                      {selectedConversation.title ||
                        selectedConversation.conversation_participants
                          .filter((p) => p.user_id !== currentUser.id)
                          .map((p) => p.users.name)
                          .join(', ')}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      <Users className="inline h-3 w-3 ml-1" />
                      {selectedConversation.conversation_participants.length} مشارك
                    </p>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <MessageList messages={messages || []} currentUserId={currentUser.id} />

              {/* Message Input */}
              <MessageInput onSendMessage={handleSendMessage} />
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageSquare className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  اختر محادثة للبدء
                </h3>
                <p className="text-sm text-muted-foreground">
                  اختر محادثة من القائمة أو ابدأ محادثة جديدة
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
