import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Send, Paperclip, ChevronLeft, MoreVertical } from "lucide-react";
import {
  useListMessages,
  useSendMessage,
  getListMessagesQueryKey,
  useGetUser,
} from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";

export default function DirectMessage({ params }: { params: { userId: string } }) {
  const { userId } = params;
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [content, setContent] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: recipient, isLoading: loadingUser } = useGetUser(userId);

  const { data: messages, isLoading } = useListMessages(
    { recipientId: userId },
    { query: { enabled: !!userId, queryKey: getListMessagesQueryKey({ recipientId: userId }), refetchInterval: 3000 } }
  );

  const sendMessageMutation = useSendMessage();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!content.trim()) return;

    // Optimistic update
    const newMessage = {
      id: `temp-${Date.now()}`,
      content,
      recipientId: userId,
      senderId: user!.id,
      sender: user,
      createdAt: new Date().toISOString(),
    };

    queryClient.setQueryData(getListMessagesQueryKey({ recipientId: userId }), (old: any) => {
      return [...(old || []), newMessage];
    });

    const currentContent = content;
    setContent("");

    sendMessageMutation.mutate(
      { data: { content: currentContent, recipientId: userId } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListMessagesQueryKey({ recipientId: userId }) });
        },
      }
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-[calc(100vh-8rem)] -mt-4 bg-card/30 rounded-xl border border-border/50 overflow-hidden backdrop-blur-sm">
        {/* Header */}
        <div className="h-16 border-b border-border/50 flex items-center justify-between px-6 bg-card/80">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setLocation(`/dashboard`)}>
              <ChevronLeft className="h-5 w-5" />
            </Button>
            {loadingUser ? (
              <div className="flex items-center gap-3">
                <Skeleton className="h-8 w-8 rounded-full" />
                <Skeleton className="h-5 w-32" />
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={recipient?.avatar || undefined} />
                  <AvatarFallback>{recipient?.name?.substring(0,2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <h2 className="font-bold text-lg">{recipient?.name}</h2>
              </div>
            )}
          </div>
          <Button variant="ghost" size="icon">
            <MoreVertical className="h-5 w-5" />
          </Button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {isLoading ? (
            <div className="space-y-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex gap-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="space-y-2">
                    <div className="flex gap-2"><Skeleton className="h-4 w-24" /><Skeleton className="h-4 w-12" /></div>
                    <Skeleton className="h-16 w-64" />
                  </div>
                </div>
              ))}
            </div>
          ) : messages && messages.length > 0 ? (
            messages.map((msg, i) => {
              const isMe = msg.senderId === user?.id;
              const isConsecutive = i > 0 && messages[i - 1].senderId === msg.senderId;
              
              return (
                <div key={msg.id} className={`flex gap-4 ${isConsecutive ? 'mt-2' : 'mt-6'}`}>
                  {!isConsecutive ? (
                    <Avatar className="h-10 w-10 shrink-0">
                      <AvatarImage src={msg.sender?.avatar || undefined} />
                      <AvatarFallback>{msg.sender?.name?.substring(0,2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                  ) : (
                    <div className="w-10 shrink-0" />
                  )}
                  
                  <div className="flex-1">
                    {!isConsecutive && (
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="font-semibold">{msg.sender?.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {msg.createdAt ? format(new Date(msg.createdAt), 'h:mm a') : ''}
                        </span>
                      </div>
                    )}
                    <div className="text-foreground/90 leading-relaxed whitespace-pre-wrap">
                      {msg.content}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
              <Avatar className="h-16 w-16 mb-4 opacity-50">
                 <AvatarFallback>{recipient?.name?.substring(0,2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <p>This is the beginning of your conversation with {recipient?.name}.</p>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-card/80 border-t border-border/50">
          <form onSubmit={handleSend} className="relative flex items-end gap-2 bg-background rounded-xl border border-border/50 focus-within:ring-1 focus-within:ring-primary/50 transition-all p-2">
            <Button type="button" variant="ghost" size="icon" className="shrink-0 text-muted-foreground hover:text-foreground">
              <Paperclip className="h-5 w-5" />
            </Button>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Message ${recipient?.name || ''}`}
              className="flex-1 bg-transparent border-0 focus:ring-0 resize-none max-h-32 min-h-[40px] py-2 px-2 text-sm"
              rows={1}
            />
            <Button 
              type="submit" 
              size="icon" 
              disabled={!content.trim() || sendMessageMutation.isPending}
              className="shrink-0 mb-1 h-8 w-8 rounded-lg"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
