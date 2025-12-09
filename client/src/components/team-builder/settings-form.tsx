import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MockApi } from "@/lib/mock-api";
import { useToast } from "@/hooks/use-toast";
import { Settings } from "lucide-react";
import { Settings as SettingsType } from "@/lib/types";

const formSchema = z.object({
  totalParticipants: z.coerce.number().min(2, "Must be at least 2 people"),
  numberOfTeams: z.coerce.number().min(2, "Must be at least 2 teams"),
});

interface SettingsFormProps {
  onSettingsSaved: (settings: SettingsType) => void;
}

export function SettingsForm({ onSettingsSaved }: SettingsFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      totalParticipants: 0,
      numberOfTeams: 0,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (confirm("Are you sure you want to save these settings? This will reset current teams.")) {
      setIsLoading(true);
      try {
        await MockApi.saveSettings(values);
        onSettingsSaved(values);
        toast({
          title: "Settings Saved",
          description: `Configured for ${values.totalParticipants} people in ${values.numberOfTeams} teams.`,
        });
      } catch (error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to save settings.",
        });
      } finally {
        setIsLoading(false);
      }
    }
  }

  return (
    <Card className="shadow-sm border-l-4 border-l-blue-500">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Settings className="w-5 h-5 text-blue-500" />
          Event Configuration
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="totalParticipants"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total People</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="numberOfTeams"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Teams Count</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Saving..." : "Save Configuration"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
