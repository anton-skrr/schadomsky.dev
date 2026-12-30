export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  type: 'it' | 'other';
  highlights?: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  period: string;
  url: string;
  note?: string;
}

export interface LanguageItem {
  name: string;
  levelLabel: string;
  details: string;
  percent: number;
}

export interface DigitalSkillItem {
  name: string;
  tier: 'Mittelstufe' | 'Fortgeschritten';
  level: number;
  maxLevel: number;
}

export const experienceIt: ExperienceItem[] = [
  {
    id: 'upb-dua-tutor',
    role: 'Werkstudent / Tutor — Datenstrukturen und Algorithmen (DuA)',
    company:
      'Universität Paderborn · FG Theory of Distributed Systems (Prof. Dr. Christian Scheideler)',
    location: 'Paderborn',
    period: '10/2026 – Aktuell (WiSe 2026/27)',
    type: 'it',
    highlights: [
      'Leitung und Durchführung einer eigenen Übungsgruppe im Bachelor-Modul „Datenstrukturen und Algorithmen“ (DuA)',
      'Vermittlung von Entwurfs- und Analysemethoden effizienter Algorithmen und Datenstrukturen (Sortierverfahren, dynamische Datenstrukturen, Graphenalgorithmen)',
      'Korrektur und Besprechung von Übungsaufgaben sowie fachliche Betreuung von Informatik-Studierenden',
    ],
  },
  {
    id: 'coding-giants',
    role: 'Werkstudent — Online-Programmierkurse',
    company: 'Coding Giants Germany GmbH',
    location: 'Deutschland (Remote)',
    period: '12/2025 – 05/2026',
    type: 'it',
    highlights: [
      'Leitung & Durchführung von Online-Programmierkursen für 6–18-jährige Kinder und Jugendliche',
      'Altersgerechte Vermittlung von IT- und Programmierinhalten',
      'Individuelle Betreuung der Teilnehmenden sowie Unterstützung bei kreativen Coding-Projekten',
    ],
  },
  {
    id: 'dspace',
    role: 'Werkstudent — Bilddaten & Python-Pipelines',
    company: 'dSPACE SE & Co. KG',
    location: 'Paderborn',
    period: '05/2023 – 04/2025',
    type: 'it',
    highlights: [
      'Sichtung und Analyse der von den Kameras des dSPACE Sensorcars erfassten Bilddaten',
      'Identifikation und Dokumentation relevanter Szenarien und Ereignisse innerhalb dieser Bilddaten',
      'Überprüfung bestehender Annotationen auf Genauigkeit & Vollständigkeit sowie Korrektur nach Richtlinien',
      'Erstellung von Visualisierungen zur Darstellung der Datenverteilung',
      'Extraktion und Vorverarbeitung relevanter Straßenszenen aus Drohnenflugdaten mittels Python',
    ],
  },
  {
    id: 'sn-ag',
    role: 'Schülerpraktikant',
    company: 'S&N AG',
    location: 'Paderborn',
    period: '01/2020',
    type: 'it',
    highlights: [
      'Praktischer Einblick in professionelle Softwareentwicklung und IT-Projektarbeit',
    ],
  },
];

export const experienceOther: ExperienceItem[] = [
  {
    id: '2p-media',
    role: 'Aushilfe',
    company: '2p Media GmbH / Residenz Club',
    location: 'Paderborn',
    period: '09/2022 – 04/2023',
    type: 'other',
  },
  {
    id: 'famcom',
    role: 'Aushilfe',
    company: 'FamCom Verbrauchermärkte GmbH & Co. KG',
    location: 'Altenbeken',
    period: '04/2022 – 08/2022',
    type: 'other',
  },
  {
    id: 'gvo',
    role: 'Aushilfe',
    company: 'GVO Professional GmbH Deutschland',
    location: 'Bielefeld',
    period: '12/2021 – 04/2022',
    type: 'other',
  },
  {
    id: 'panorama',
    role: 'Aushilfe',
    company: 'Panorama Vertriebs- und Service GmbH',
    location: 'Altenbeken',
    period: '03/2020 – 04/2020',
    type: 'other',
  },
];

export const education: EducationItem[] = [
  {
    id: 'upb',
    degree: 'Informatik (Bachelor of Science)',
    institution: 'Universität Paderborn',
    location: 'Paderborn',
    period: '10/2022 – Aktuell',
    url: 'https://uni-paderborn.de/',
    note: 'Studium der Informatik mit Fokus auf Algorithmen & Datenstrukturen, Softwaretechnik (u. a. SWTPra) sowie datengetriebene Anwendungen.',
  },
  {
    id: 'theodorianum',
    degree: 'Allgemeine Hochschulreife (Abitur)',
    institution: 'Gymnasium Theodorianum Paderborn',
    location: 'Paderborn',
    period: '08/2014 – 06/2022',
    url: 'https://www.theodorianum.de/',
    note: 'Teilnahme am Projektkurs Informatik (ProDaBi in Kooperation mit der Universität Paderborn) mit Entwicklung der KI-Web-App Parkplex.',
  },
];

export const languages: LanguageItem[] = [
  {
    name: 'Deutsch',
    levelLabel: 'Muttersprache',
    details: 'Fließend in Wort und Schrift',
    percent: 100,
  },
  {
    name: 'Englisch',
    levelLabel: 'C1 / B2',
    details: 'Hören, Lesen & Schreiben: C1 · Sprechen: B2',
    percent: 82,
  },
  {
    name: 'Französisch',
    levelLabel: 'A2 / A1',
    details: 'Hören & Lesen: A2 · Sprechen & Schreiben: A1',
    percent: 32,
  },
  {
    name: 'Spanisch',
    levelLabel: 'A2 / A1',
    details: 'Hören & Lesen: A2 · Sprechen & Schreiben: A1',
    percent: 32,
  },
];

export const digitalSkills: DigitalSkillItem[] = [
  { name: 'Erstellung digitaler Inhalte', tier: 'Fortgeschritten', level: 6, maxLevel: 6 },
  { name: 'Sicherheit', tier: 'Fortgeschritten', level: 6, maxLevel: 6 },
  { name: 'Kommunikation & Kooperation', tier: 'Fortgeschritten', level: 5, maxLevel: 6 },
  { name: 'Informations- & Datenkompetenz', tier: 'Mittelstufe', level: 4, maxLevel: 6 },
  { name: 'Problemlösung', tier: 'Mittelstufe', level: 4, maxLevel: 6 },
];
