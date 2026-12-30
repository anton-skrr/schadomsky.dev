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
    'Ich studiere Informatik im Bachelor an der Universität Paderborn und betreue dort aktuell eine Übungsgruppe in Datenstrukturen und Algorithmen. Vorher war ich als Werkstudent bei dSPACE (Bilddaten & Python-Pipelines) und Coding Giants. Neben dem Studium baue ich vor allem Mobile-Apps und kleine 3D-Spiele — von Flutter und SwiftUI bis Unity und Godot.',
};
