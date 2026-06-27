import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Mic, MicOff, Video as VideoIcon, VideoOff, MonitorUp, PhoneOff, Settings, Users, MessageSquare, Copy, Mail, Link2 } from "lucide-react";
import { useGetMeeting, getGetMeetingQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export default function MeetingRoom({ params }: { params: { meetingId: string } }) {
  const { meetingId } = params;
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [showSharePanel, setShowSharePanel] = useState(false);

  const { data: meeting, isLoading } = useGetMeeting(meetingId, {
    query: { enabled: !!meetingId, queryKey: getGetMeetingQueryKey(meetingId) }
  });

  const participants = meeting?.participants || (user ? [user] : []);
  const meetingLink = meeting?.meetingLink || `${window.location.origin}/meetings/${meetingId}`;

  const copyLink = () => {
    navigator.clipboard.writeText(meetingLink);
    toast({ title: "Meeting link copied!" });
  };

  const shareWhatsApp = () => {
    const text = encodeURIComponent(`Join my TeamWave meeting "${meeting?.title}": ${meetingLink}`);
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  const shareEmail = () => {
    const subject = encodeURIComponent(`TeamWave Meeting: ${meeting?.title}`);
    const body = encodeURIComponent(`You're invited to join a TeamWave meeting.\n\nMeeting: ${meeting?.title}\nLink: ${meetingLink}\n\nClick the link above to join.`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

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

  const count = Math.max(1, participants.length);
  const gridCols = count <= 1 ? 1 : count <= 4 ? 2 : count <= 9 ? 3 : 4;

  return (
    <div className="h-screen w-full bg-[#09090b] flex flex-col text-white overflow-hidden">
      {/* Top Bar */}
      <div className="h-14 px-6 flex items-center justify-between bg-black/40 backdrop-blur border-b border-white/10 z-10">
        <div className="font-medium text-lg flex items-center gap-3">
          <span className="bg-green-500/20 text-green-400 px-2 py-0.5 rounded text-xs font-medium">Live</span>
          {meeting.title}
        </div>
        <div className="flex items-center gap-2">
          {/* Share meeting link button */}
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/10 gap-2 text-sm"
              onClick={() => setShowSharePanel(!showSharePanel)}
            >
              <Link2 className="h-4 w-4" />
              Share
            </Button>
            {showSharePanel && (
              <div className="absolute right-0 top-10 w-72 bg-zinc-900 border border-white/10 rounded-xl shadow-2xl p-4 z-50">
                <p className="text-sm font-medium mb-2 text-white/80">Meeting Link</p>
                <div className="flex items-center gap-2 bg-black/40 rounded-lg px-3 py-2 mb-3 border border-white/10">
                  <span className="text-xs text-white/60 truncate flex-1 font-mono">{meetingLink}</span>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" className="flex-1 gap-1.5 text-xs" onClick={copyLink}>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Link
                  </Button>
                  <Button size="sm" variant="secondary" className="gap-1.5 text-xs" onClick={shareWhatsApp}>
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                    WhatsApp
                  </Button>
                  <Button size="sm" variant="secondary" className="gap-1.5 text-xs" onClick={shareEmail}>
                    <Mail className="h-3.5 w-3.5" />
                    Email
                  </Button>
                </div>
              </div>
            )}
          </div>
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
      <div className="flex-1 p-4 flex items-center justify-center relative" onClick={() => setShowSharePanel(false)}>
        <div className="w-full h-full grid gap-4" style={{ gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))` }}>

          {/* Current User (Me) */}
          <div className="relative rounded-xl overflow-hidden bg-zinc-900 border border-white/10 flex items-center justify-center group shadow-2xl">
            {isVideoOff ? (
              <Avatar className="h-24 w-24">
                <AvatarImage src={user?.avatar || undefined} />
                <AvatarFallback className="text-3xl bg-zinc-800">{user?.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-zinc-800 to-zinc-950 flex items-center justify-center">
                <div className="text-center">
                  <Avatar className="h-20 w-20 mx-auto mb-2">
                    <AvatarImage src={user?.avatar || undefined} />
                    <AvatarFallback className="text-2xl bg-zinc-700">{user?.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <p className="text-zinc-400 text-xs">Camera is off</p>
                </div>
              </div>
            )}
            <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2">
              You (Me)
              {isMuted && <MicOff className="h-3.5 w-3.5 text-red-500" />}
            </div>
          </div>

          {/* Real participants from DB (excluding current user) */}
          {participants
            .filter((p: any) => p.id !== user?.id)
            .map((participant: any) => (
              <div key={participant.id} className="relative rounded-xl overflow-hidden bg-zinc-900 border border-white/10 flex items-center justify-center shadow-2xl">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={participant.avatar || undefined} />
                  <AvatarFallback className="text-3xl bg-zinc-800">{participant.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur px-3 py-1.5 rounded-lg text-sm font-medium">
                  {participant.name}
                </div>
              </div>
            ))}

        </div>

        {/* Waiting state if alone */}
        {participants.filter((p: any) => p.id !== user?.id).length === 0 && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur border border-white/10 rounded-xl px-6 py-3 text-center">
            <p className="text-sm text-white/70">Waiting for others to join...</p>
            <button
              className="text-xs text-primary underline mt-1"
              onClick={(e) => { e.stopPropagation(); copyLink(); }}
            >
              Copy invite link
            </button>
          </div>
        )}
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
