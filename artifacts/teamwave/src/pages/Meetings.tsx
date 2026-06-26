import { useState } from "react";
import { Link, useLocation } from "wouter";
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
import { Video, Plus, Calendar, Clock, Users } from "lucide-react";
import { format } from "date-fns";

const createMeetingSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters"),
  scheduledAt: z.string().optional(),
});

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
    // Basic date formatting if provided, else current time
    let scheduledAt = values.scheduledAt;
    if (scheduledAt) {
      try {
        scheduledAt = new Date(scheduledAt).toISOString();
      } catch (e) {
        scheduledAt = undefined;
      }
    }

    createMeetingMutation.mutate({ data: { title: values.title, scheduledAt } }, {
      onSuccess: (data) => {
        toast({ title: "Meeting created" });
        setCreateOpen(false);
        queryClient.invalidateQueries({ queryKey: getListMeetingsQueryKey() });
        form.reset();
        // Redirect to new meeting room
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
              <Card key={meeting.id} className="bg-card/50 backdrop-blur border-border/50 hover:bg-card/80 transition-colors">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-lg leading-tight">{meeting.title}</CardTitle>
                      <CardDescription>
                        Hosted by {meeting.host?.name || "Unknown"}
                      </CardDescription>
                    </div>
                    <div className={`px-2 py-1 rounded text-xs font-medium ${meeting.status === 'active' ? 'bg-green-500/20 text-green-500' : 'bg-secondary text-muted-foreground'}`}>
                      {meeting.status === 'active' ? 'Active' : meeting.status || 'Scheduled'}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>{meeting.scheduledAt ? format(new Date(meeting.scheduledAt), "MMM d, yyyy") : "Anytime"}</span>
                    </div>
                    {meeting.scheduledAt && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>{format(new Date(meeting.scheduledAt), "h:mm a")}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span>{meeting.participants?.length || 0} participants</span>
                    </div>
                  </div>
                  <Button className="w-full" variant={meeting.status === 'active' ? 'default' : 'secondary'} onClick={() => setLocation(`/meetings/${meeting.id}`)}>
                    Join Meeting
                  </Button>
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
