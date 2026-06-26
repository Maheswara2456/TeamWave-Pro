import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";

// Pages
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import Teams from "@/pages/Teams";
import TeamDetail from "@/pages/TeamDetail";
import Channel from "@/pages/Channel";
import DirectMessage from "@/pages/DirectMessage";
import Meetings from "@/pages/Meetings";
import MeetingRoom from "@/pages/MeetingRoom";
import Whiteboard from "@/pages/Whiteboard";
import Notifications from "@/pages/Notifications";
import Profile from "@/pages/Profile";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component, ...rest }: any) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-background text-foreground">Loading...</div>;
  }

  if (!user) {
    setLocation("/login");
    return null;
  }

  return <Component {...rest} />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/dashboard">
        {(params) => <ProtectedRoute component={Dashboard} params={params} />}
      </Route>
      <Route path="/teams">
        {(params) => <ProtectedRoute component={Teams} params={params} />}
      </Route>
      <Route path="/teams/:teamId">
        {(params) => <ProtectedRoute component={TeamDetail} params={params} />}
      </Route>
      <Route path="/teams/:teamId/channels/:channelId">
        {(params) => <ProtectedRoute component={Channel} params={params} />}
      </Route>
      <Route path="/dm/:userId">
        {(params) => <ProtectedRoute component={DirectMessage} params={params} />}
      </Route>
      <Route path="/meetings">
        {(params) => <ProtectedRoute component={Meetings} params={params} />}
      </Route>
      <Route path="/meetings/:meetingId">
        {(params) => <ProtectedRoute component={MeetingRoom} params={params} />}
      </Route>
      <Route path="/whiteboard">
        {(params) => <ProtectedRoute component={Whiteboard} params={params} />}
      </Route>
      <Route path="/notifications">
        {(params) => <ProtectedRoute component={Notifications} params={params} />}
      </Route>
      <Route path="/profile">
        {(params) => <ProtectedRoute component={Profile} params={params} />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
