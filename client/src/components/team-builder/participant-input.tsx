import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { UserPlus, Users, User, RotateCcw } from "lucide-react";
import { MockApi } from "@/lib/mock-api";
import { useToast } from "@/hooks/use-toast";
import { Participant } from "@/lib/types";

interface ParticipantInputProps {
  onUpdate: (count: number, participants: Participant[]) => void;
  disabled: boolean;
}

export function ParticipantInput({ onUpdate, disabled }: ParticipantInputProps) {
  const [type, setType] = useState<'Solo' | 'Couple'>('Solo');
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');
  const [name1, setName1] = useState("");
  const [name2, setName2] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleAdd = async () => {
    if (confirm("Confirm adding this participant?")) {
      setIsLoading(true);
      try {
        const names = type === 'Solo' ? [name1] : [name1, name2];
        await MockApi.addParticipant({ 
          type, 
          gender: type === 'Solo' ? gender : undefined,
          names
        });
        const list = await MockApi.getParticipants();
        onUpdate(list.length, list);
        toast({
          title: "Added",
          description: type === 'Couple' ? "Couple added successfully" : `솔로 ${gender === 'Male' ? '여자' : '남자'} added`,
        });
        // Reset names
        setName1("");
        setName2("");
      } catch (e) {
        toast({ variant: "destructive", title: "Error", description: "Failed to add participant" });
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleRollback = async () => {
    if (confirm("Undo last addition?")) {
      setIsLoading(true);
      try {
        await MockApi.rollback();
        const list = await MockApi.getParticipants();
        onUpdate(list.length, list);
        toast({ title: "Undone", description: "Last entry removed" });
      } catch (e) {
        toast({ variant: "destructive", title: "Error", description: "Failed to rollback" });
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
          Add Participants
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <Label>Entry Type</Label>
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
            <Label>{type === 'Couple' ? '이름 (파트너 1)' : '이름'}</Label>
            <Input 
                placeholder={type === 'Couple' ? "첫번째 파트너 이름" : "이름을 입력하세요"} 
                value={name1}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName1(e.target.value)}
                disabled={disabled || isLoading}
            />
        </div>

        {type === 'Couple' && (
            <div className="space-y-3 animate-in fade-in slide-in-from-top-1">
                <Label>이름 (파트너 2)</Label>
                <Input 
                    placeholder="두번째 파트너 이름" 
                    value={name2}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName2(e.target.value)}
                    disabled={disabled || isLoading}
                />
            </div>
        )}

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
            {isLoading ? "Adding..." : "추가"}
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={handleRollback}
            disabled={disabled || isLoading}
            title="Undo Last"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
