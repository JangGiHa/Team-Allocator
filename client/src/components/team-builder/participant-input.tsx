import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { UserPlus, Users, User, RotateCcw } from "lucide-react";
import { Api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Participant, TEAM_COLORS } from "@/lib/types";

interface ParticipantInputProps {
  onUpdate: (count: number, participants: Participant[]) => void;
  disabled: boolean;
}

export function ParticipantInput({ onUpdate, disabled }: ParticipantInputProps) {
  const [type, setType] = useState<'Solo' | 'Couple'>('Solo');
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');
  const [name1, setName1] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleAdd = async () => {
    if (confirm("추가하시겠습니까? 확인 후 랜덤 팀 배정됩니다.")) {
      setIsLoading(true);
      try {
        const names = [name1];
        const result = await Api.addParticipant({ 
          type, 
          gender: type === 'Solo' ? gender : undefined,
          names
        });
        
        const lastAdded = result.participants[result.participants.length - 1];
        const teamInfo = TEAM_COLORS.find(t => t.id === lastAdded?.teamColor);
        
        onUpdate(result.count, result.participants);
        toast({
          title: "추가 완료!",
          description: `${name1 || (type === 'Couple' ? '커플' : '솔로')} → ${teamInfo?.name || '팀'} 배정`,
        });
        setName1("");
      } catch (e) {
        toast({ variant: "destructive", title: "오류", description: "추가에 실패했습니다" });
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleRollback = async () => {
    if (confirm("마지막 추가를 취소하시겠습니까?")) {
      setIsLoading(true);
      try {
        await Api.rollback();
        const list = await Api.getParticipants();
        onUpdate(list.length, list);
        toast({ title: "취소됨", description: "마지막 항목이 제거되었습니다" });
      } catch (e) {
        toast({ variant: "destructive", title: "오류", description: "취소에 실패했습니다" });
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <Card className="shadow-sm border-l-4 border-l-green-500 h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-green-500" />
          참가자 추가
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <Label>유형</Label>
          <div className="grid grid-cols-2 gap-4">
            <Button
              variant={type === 'Solo' ? 'default' : 'outline'}
              onClick={() => setType('Solo')}
              className="h-20 flex flex-col gap-2"
              disabled={disabled || isLoading}
            >
              <User className="w-6 h-6" />
              솔로
            </Button>
            <Button
              variant={type === 'Couple' ? 'default' : 'outline'}
              onClick={() => setType('Couple')}
              className="h-20 flex flex-col gap-2"
              disabled={disabled || isLoading}
            >
              <Users className="w-6 h-6" />
              커플
            </Button>
          </div>
        </div>

        <div className="space-y-3 animate-in fade-in slide-in-from-top-1">
            <Label>{type === 'Couple' ? '커플 대표 이름' : '이름'}</Label>
            <Input 
                placeholder={type === 'Couple' ? "대표 이름을 입력하세요" : "이름을 입력하세요"} 
                value={name1}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName1(e.target.value)}
                disabled={disabled || isLoading}
            />
        </div>

        {type === 'Solo' && (
          <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
            <Label>성별</Label>
            <RadioGroup value={gender} onValueChange={(v) => setGender(v as any)} className="flex gap-4">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Male" id="male" disabled={disabled || isLoading} />
                <Label htmlFor="male">여자</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Female" id="female" disabled={disabled || isLoading} />
                <Label htmlFor="female">남자</Label>
              </div>
            </RadioGroup>
          </div>
        )}

        <div className="pt-2 flex gap-2">
          <Button 
            className="flex-1 bg-green-600 hover:bg-green-700" 
            onClick={handleAdd}
            disabled={disabled || isLoading || !name1}
          >
            {isLoading ? "추가 중..." : "추가 (랜덤 배정)"}
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={handleRollback}
            disabled={disabled || isLoading}
            title="마지막 취소"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
