export interface ProfileData {
  name: string;
  firstName: string;
  handle: string;
  role: string;
  badge: string;
  location: string;
  domain: string;
  websiteUrl: string;
  /**
   * Hinweis für das Impressum (§ 5 DDG).
   * Bewusst ohne private Straßenanschrift im Repository — bei Impressumspflicht
   * hier bei Bedarf eine ladungsfähige Anschrift ergänzen.
   */
  legalAddressNote: string;
  email: string;
  githubUrl: string;
  githubHandle: string;
  university: string;
  universityUrl: string;
  avatarUrl: string;
  summary: string;
  heroMetrics: { value: string; label: string }[];
  availability: string;
}

export const profile: ProfileData = {
  name: 'Anton Schadomsky',
  firstName: 'Anton',
  handle: '~/anton',
  role: 'Informatikstudent (B.Sc.) & Softwareentwickler',
  badge: 'Informatik B.Sc. · Universität Paderborn',
  location: 'Paderborn, Deutschland',
  domain: 'schadomsky.dev',
  websiteUrl: 'https://schadomsky.dev',
  legalAddressNote: 'Paderborn, Deutschland',
  email: 'schadomsky.anton@gmail.com',
  githubUrl: 'https://github.com/anton-skrr',
  githubHandle: 'anton-skrr',
  university: 'Universität Paderborn',
  universityUrl: 'https://uni-paderborn.de/',
  avatarUrl: '/anton-avatar.jpg',
  summary:
    'Leidenschaftlicher Informatikstudent und Tutor für Datenstrukturen & Algorithmen an der Universität Paderborn mit Praxiserfahrung in Bilddaten-Analyse & Python-Pipelines (dSPACE), Programmierlehre (Coding Giants) sowie eigenen Full-Stack-, Mobile-, Game- und KI-Projekten.',
  heroMetrics: [
    { value: '9', label: 'Projekte' },
    { value: 'iOS · Android · 3D · Web', label: 'Plattformen' },
    { value: '2+ Jahre', label: 'Werkstudent' },
  ],
  availability: 'Offen für spannende Projekte & Austausch',
};
