import { Participant, Team } from '@shared/schema';

export function generateTeams(participants: Participant[], numberOfTeams: number): Team[] {
  const teams: Team[] = Array.from({ length: numberOfTeams }, (_, i) => ({
    id: i + 1,
    members: [],
    stats: { male: 0, female: 0, total: 0 }
  }));

  const addToTeam = (teamIndex: number, p: Participant) => {
    teams[teamIndex].members.push(p);
    teams[teamIndex].stats.total++;
    if (p.gender === 'Male') teams[teamIndex].stats.male++;
    else if (p.gender === 'Female') teams[teamIndex].stats.female++;
  };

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
        solos.push(p);
        processedIds.add(p.id);
      }
    } else {
      solos.push(p);
      processedIds.add(p.id);
    }
  }

  // Distribute couples randomly
  const shuffledCouples = [...couples].sort(() => Math.random() - 0.5);
  shuffledCouples.forEach((couple, index) => {
    const teamIndex = index % numberOfTeams;
    couple.forEach(p => addToTeam(teamIndex, p));
  });

  // Distribute solos
  const soloMales = solos.filter(p => p.gender === 'Male').sort(() => Math.random() - 0.5);
  const soloFemales = solos.filter(p => p.gender === 'Female').sort(() => Math.random() - 0.5);

  const distribute = (pool: Participant[], gender: 'Male' | 'Female') => {
    for (const p of pool) {
      let bestTeam = teams[0];
      let minGenderCount = teams[0].stats[gender === 'Male' ? 'male' : 'female'];

      for (let i = 1; i < teams.length; i++) {
        const team = teams[i];
        const count = team.stats[gender === 'Male' ? 'male' : 'female'];
        
        if (count < minGenderCount) {
          minGenderCount = count;
          bestTeam = team;
        } else if (count === minGenderCount) {
          if (team.stats.total < bestTeam.stats.total) {
            bestTeam = team;
          }
        }
      }
      const index = teams.indexOf(bestTeam);
      addToTeam(index, p);
    }
  };

  distribute(soloMales, 'Male');
  distribute(soloFemales, 'Female');

  return teams;
}
