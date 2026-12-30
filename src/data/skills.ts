export interface SkillCategory {
  id: string;
  title: string;
  subtitle: string;
  items: string[];
}

export const skillCategories: SkillCategory[] = [
  {
    id: 'languages',
    title: 'Programmiersprachen',
    subtitle: 'Vom System-Backend bis zur Mobile- & Game-Logik',
    items: [
      'Python',
      'C#',
      'Dart',
      'Swift',
      'Kotlin',
      'Java',
      'GDScript',
      'TypeScript / JS',
      'SQL',
    ],
  },
  {
    id: 'mobile-games',
    title: 'Mobile, Game & 3D',
    subtitle: 'Native Apps, Cross-Platform & interaktive Echtzeit-Grafik',
    items: [
      'Unity 6 (URP / XR)',
      'Flutter',
      'Godot 4',
      'SwiftUI',
      'Jetpack Compose',
      'GLSL / Shader',
    ],
  },
  {
    id: 'data-ai',
    title: 'Daten, KI & Backend',
    subtitle: 'ML-Experimente, Sensor-/Bilddaten & schlanke APIs',
    items: [
      'Machine Learning / CNNs',
      'Bilddaten-Analyse & Annotation',
      'REST-APIs',
      'SQLite',
      'NumPy',
      'Geodaten / MapKit',
    ],
  },
  {
    id: 'engineering',
    title: 'Engineering & Tools',
    subtitle: 'Strukturierte Workflows, Build-Systeme & Qualitätssicherung',
    items: [
      'Git & GitHub',
      'Docker',
      'Maven',
      'Xcode / Android Studio',
      'Linux / macOS CLI',
      'Testing',
    ],
  },
];
