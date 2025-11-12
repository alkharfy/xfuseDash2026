'use client';

import { useState, useEffect } from 'react';
import { Client, User } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Send, MessageCircle, CheckCheck } from 'lucide-react';
import { createBrowserClient } from '@/lib/supabase/client';

interface WhatsAppTabProps {
  client: Client;
  currentUser: User;
}

export function WhatsAppTab({ client, currentUser }: WhatsAppTabProps) {
  const { toast } = useToast();
  const supabase = createBrowserClient();
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    const { data, error } = await supabase
      .from('whatsapp_messages')
      .select('*')
      .eq('client_id', client.id)
      .order('created_at', { ascending: true });

    if (!error && data) {
      setMessages(data);
    }
    setIsLoading(false);
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) {
      toast({
        title: 'خطأ',
        description: 'الرجاء كتابة رسالة',
        variant: 'destructive',
      });
      return;
    }

    setIsSending(true);

    // Insert message into database
    const { error } = await supabase.from('whatsapp_messages').insert({
      client_id: client.id,
      to_phone: client.phone,
      message_body: newMessage,
      direction: 'outgoing',
      status: 'pending',
      sent_by: currentUser.id,
      sent_by_name: currentUser.name,
      message_type: 'text',
    });

    setIsSending(false);

    if (error) {
      toast({
        title: 'خطأ',
        description: 'فشل إرسال الرسالة',
        variant: 'destructive',
      });
      return;
    }

    setNewMessage('');
    fetchMessages();

    toast({
      title: 'نجح',
      description: 'تم إرسال الرسالة',
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <CheckCheck className="h-3 w-3 text-gray-500" />;
      case 'delivered':
        return <CheckCheck className="h-3 w-3 text-gray-500" />;
      case 'read':
        return <CheckCheck className="h-3 w-3 text-blue-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-green-600" />
            رسائل واتساب
          </CardTitle>
          <CardDescription>سجل المحادثات مع العميل عبر واتساب</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Messages List */}
          <div className="space-y-3 mb-4 max-h-[500px] overflow-y-auto">
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">جاري التحميل...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-20" />
                <p className="text-sm">لا توجد رسائل بعد</p>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.direction === 'outgoing' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] rounded-lg p-3 ${
                      message.direction === 'outgoing'
                        ? 'bg-green-100 text-green-900'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.message_body}</p>
                    <div className="flex items-center justify-end gap-1 mt-1">
                      <span className="text-xs opacity-70">
                        {new Date(message.created_at).toLocaleTimeString('ar-EG', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      {message.direction === 'outgoing' && getStatusIcon(message.status)}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Send Message */}
          <div className="flex gap-2">
            <Textarea
              placeholder="اكتب رسالتك هنا..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              rows={3}
            />
            <Button onClick={handleSendMessage} disabled={isSending} className="h-full">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
