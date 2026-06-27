import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useListMeetings,
  useCreateMeeting,
  getListMeetingsQueryKey
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Video, Plus, Calendar, Clock, Users, Copy, Mail, Link2 } from "lucide-react";
import { format } from "date-fns";

const createMeetingSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters"),
  scheduledAt: z.string().optional(),
});

function ShareButtons({ meetingLink, meetingTitle }: { meetingLink: string; meetingTitle: string }) {
  const { toast } = useToast();

  const copyLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    navigator.clipboard.writeText(meetingLink);
    toast({ title: "Meeting link copied!" });
  };

  const shareWhatsApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const text = encodeURIComponent(`Join my TeamWave meeting "${meetingTitle}": ${meetingLink}`);
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  const shareEmail = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const subject = encodeURIComponent(`TeamWave Meeting: ${meetingTitle}`);
    const body = encodeURIComponent(`You're invited to join a TeamWave meeting.\n\nMeeting: ${meetingTitle}\nLink: ${meetingLink}\n\nClick the link above to join.`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  return (
    <div className="flex items-center gap-1 mt-3">
      <Button size="sm" variant="outline" className="h-7 text-xs gap-1.5 flex-1" onClick={copyLink}>
        <Copy className="h-3 w-3" />
        Copy Link
      </Button>
      <Button size="sm" variant="outline" className="h-7 w-7 p-0" onClick={shareWhatsApp} title="Share via WhatsApp">
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      </Button>
      <Button size="sm" variant="outline" className="h-7 w-7 p-0" onClick={shareEmail} title="Share via Email">
        <Mail className="h-3 w-3" />
      </Button>
    </div>
  );
}

export default function Meetings() {
  const { data: meetings, isLoading } = useListMeetings();
  const createMeetingMutation = useCreateMeeting();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [createOpen, setCreateOpen] = useState(false);

  const form = useForm<z.infer<typeof createMeetingSchema>>({
    resolver: zodResolver(createMeetingSchema),
    defaultValues: { title: "", scheduledAt: "" },
  });

  function onSubmit(values: z.infer<typeof createMeetingSchema>) {
    let scheduledAt = values.scheduledAt;
    if (scheduledAt) {
      try {
        scheduledAt = new Date(scheduledAt).toISOString();
      } catch {
        scheduledAt = undefined;
      }
    }

    createMeetingMutation.mutate({ data: { title: values.title, scheduledAt } }, {
      onSuccess: (data) => {
        toast({ title: "Meeting created" });
        setCreateOpen(false);
        queryClient.invalidateQueries({ queryKey: getListMeetingsQueryKey() });
        form.reset();
        setLocation(`/meetings/${data.id}`);
      },
      onError: () => toast({ variant: "destructive", title: "Failed to create meeting" })
    });
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Meetings</h1>
            <p className="text-muted-foreground mt-1">Connect with your team face-to-face.</p>
          </div>
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" /> New Meeting</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Schedule a Meeting</DialogTitle>
                <DialogDescription>Create a new video meeting space.</DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Meeting Title</FormLabel>
                        <FormControl>
                          <Input placeholder="Weekly Sync" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="scheduledAt"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Scheduled Time (Optional)</FormLabel>
                        <FormControl>
                          <Input type="datetime-local" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                    <Button type="submit" disabled={createMeetingMutation.isPending}>
                      {createMeetingMutation.isPending ? "Creating..." : "Create Meeting"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="bg-card/50">
                <CardHeader>
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
              </Card>
            ))}
          </div>
        ) : meetings && meetings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {meetings.map((meeting) => (
              <Card key={meeting.id} className="bg-card/50 backdrop-blur border-border/50 hover:bg-card/80 transition-colors flex flex-col">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1 flex-1 min-w-0 mr-2">
                      <CardTitle className="text-lg leading-tight truncate">{meeting.title}</CardTitle>
                      <CardDescription>Hosted by {meeting.host?.name || "Unknown"}</CardDescription>
                    </div>
                    <div className={`px-2 py-1 rounded text-xs font-medium shrink-0 ${meeting.status === 'active' ? 'bg-green-500/20 text-green-500' : 'bg-secondary text-muted-foreground'}`}>
                      {meeting.status === 'active' ? 'Active' : meeting.status || 'Scheduled'}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <div className="space-y-2 mb-4 flex-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4 shrink-0" />
                      <span>{meeting.scheduledAt ? format(new Date(meeting.scheduledAt), "MMM d, yyyy") : "Anytime"}</span>
                    </div>
                    {meeting.scheduledAt && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4 shrink-0" />
                        <span>{format(new Date(meeting.scheduledAt), "h:mm a")}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="h-4 w-4 shrink-0" />
                      <span>{meeting.participants?.length || 0} participants</span>
                    </div>
                    {meeting.meetingLink && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Link2 className="h-4 w-4 shrink-0" />
                        <span className="truncate text-xs font-mono">{meeting.meetingLink}</span>
                      </div>
                    )}
                  </div>

                  <Button
                    className="w-full"
                    variant={meeting.status === 'active' ? 'default' : 'secondary'}
                    onClick={() => setLocation(`/meetings/${meeting.id}`)}
                  >
                    {meeting.status === 'active' ? 'Join Now' : 'Open Meeting'}
                  </Button>

                  {meeting.meetingLink && (
                    <ShareButtons meetingLink={meeting.meetingLink} meetingTitle={meeting.title} />
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 border border-dashed rounded-xl bg-card/30">
            <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium text-foreground">No meetings scheduled</h3>
            <p className="text-muted-foreground mt-1 max-w-md mx-auto mb-6">
              Create a new meeting to start collaborating with your team via video.
            </p>
            <Button onClick={() => setCreateOpen(true)}>Create a Meeting</Button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
