import { Team } from "@/lib/types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Users } from "lucide-react";

interface TeamDisplayProps {
  teams: Team[];
}

export function TeamDisplay({ teams }: TeamDisplayProps) {
  const teamsWithMembers = teams.filter(t => t.members.length > 0);
  
  if (teamsWithMembers.length === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {teamsWithMembers.map((team) => (
        <Card key={team.id} className="overflow-hidden shadow-md" style={{ borderTopWidth: '4px', borderTopColor: team.color }}>
          <CardHeader className="pb-3" style={{ backgroundColor: `${team.color}15` }}>
            <div className="flex justify-between items-center">
              <CardTitle style={{ color: team.color }}>{team.name}</CardTitle>
              <Badge style={{ backgroundColor: team.color }} className="text-white">{team.stats.total} 명</Badge>
            </div>
            <div className="flex gap-2 text-xs text-muted-foreground mt-1">
              <span className="flex items-center gap-1"><User className="w-3 h-3 text-blue-500" /> {team.stats.male} 여</span>
              <span className="flex items-center gap-1"><User className="w-3 h-3 text-pink-500" /> {team.stats.female} 남</span>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="space-y-2">
              {team.members.map((p) => (
                <div key={p.id} className="flex items-center gap-2 text-sm p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800">
                  {p.type === 'Couple' ? (
                    <Users className="w-4 h-4 text-purple-500" />
                  ) : (
                    <User className={`w-4 h-4 ${p.gender === 'Male' ? 'text-blue-500' : 'text-pink-500'}`} />
                  )}
                  <span>
                    {p.name ? `${p.name} ` : `#${p.id} `}<span className="text-muted-foreground ml-1">({p.type === 'Couple' ? '커플' : (p.gender === 'Male' ? '여자' : '남자')})</span>
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
