export interface Program {
  id: string;
  title: string;
  description: string;
  duration: string;
  days: number;
  category: 'productivity' | 'skills' | 'health' | 'mindfulness';
  color: string;
  emoji: string;
  modules: ProgramModule[];
  enrolled: boolean;
  progress: number;
}

export interface ProgramModule {
  id: string;
  day: number;
  title: string;
  description: string;
  duration: number;
  completed: boolean;
}

export const MOCK_PROGRAMS: Program[] = [
  {
    id: 'prog_1',
    title: 'Booster sa productivité',
    description: 'Apprenez les techniques des top performers pour maximiser votre rendement quotidien',
    duration: '15 jours',
    days: 15,
    category: 'productivity',
    color: '#2DD4BF',
    emoji: '🚀',
    enrolled: false,
    progress: 0,
    modules: [
      { id: 'p1_m1', day: 1, title: 'La règle des 2 minutes', description: 'Si une tâche prend moins de 2 minutes, faites-la immédiatement', duration: 15, completed: false },
      { id: 'p1_m2', day: 2, title: 'Time blocking', description: 'Planifiez chaque heure de votre journée', duration: 20, completed: false },
      { id: 'p1_m3', day: 3, title: 'La matrice Eisenhower', description: 'Priorisez urgent vs important', duration: 15, completed: false },
      { id: 'p1_m4', day: 4, title: 'Deep Work rituel', description: 'Créez votre rituel de concentration', duration: 25, completed: false },
      { id: 'p1_m5', day: 5, title: 'Éliminer les distractions', description: 'Audit de vos sources de distraction', duration: 20, completed: false },
    ],
  },
  {
    id: 'prog_2',
    title: 'Acquérir une nouvelle compétence',
    description: 'Méthode structurée pour apprendre n\'importe quelle compétence en 15 jours',
    duration: '15 jours',
    days: 15,
    category: 'skills',
    color: '#818CF8',
    emoji: '💡',
    enrolled: false,
    progress: 0,
    modules: [
      { id: 'p2_m1', day: 1, title: 'Définir l\'objectif', description: 'Clarifiez ce que vous voulez apprendre', duration: 15, completed: false },
      { id: 'p2_m2', day: 2, title: 'Décomposer en sous-compétences', description: 'Identifiez les blocs fondamentaux', duration: 20, completed: false },
      { id: 'p2_m3', day: 3, title: 'Trouver les ressources', description: 'Sélectionnez les meilleures sources d\'apprentissage', duration: 15, completed: false },
      { id: 'p2_m4', day: 4, title: 'Pratique délibérée', description: 'Concentrez-vous sur vos points faibles', duration: 25, completed: false },
      { id: 'p2_m5', day: 5, title: 'Feedback et ajustement', description: 'Mesurez vos progrès et adaptez', duration: 20, completed: false },
    ],
  },
  {
    id: 'prog_3',
    title: 'Habitudes plus saines',
    description: 'Transformez votre quotidien avec des micro-habitudes scientifiquement prouvées',
    duration: '15 jours',
    days: 15,
    category: 'health',
    color: '#F472B6',
    emoji: '❤️',
    enrolled: false,
    progress: 0,
    modules: [
      { id: 'p3_m1', day: 1, title: 'Audit de vos habitudes', description: 'Identifiez vos habitudes actuelles', duration: 15, completed: false },
      { id: 'p3_m2', day: 2, title: 'Le pouvoir du petit', description: 'Commencez par des micro-changements', duration: 15, completed: false },
      { id: 'p3_m3', day: 3, title: 'Ancrage d\'habitude', description: 'Liez une nouvelle habitude à une existante', duration: 20, completed: false },
      { id: 'p3_m4', day: 4, title: 'Environnement optimal', description: 'Modifiez votre environnement pour faciliter les bonnes habitudes', duration: 20, completed: false },
      { id: 'p3_m5', day: 5, title: 'Tracker de progrès', description: 'Mesurez et célébrez vos avancées', duration: 15, completed: false },
    ],
  },
  {
    id: 'prog_4',
    title: 'Santé mentale',
    description: 'Prenez soin de votre esprit avec des exercices quotidiens de bien-être mental',
    duration: '15 jours',
    days: 15,
    category: 'mindfulness',
    color: '#F59E0B',
    emoji: '🌿',
    enrolled: false,
    progress: 0,
    modules: [
      { id: 'p4_m1', day: 1, title: 'Respiration 4-7-8', description: 'Technique de respiration pour calmer l\'anxiété', duration: 10, completed: false },
      { id: 'p4_m2', day: 2, title: 'Journaling émotionnel', description: 'Écrivez vos pensées et émotions', duration: 15, completed: false },
      { id: 'p4_m3', day: 3, title: 'Limites numériques', description: 'Réduisez votre temps d\'écran consciemment', duration: 20, completed: false },
      { id: 'p4_m4', day: 4, title: 'Gratitude active', description: 'Pratiquez la gratitude de façon concrète', duration: 15, completed: false },
      { id: 'p4_m5', day: 5, title: 'Déconnexion sociale', description: 'Cultivez vos relations en personne', duration: 20, completed: false },
    ],
  },
];
