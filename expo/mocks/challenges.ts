export interface Challenge {
  id: string;
  title: string;
  description: string;
  duration: string;
  emoji: string;
  participants: number;
  isLive: boolean;
  countdown?: string;
  category: 'productivity' | 'wellness' | 'routine' | 'mindfulness';
  tasks: string[];
  joined: boolean;
}

export const MOCK_CHALLENGES: Challenge[] = [
  {
    id: 'ch_1',
    title: 'Moins de désordre',
    description: 'Rangez un espace de votre maison chaque jour pendant 7 jours',
    duration: '7 jours',
    emoji: '🧹',
    participants: 1135,
    isLive: true,
    countdown: '08:04:12',
    category: 'routine',
    tasks: [
      'Ranger votre bureau',
      'Trier vos emails',
      'Organiser un tiroir',
      'Nettoyer votre écran',
      'Classer vos fichiers',
      'Faire le tri dans vos apps',
      'Organiser votre sac',
    ],
    joined: false,
  },
  {
    id: 'ch_2',
    title: 'Matinée agréable',
    description: 'Créez une routine matinale de 30 minutes sans écran',
    duration: '7 jours',
    emoji: '🌅',
    participants: 19759,
    isLive: false,
    category: 'wellness',
    tasks: [
      'Méditation 5 min',
      'Étirements 10 min',
      'Journaling 10 min',
      'Petit-déjeuner sain',
      'Pas de téléphone avant 8h',
      'Lecture 15 min',
      'Gratitude journal',
    ],
    joined: false,
  },
  {
    id: 'ch_3',
    title: 'Routine du coucher',
    description: 'Instaurez un rituel de coucher pour mieux dormir',
    duration: '7 jours',
    emoji: '🌙',
    participants: 8432,
    isLive: false,
    category: 'wellness',
    tasks: [
      'Mode avion à 22h',
      'Lecture 20 min',
      'Tisane relaxante',
      'Étirements doux',
      'Méditation du soir',
      'Bilan de la journée',
      'Préparation du lendemain',
    ],
    joined: false,
  },
  {
    id: 'ch_4',
    title: 'Deep Work Sprint',
    description: '3 sessions de focus intense par jour pendant 5 jours',
    duration: '5 jours',
    emoji: '🧠',
    participants: 4521,
    isLive: false,
    category: 'productivity',
    tasks: [
      'Session matin 25 min',
      'Session midi 25 min',
      'Session après-midi 25 min',
      'Bilan quotidien',
      'Pas de réseaux sociaux',
    ],
    joined: false,
  },
  {
    id: 'ch_5',
    title: 'Pleine conscience',
    description: 'Pratiquez 10 minutes de méditation chaque jour',
    duration: '14 jours',
    emoji: '🧘',
    participants: 12890,
    isLive: false,
    category: 'mindfulness',
    tasks: [
      'Méditation guidée',
      'Respiration consciente',
      'Scan corporel',
      'Marche méditative',
      'Gratitude',
      'Visualisation',
      'Méditation libre',
    ],
    joined: false,
  },
  {
    id: 'ch_6',
    title: 'Zéro distraction',
    description: 'Désactivez toutes les notifications non essentielles',
    duration: '3 jours',
    emoji: '🔕',
    participants: 6234,
    isLive: true,
    countdown: '12:30:45',
    category: 'productivity',
    tasks: [
      'Audit des notifications',
      'Mode concentration activé',
      'Temps d\'écran réduit',
    ],
    joined: false,
  },
];
