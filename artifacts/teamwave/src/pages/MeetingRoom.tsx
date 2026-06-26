import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Mic, MicOff, Video as VideoIcon, VideoOff, MonitorUp, PhoneOff, Settings, Users, MessageSquare } from "lucide-react";
import { useGetMeeting, getGetMeetingQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";

export default function MeetingRoom({ params }: { params: { meetingId: string } }) {
  const { meetingId } = params;
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  
  const { data: meeting, isLoading } = useGetMeeting(meetingId, {
    query: { enabled: !!meetingId, queryKey: getGetMeetingQueryKey(meetingId) }
  });

  // Mock participants based on meeting data or fallback
  const participants = meeting?.participants || (user ? [user] : []);

  if (isLoading) {
    return (
      <div className="h-screen w-full bg-[#09090b] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p>Joining meeting...</p>
        </div>
      </div>
    );
  }

  if (!meeting) {
    return (
      <div className="h-screen w-full bg-[#09090b] flex flex-col items-center justify-center text-white">
        <h2 className="text-2xl font-bold mb-2">Meeting not found</h2>
        <Button onClick={() => setLocation("/meetings")}>Return to Meetings</Button>
      </div>
    );
  }

  // Calculate grid layout based on participant count
  const count = Math.max(1, participants.length + 3); // Adding some fake participants for UI preview
  const gridCols = count <= 2 ? 1 : count <= 4 ? 2 : count <= 9 ? 3 : 4;

  return (
    <div className="h-screen w-full bg-[#09090b] flex flex-col text-white overflow-hidden">
      {/* Top Bar */}
      <div className="h-14 px-6 flex items-center justify-between bg-black/40 backdrop-blur border-b border-white/10 z-10">
        <div className="font-medium text-lg flex items-center gap-3">
          <span className="bg-primary/20 text-primary px-2 py-0.5 rounded text-xs">Live</span>
          {meeting.title}
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
            <Users className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
            <MessageSquare className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
            <Settings className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Main Grid Area */}
      <div className="flex-1 p-4 flex items-center justify-center relative">
        <div className={`w-full h-full grid gap-4`} style={{ gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))` }}>
          
          {/* Current User (Me) */}
          <div className="relative rounded-xl overflow-hidden bg-zinc-900 border border-white/10 flex items-center justify-center group shadow-2xl">
            {isVideoOff ? (
              <Avatar className="h-24 w-24">
                <AvatarImage src={user?.avatar || undefined} />
                <AvatarFallback className="text-3xl bg-zinc-800">{user?.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-zinc-800 to-zinc-950 flex items-center justify-center text-zinc-700">
                [Camera View]
              </div>
            )}
            <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2">
              You
              {isMuted && <MicOff className="h-3.5 w-3.5 text-red-500" />}
            </div>
          </div>

          {/* Mock other participants */}
          {[1, 2, 3].map((i) => (
            <div key={i} className="relative rounded-xl overflow-hidden bg-zinc-900 border border-white/10 flex items-center justify-center group shadow-2xl">
              <Avatar className="h-24 w-24">
                <AvatarFallback className="text-3xl bg-zinc-800">U{i}</AvatarFallback>
              </Avatar>
              <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2">
                Participant {i}
              </div>
            </div>
          ))}

        </div>
      </div>

      {/* Bottom Controls */}
      <div className="h-24 pb-4 px-6 flex items-center justify-center gap-4 z-10">
        <div className="flex items-center gap-3 bg-zinc-900/80 backdrop-blur-xl border border-white/10 p-2 rounded-2xl shadow-2xl">
          <Button
            variant={isMuted ? "destructive" : "secondary"}
            size="lg"
            className="h-12 w-12 rounded-xl"
            onClick={() => setIsMuted(!isMuted)}
          >
            {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </Button>
          
          <Button
            variant={isVideoOff ? "destructive" : "secondary"}
            size="lg"
            className="h-12 w-12 rounded-xl"
            onClick={() => setIsVideoOff(!isVideoOff)}
          >
            {isVideoOff ? <VideoOff className="h-5 w-5" /> : <VideoIcon className="h-5 w-5" />}
          </Button>
          
          <div className="w-px h-8 bg-white/10 mx-1" />
          
          <Button
            variant={isScreenSharing ? "default" : "secondary"}
            size="lg"
            className="h-12 px-4 rounded-xl font-medium"
            onClick={() => setIsScreenSharing(!isScreenSharing)}
          >
            <MonitorUp className="h-5 w-5 mr-2" />
            {isScreenSharing ? "Stop Sharing" : "Share"}
          </Button>
          
          <div className="w-px h-8 bg-white/10 mx-1" />
          
          <Button
            variant="destructive"
            size="lg"
            className="h-12 px-6 rounded-xl font-medium"
            onClick={() => setLocation("/meetings")}
          >
            <PhoneOff className="h-5 w-5 mr-2" />
            Leave
          </Button>
        </div>
      </div>
    </div>
  );
}
