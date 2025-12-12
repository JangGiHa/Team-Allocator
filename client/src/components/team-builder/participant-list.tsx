import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Participant, TEAM_COLORS } from "@/lib/types";
import { Users, User } from "lucide-react";

interface ParticipantListProps {
  participants: Participant[];
}

export function ParticipantList({ participants }: ParticipantListProps) {
  const getTeamInfo = (colorId?: string) => {
    return TEAM_COLORS.find(t => t.id === colorId);
  };

  return (
    <Card className="h-full shadow-sm flex flex-col">
      <CardHeader className="pb-3 border-b">
        <CardTitle className="text-lg flex justify-between items-center">
          <span>파티원 구성</span>
          <Badge variant="secondary" className="text-sm">
            {participants.length} 명
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0 flex-1 min-h-[300px]">
        <ScrollArea className="h-full max-h-[400px] w-full p-4">
          <div className="space-y-2">
            {participants.map((p) => {
              const teamInfo = getTeamInfo(p.teamColor);
              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      p.type === 'Couple' ? 'bg-purple-100 text-purple-600' : 
                      p.gender === 'Male' ? 'bg-blue-100 text-blue-600' : 'bg-pink-100 text-pink-600'
                    }`}>
                      {p.type === 'Couple' ? <Users className="w-4 h-4" /> : <User className="w-4 h-4" />}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-medium text-sm">
                        {p.name ? `${p.name} ` : ''}{p.type === 'Couple' ? '커플' : `솔로 ${p.gender === 'Male' ? '여자' : '남자'}`}
                      </span>
                      {p.type === 'Couple' && (
                        <span className="text-xs text-muted-foreground">Partner: #{p.partnerId}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {teamInfo && (
                      <Badge 
                        className="text-xs text-white"
                        style={{ backgroundColor: teamInfo.color }}
                      >
                        {teamInfo.name}
                      </Badge>
                    )}
                  </div>
                </div>
              );
            })}
            {participants.length === 0 && (
              <div className="text-center py-10 text-muted-foreground">
                아직 추가된 참가자가 없습니다.
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
