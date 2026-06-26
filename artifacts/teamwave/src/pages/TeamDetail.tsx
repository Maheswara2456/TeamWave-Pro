import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useGetTeam,
  useListChannels,
  useListTeamMembers,
  useCreateChannel,
  useUpdateTeam,
  getGetTeamQueryKey,
  getListChannelsQueryKey,
  getListTeamMembersQueryKey
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Hash, Lock, Plus, Users, Settings, Building, ChevronLeft, Search } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const createChannelSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").regex(/^[a-z0-9-]+$/, "Only lowercase letters, numbers, and hyphens"),
  description: z.string().optional(),
  isPrivate: z.boolean().default(false),
});

const updateTeamSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
});

export default function TeamDetail({ params }: { params: { teamId: string } }) {
  const { teamId } = params;
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [createChannelOpen, setCreateChannelOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: team, isLoading: loadingTeam } = useGetTeam(teamId, {
    query: { enabled: !!teamId, queryKey: getGetTeamQueryKey(teamId) }
  });

  const { data: channels, isLoading: loadingChannels } = useListChannels(
    { teamId },
    { query: { enabled: !!teamId, queryKey: getListChannelsQueryKey({ teamId }) } }
  );

  const { data: members, isLoading: loadingMembers } = useListTeamMembers(
    teamId,
    { query: { enabled: !!teamId, queryKey: getListTeamMembersQueryKey(teamId) } }
  );

  const createChannelMutation = useCreateChannel();
  const updateTeamMutation = useUpdateTeam();

  const createChannelForm = useForm<z.infer<typeof createChannelSchema>>({
    resolver: zodResolver(createChannelSchema),
    defaultValues: { name: "", description: "", isPrivate: false },
  });

  const updateTeamForm = useForm<z.infer<typeof updateTeamSchema>>({
    resolver: zodResolver(updateTeamSchema),
    values: {
      name: team?.name || "",
      description: team?.description || "",
    },
  });

  function onCreateChannelSubmit(values: z.infer<typeof createChannelSchema>) {
    createChannelMutation.mutate(
      { data: { ...values, teamId } as any }, // Assuming API knows teamId or it's in body
      {
        onSuccess: (channel) => {
          toast({ title: "Channel created" });
          setCreateChannelOpen(false);
          queryClient.invalidateQueries({ queryKey: getListChannelsQueryKey({ teamId }) });
          createChannelForm.reset();
        },
        onError: () => toast({ variant: "destructive", title: "Failed to create channel" })
      }
    );
  }

  function onUpdateTeamSubmit(values: z.infer<typeof updateTeamSchema>) {
    updateTeamMutation.mutate(
      { teamId, data: values },
      {
        onSuccess: () => {
          toast({ title: "Team updated" });
          queryClient.invalidateQueries({ queryKey: getGetTeamQueryKey(teamId) });
        },
        onError: () => toast({ variant: "destructive", title: "Failed to update team" })
      }
    );
  }

  const isOwner = team?.ownerId === user?.id;

  if (loadingTeam) return <AppLayout><div className="space-y-4"><Skeleton className="h-10 w-1/3" /><Skeleton className="h-64 w-full" /></div></AppLayout>;
  if (!team) return <AppLayout><div>Team not found</div></AppLayout>;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/teams")}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{team.name}</h1>
            <p className="text-muted-foreground mt-1">{team.description}</p>
          </div>
        </div>

        <Tabs defaultValue="channels" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="channels"><Hash className="w-4 h-4 mr-2" /> Channels</TabsTrigger>
            <TabsTrigger value="members"><Users className="w-4 h-4 mr-2" /> Members</TabsTrigger>
            {isOwner && <TabsTrigger value="settings"><Settings className="w-4 h-4 mr-2" /> Settings</TabsTrigger>}
          </TabsList>
          
          <TabsContent value="channels" className="space-y-4">
            <div className="flex justify-between items-center mb-6">
              <div className="relative w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search channels..." className="pl-9 bg-background" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              </div>
              <Dialog open={createChannelOpen} onOpenChange={setCreateChannelOpen}>
                <DialogTrigger asChild>
                  <Button><Plus className="mr-2 h-4 w-4" /> New Channel</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create a Channel</DialogTitle>
                    <DialogDescription>Channels are where your team communicates.</DialogDescription>
                  </DialogHeader>
                  <Form {...createChannelForm}>
                    <form onSubmit={createChannelForm.handleSubmit(onCreateChannelSubmit)} className="space-y-4">
                      <FormField
                        control={createChannelForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Channel Name</FormLabel>
                            <FormControl>
                              <Input placeholder="general" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={createChannelForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description (Optional)</FormLabel>
                            <FormControl>
                              <Input placeholder="What is this channel about?" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <DialogFooter>
                        <Button type="submit" disabled={createChannelMutation.isPending}>
                          {createChannelMutation.isPending ? "Creating..." : "Create Channel"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            {loadingChannels ? (
              <div className="space-y-2">
                {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : channels && channels.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {channels.filter(c => c.name.includes(searchQuery)).map(channel => (
                  <Link key={channel.id} href={`/teams/${team.id}/channels/${channel.id}`}>
                    <Card className="bg-card/50 backdrop-blur border-border/50 hover:border-primary/50 transition-colors cursor-pointer group">
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors">
                            {channel.isPrivate ? <Lock className="h-4 w-4" /> : <Hash className="h-4 w-4" />}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{channel.name}</p>
                            {channel.description && <p className="text-xs text-muted-foreground truncate max-w-[200px]">{channel.description}</p>}
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100">Join</Button>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 border border-dashed rounded-xl bg-card/30">
                <Hash className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium text-foreground">No channels yet</h3>
                <p className="text-muted-foreground mt-1">Create the first channel to start communicating.</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="members" className="space-y-4">
            <Card className="bg-card/50 backdrop-blur border-border/50">
              <CardHeader>
                <CardTitle>Team Members</CardTitle>
                <CardDescription>People who have access to this team.</CardDescription>
                {team.inviteCode && isOwner && (
                  <div className="mt-4 p-3 bg-secondary/50 rounded-md border border-border flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">Invite Code</p>
                      <p className="font-mono text-lg">{team.inviteCode}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => {
                      navigator.clipboard.writeText(team.inviteCode || "");
                      toast({ title: "Copied to clipboard" });
                    }}>Copy</Button>
                  </div>
                )}
              </CardHeader>
              <CardContent>
                {loadingMembers ? (
                  <div className="space-y-4">
                    {[1,2].map(i => <div key={i} className="flex gap-4 items-center"><Skeleton className="h-10 w-10 rounded-full" /><Skeleton className="h-4 w-48" /></div>)}
                  </div>
                ) : members && (
                  <div className="space-y-4">
                    {members.map(member => (
                      <div key={member.userId} className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={member.user?.avatar || undefined} />
                            <AvatarFallback>{member.user?.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{member.user?.name}</p>
                            <p className="text-xs text-muted-foreground">{member.user?.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`text-xs px-2 py-1 rounded-full ${member.role === 'owner' ? 'bg-primary/20 text-primary' : 'bg-secondary text-muted-foreground'}`}>
                            {member.role}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {isOwner && (
            <TabsContent value="settings">
              <Card className="bg-card/50 backdrop-blur border-border/50 max-w-2xl">
                <CardHeader>
                  <CardTitle>Team Settings</CardTitle>
                  <CardDescription>Manage team details and preferences.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...updateTeamForm}>
                    <form onSubmit={updateTeamForm.handleSubmit(onUpdateTeamSubmit)} className="space-y-6">
                      <FormField
                        control={updateTeamForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Team Name</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={updateTeamForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button type="submit" disabled={updateTeamMutation.isPending}>
                        {updateTeamMutation.isPending ? "Saving..." : "Save Changes"}
                      </Button>
                    </form>
                  </Form>
                  
                  <div className="mt-12 pt-6 border-t border-border/50">
                    <h3 className="text-lg font-medium text-destructive mb-2">Danger Zone</h3>
                    <p className="text-sm text-muted-foreground mb-4">Deleting a team cannot be undone. All channels and messages will be permanently removed.</p>
                    <Button variant="destructive">Delete Team</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </AppLayout>
  );
}
