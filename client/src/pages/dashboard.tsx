import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { MockApi } from "@/lib/mock-api";
import { Settings, Participant, Team } from "@/lib/types";
import { AdminLogin } from "@/components/team-builder/admin-login";
import { SettingsForm } from "@/components/team-builder/settings-form";
import { ParticipantInput } from "@/components/team-builder/participant-input";
import { ParticipantList } from "@/components/team-builder/participant-list";
import { TeamDisplay } from "@/components/team-builder/team-display";
import { Button } from "@/components/ui/button";
import { Sparkles, LogOut } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [_, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (token === "valid_token") {
      setIsAuthenticated(true);
      // Load initial data
      MockApi.getSettings().then(setSettings);
      MockApi.getParticipants().then(setParticipants);
    } else {
      setIsAuthenticated(false);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("auth_token");
    setIsAuthenticated(false);
    setLocation("/");
  };

  const handleGenerate = async () => {
    if (!settings) {
      toast({ variant: "destructive", title: "Missing Settings", description: "Please configure teams first." });
      return;
    }
    if (participants.length < settings.numberOfTeams) {
        toast({ variant: "destructive", title: "Not Enough People", description: "Need at least 1 person per team." });
        return;
    }

    setIsGenerating(true);
    try {
      const result = await MockApi.generateTeams();
      setTeams(result);
      toast({ title: "Success", description: "Teams generated successfully!" });
      
      // Scroll to results
      setTimeout(() => {
        document.getElementById("results-section")?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Failed to generate teams." });
    } finally {
      setIsGenerating(false);
    }
  };

  if (!isAuthenticated) {
    return <AdminLogin />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pb-20">
      {/* Header */}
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
            Logout
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        
        {/* Top Section: Settings & Input */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Controls */}
          <div className="lg:col-span-4 space-y-6">
            <SettingsForm onSettingsSaved={setSettings} />
            <ParticipantInput 
              onUpdate={(count, list) => setParticipants(list)} 
              disabled={!settings} 
            />
          </div>

          {/* Right Column: List */}
          <div className="lg:col-span-8">
            <ParticipantList participants={participants} />
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex justify-center py-8">
          <Button 
            size="lg" 
            className="px-12 h-14 text-lg bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-200 dark:shadow-none transition-all hover:scale-105"
            onClick={handleGenerate}
            disabled={!settings || participants.length === 0 || isGenerating}
          >
            {isGenerating ? (
              <>Generating Teams...</>
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                Generate Teams
              </>
            )}
          </Button>
        </div>

        {/* Results Section */}
        {teams.length > 0 && (
          <div id="results-section" className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="h-px bg-border flex-1" />
              <h2 className="text-2xl font-bold text-center">Generated Teams</h2>
              <div className="h-px bg-border flex-1" />
            </div>
            <TeamDisplay teams={teams} />
          </div>
        )}
      </main>
    </div>
  );
}
