import { Participant, Team, Settings } from './types';

export function generateTeams(participants: Participant[], numberOfTeams: number): Team[] {
  // Initialize teams
  const teams: Team[] = Array.from({ length: numberOfTeams }, (_, i) => ({
    id: i + 1,
    members: [],
    stats: { male: 0, female: 0, total: 0 }
  }));

  // Helper to add member to team
  const addToTeam = (teamIndex: number, p: Participant) => {
    teams[teamIndex].members.push(p);
    teams[teamIndex].stats.total++;
    if (p.type === 'Couple') {
        // Couples are mixed gender usually, or we assume one M one F for simplicity unless specified otherwise?
        // The prompt says "Couple" type, implies a pair.
        // Usually couples in these contexts are Male+Female, but let's handle them as specific logic.
        // The prompt says "Solo: Gender ...". Couple doesn't specify gender structure.
        // Let's assume a Couple entry represents TWO people (Male + Female) or just a unit?
        // "B. POST /api/participant ... type: 'Solo' | 'Couple', gender?: 'Male' | 'Female'"
        // If type is Couple, gender might be ignored or it implies the 'primary' contact?
        // Actually, usually "Couple" implies 2 people.
        // Let's assume a "Couple" entry in the participant list is actually treated as 2 people or a single unit that counts as 2?
        // "result: ... current number of participants..."
        // If I add a couple, does it count as 1 or 2?
        // Let's assume 1 "Participant" entity = 1 person.
        // A Couple would be 2 Participant entities linked?
        // OR a Couple is a single entity representing 2 people?
        // Prompt says: "Solo... gender...". Couple... no gender specified?
        // Re-reading: "Solo: Gender...". "Couple" -> implies standard M/F pair?
        // Let's assume for this mock that a "Couple" entry is a single object that represents a pair,
        // OR the user adds 2 entries.
        // "Couples prioritized... distribute randomly to teams".
        // If I add a "Couple", it probably adds 2 people to the list?
        // Let's go with: A "Couple" add action adds 2 participants (Male + Female) linked together.
        // Wait, "POST /api/participant ... type: 'Couple'".
        // This likely creates a linked pair.

        // Logic below assumes 'participants' list contains individual people.
        if (p.gender === 'Male') teams[teamIndex].stats.male++;
        else if (p.gender === 'Female') teams[teamIndex].stats.female++;
    } else {
        if (p.gender === 'Male') teams[teamIndex].stats.male++;
        else if (p.gender === 'Female') teams[teamIndex].stats.female++;
    }
  };

  // 1. Separate Couples and Solos
  // We need to identify couples.
  // Assumption: Couples are identified by having a partnerId or a specific group ID.
  // For this implementation, let's assume the 'participants' input is a flat list of individuals.
  // We need to group them first.
  
  const couples: Participant[][] = [];
  const processedIds = new Set<number>();
  const solos: Participant[] = [];

  for (const p of participants) {
    if (processedIds.has(p.id)) continue;

    if (p.type === 'Couple' && p.partnerId) {
      const partner = participants.find(part => part.id === p.partnerId);
      if (partner) {
        couples.push([p, partner]);
        processedIds.add(p.id);
        processedIds.add(partner.id);
      } else {
        // Partner missing? Treat as solo?
        solos.push(p);
        processedIds.add(p.id);
      }
    } else {
      solos.push(p);
      processedIds.add(p.id);
    }
  }

  // 2. Distribute Couples Randomly
  // Shuffle couples
  const shuffledCouples = [...couples].sort(() => Math.random() - 0.5);
  
  shuffledCouples.forEach((couple, index) => {
    const teamIndex = index % numberOfTeams; // Simple round robin for couples to ensure even spread
    couple.forEach(p => addToTeam(teamIndex, p));
  });

  // 3. Distribute Solos
  const soloMales = solos.filter(p => p.gender === 'Male').sort(() => Math.random() - 0.5);
  const soloFemales = solos.filter(p => p.gender === 'Female').sort(() => Math.random() - 0.5);

  // 4. Greedy Distribution
  // Target: Balance gender per team.
  // We fill the "most needy" team first.

  const distribute = (pool: Participant[], gender: 'Male' | 'Female') => {
    for (const p of pool) {
      // Find team with lowest count of this gender
      // If tie, pick lowest total members
      let bestTeam = teams[0];
      let minGenderCount = teams[0].stats[gender === 'Male' ? 'male' : 'female'];

      for (let i = 1; i < teams.length; i++) {
        const team = teams[i];
        const count = team.stats[gender === 'Male' ? 'male' : 'female'];
        
        if (count < minGenderCount) {
          minGenderCount = count;
          bestTeam = team;
        } else if (count === minGenderCount) {
          // Tie-breaker: total members
          if (team.stats.total < bestTeam.stats.total) {
             bestTeam = team;
          }
        }
      }
      // Add to best team (by index)
      const index = teams.indexOf(bestTeam);
      addToTeam(index, p);
    }
  };

  distribute(soloMales, 'Male');
  distribute(soloFemales, 'Female');

  return teams;
}
