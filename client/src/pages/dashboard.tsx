import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Api } from "@/lib/api";
import { Participant, Team } from "@/lib/types";
import { AdminLogin } from "@/components/team-builder/admin-login";
import { ParticipantInput } from "@/components/team-builder/participant-input";
import { ParticipantList } from "@/components/team-builder/participant-list";
import { TeamDisplay } from "@/components/team-builder/team-display";
import { Button } from "@/components/ui/button";
import { Sparkles, LogOut, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [_, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (token === "valid_token") {
      setIsAuthenticated(true);
      loadData();
    } else {
      setIsAuthenticated(false);
    }
  }, []);

  const loadData = async () => {
    try {
      const [participantList, teamList] = await Promise.all([
        Api.getParticipants(),
        Api.getTeams()
      ]);
      setParticipants(participantList);
      setTeams(teamList);
    } catch (e) {
      console.error('Failed to load data', e);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("auth_token");
    setIsAuthenticated(false);
    setLocation("/");
  };

  const handleRefreshTeams = async () => {
    setIsRefreshing(true);
    try {
      const teamList = await Api.getTeams();
      setTeams(teamList);
    } catch (e) {
      toast({ variant: "destructive", title: "오류", description: "팀 정보 새로고침 실패" });
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleParticipantUpdate = async (count: number, list: Participant[]) => {
    setParticipants(list);
    const teamList = await Api.getTeams();
    setTeams(teamList);
  };

  if (!isAuthenticated) {
    return <AdminLogin />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pb-20">
      <header className="bg-white dark:bg-gray-900 border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
              TeamArchitect
            </h1>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground">
            <LogOut className="w-4 h-4 mr-2" />
            로그아웃
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-6">
            <ParticipantInput 
              onUpdate={handleParticipantUpdate} 
              disabled={false} 
            />
          </div>
          <div className="lg:col-span-8">
            <ParticipantList participants={participants} />
          </div>
        </div>

        {teams.some(t => t.members.length > 0) && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="h-px bg-border flex-1" />
              <h2 className="text-2xl font-bold text-center flex items-center gap-2">
                팀 배정 현황
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={handleRefreshTeams}
                  disabled={isRefreshing}
                >
                  <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                </Button>
              </h2>
              <div className="h-px bg-border flex-1" />
            </div>
            <TeamDisplay teams={teams} />
          </div>
        )}
      </main>
    </div>
  );
}
