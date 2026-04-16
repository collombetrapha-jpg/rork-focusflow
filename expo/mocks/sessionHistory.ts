export type SessionCategory = 'work' | 'study' | 'personal' | 'creative';

export interface FocusSession {
  id: string;
  date: string;
  startHour: number;
  duration: number;
  category: SessionCategory;
  completed: boolean;
  taskTitle: string;
}

export interface WeeklyGoal {
  id: string;
  title: string;
  completed: boolean;
}

export const CATEGORY_LABELS: Record<SessionCategory, string> = {
  work: 'Travail',
  study: 'Études',
  personal: 'Personnel',
  creative: 'Créatif',
};

export const CATEGORY_COLORS: Record<SessionCategory, string> = {
  work: '#2DD4BF',
  study: '#818CF8',
  personal: '#F59E0B',
  creative: '#F472B6',
};

function generateDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
}

export const MOCK_SESSIONS: FocusSession[] = [
  { id: 's1', date: generateDate(0), startHour: 9, duration: 25, category: 'work', completed: true, taskTitle: 'Rédaction de rapport' },
  { id: 's2', date: generateDate(0), startHour: 10, duration: 20, category: 'work', completed: true, taskTitle: 'Analyse de données' },
  { id: 's3', date: generateDate(0), startHour: 14, duration: 15, category: 'study', completed: false, taskTitle: 'Révision chapitre 5' },
  { id: 's4', date: generateDate(1), startHour: 8, duration: 25, category: 'work', completed: true, taskTitle: 'Email et planification' },
  { id: 's5', date: generateDate(1), startHour: 9, duration: 25, category: 'work', completed: true, taskTitle: 'Code feature auth' },
  { id: 's6', date: generateDate(1), startHour: 11, duration: 20, category: 'study', completed: true, taskTitle: 'Cours de machine learning' },
  { id: 's7', date: generateDate(1), startHour: 15, duration: 15, category: 'creative', completed: true, taskTitle: 'Maquette UI' },
  { id: 's8', date: generateDate(2), startHour: 7, duration: 25, category: 'personal', completed: true, taskTitle: 'Méditation guidée' },
  { id: 's9', date: generateDate(2), startHour: 9, duration: 25, category: 'work', completed: true, taskTitle: 'Sprint planning' },
  { id: 's10', date: generateDate(2), startHour: 14, duration: 20, category: 'work', completed: true, taskTitle: 'Review de code' },
  { id: 's11', date: generateDate(2), startHour: 16, duration: 10, category: 'study', completed: false, taskTitle: 'Lecture article' },
  { id: 's12', date: generateDate(3), startHour: 9, duration: 25, category: 'work', completed: true, taskTitle: 'Développement API' },
  { id: 's13', date: generateDate(3), startHour: 10, duration: 25, category: 'work', completed: true, taskTitle: 'Tests unitaires' },
  { id: 's14', date: generateDate(3), startHour: 14, duration: 20, category: 'creative', completed: true, taskTitle: 'Design système' },
  { id: 's15', date: generateDate(3), startHour: 17, duration: 15, category: 'personal', completed: false, taskTitle: 'Journal de bord' },
  { id: 's16', date: generateDate(4), startHour: 8, duration: 25, category: 'study', completed: true, taskTitle: 'Cours React Native' },
  { id: 's17', date: generateDate(4), startHour: 10, duration: 25, category: 'work', completed: true, taskTitle: 'Intégration frontend' },
  { id: 's18', date: generateDate(4), startHour: 11, duration: 20, category: 'work', completed: true, taskTitle: 'Déploiement staging' },
  { id: 's19', date: generateDate(5), startHour: 9, duration: 25, category: 'work', completed: true, taskTitle: 'Architecture backend' },
  { id: 's20', date: generateDate(5), startHour: 14, duration: 20, category: 'creative', completed: true, taskTitle: 'Brainstorming produit' },
  { id: 's21', date: generateDate(5), startHour: 16, duration: 15, category: 'personal', completed: true, taskTitle: 'Lecture livre' },
  { id: 's22', date: generateDate(6), startHour: 10, duration: 25, category: 'study', completed: true, taskTitle: 'Formation TypeScript' },
  { id: 's23', date: generateDate(6), startHour: 11, duration: 20, category: 'work', completed: true, taskTitle: 'Bug fixes' },
  { id: 's24', date: generateDate(7), startHour: 9, duration: 25, category: 'work', completed: true, taskTitle: 'Réunion de lancement' },
  { id: 's25', date: generateDate(7), startHour: 10, duration: 25, category: 'work', completed: true, taskTitle: 'Documentation API' },
  { id: 's26', date: generateDate(7), startHour: 15, duration: 20, category: 'creative', completed: true, taskTitle: 'Prototype mobile' },
  { id: 's27', date: generateDate(8), startHour: 8, duration: 25, category: 'work', completed: true, taskTitle: 'Code review' },
  { id: 's28', date: generateDate(8), startHour: 14, duration: 15, category: 'study', completed: false, taskTitle: 'Algorithmes' },
  { id: 's29', date: generateDate(9), startHour: 9, duration: 25, category: 'work', completed: true, taskTitle: 'Feature login' },
  { id: 's30', date: generateDate(9), startHour: 11, duration: 20, category: 'personal', completed: true, taskTitle: 'Yoga focus' },
  { id: 's31', date: generateDate(10), startHour: 10, duration: 25, category: 'work', completed: true, taskTitle: 'Migration base' },
  { id: 's32', date: generateDate(10), startHour: 14, duration: 25, category: 'study', completed: true, taskTitle: 'Cours avancé' },
  { id: 's33', date: generateDate(11), startHour: 9, duration: 20, category: 'creative', completed: true, taskTitle: 'Illustration' },
  { id: 's34', date: generateDate(12), startHour: 8, duration: 25, category: 'work', completed: true, taskTitle: 'Optimisation SQL' },
  { id: 's35', date: generateDate(12), startHour: 10, duration: 25, category: 'work', completed: true, taskTitle: 'Monitoring setup' },
  { id: 's36', date: generateDate(13), startHour: 9, duration: 20, category: 'study', completed: true, taskTitle: 'Recherche IA' },
  { id: 's37', date: generateDate(13), startHour: 15, duration: 15, category: 'personal', completed: true, taskTitle: 'Écriture créative' },
  { id: 's38', date: generateDate(14), startHour: 10, duration: 25, category: 'work', completed: true, taskTitle: 'Sprint review' },
  { id: 's39', date: generateDate(15), startHour: 9, duration: 25, category: 'work', completed: true, taskTitle: 'Refactoring' },
  { id: 's40', date: generateDate(15), startHour: 14, duration: 20, category: 'creative', completed: true, taskTitle: 'Peinture digitale' },
  { id: 's41', date: generateDate(16), startHour: 8, duration: 25, category: 'study', completed: true, taskTitle: 'Maths avancées' },
  { id: 's42', date: generateDate(17), startHour: 9, duration: 25, category: 'work', completed: true, taskTitle: 'CI/CD pipeline' },
  { id: 's43', date: generateDate(18), startHour: 10, duration: 20, category: 'personal', completed: true, taskTitle: 'Méditation' },
  { id: 's44', date: generateDate(19), startHour: 9, duration: 25, category: 'work', completed: true, taskTitle: 'Architecture microservices' },
  { id: 's45', date: generateDate(19), startHour: 11, duration: 25, category: 'work', completed: true, taskTitle: 'Code feature' },
  { id: 's46', date: generateDate(20), startHour: 14, duration: 20, category: 'creative', completed: true, taskTitle: 'Motion design' },
  { id: 's47', date: generateDate(21), startHour: 9, duration: 25, category: 'work', completed: true, taskTitle: 'Planning Q2' },
  { id: 's48', date: generateDate(22), startHour: 10, duration: 20, category: 'study', completed: true, taskTitle: 'Cours UX' },
  { id: 's49', date: generateDate(23), startHour: 9, duration: 25, category: 'work', completed: true, taskTitle: 'Présentation client' },
  { id: 's50', date: generateDate(24), startHour: 8, duration: 25, category: 'personal', completed: true, taskTitle: 'Journaling' },
  { id: 's51', date: generateDate(25), startHour: 9, duration: 20, category: 'work', completed: true, taskTitle: 'Review PR' },
  { id: 's52', date: generateDate(26), startHour: 10, duration: 25, category: 'creative', completed: true, taskTitle: 'Logo design' },
  { id: 's53', date: generateDate(27), startHour: 9, duration: 25, category: 'work', completed: true, taskTitle: 'Database design' },
  { id: 's54', date: generateDate(28), startHour: 14, duration: 20, category: 'study', completed: true, taskTitle: 'Formation DevOps' },
  { id: 's55', date: generateDate(29), startHour: 9, duration: 25, category: 'work', completed: true, taskTitle: 'Sprint début' },
];

export const MOCK_WEEKLY_GOALS: WeeklyGoal[] = [
  { id: 'wg1', title: 'Terminer le rapport de stage', completed: false },
  { id: 'wg2', title: 'Compléter 10 sessions de focus', completed: true },
  { id: 'wg3', title: 'Réviser le chapitre 5 et 6', completed: false },
  { id: 'wg4', title: 'Finaliser le design mobile', completed: false },
];

export const AMBIENT_SOUNDS = [
  { id: 'lofi', name: 'Lo-Fi', icon: '🎵', color: '#818CF8' },
  { id: 'rain', name: 'Pluie', icon: '🌧️', color: '#60A5FA' },
  { id: 'alpha', name: 'Ondes Alpha', icon: '🧠', color: '#2DD4BF' },
  { id: 'jazz', name: 'Deep Work Jazz', icon: '🎷', color: '#F59E0B' },
  { id: 'white', name: 'Bruit Blanc', icon: '☁️', color: '#94A3B8' },
  { id: 'forest', name: 'Forêt', icon: '🌲', color: '#22C55E' },
] as const;

export type AmbientSoundId = typeof AMBIENT_SOUNDS[number]['id'];
