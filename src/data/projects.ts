export type ProjectCategory =
  | 'Alle'
  | 'Mobile & Apps'
  | 'Games & 3D/VR'
  | 'KI & Daten'
  | 'Web & Uni';

export type ProjectSource = 'Eigenprojekt' | 'Projektkurs & Presse' | 'Uni Paderborn';

export interface ProjectLink {
  label: string;
  url: string;
  type: 'github' | 'press' | 'web';
}

export interface ProjectCollaborator {
  name: string;
  url?: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  category: Exclude<ProjectCategory, 'Alle'>;
  source: ProjectSource;
  year: string;
  featured: boolean;
  imageUrl?: string;
  imageAlt?: string;
  collaborators?: ProjectCollaborator[];
  summary: string;
  highlights: string[];
  architecture: string;
  techStack: string[];
  links: ProjectLink[];
}

export const projectCategories: ProjectCategory[] = [
  'Alle',
  'Mobile & Apps',
  'Games & 3D/VR',
  'KI & Daten',
  'Web & Uni',
];

export const projects: Project[] = [
  {
    id: 'geoverse',
    slug: 'geoverse',
    title: 'GEOVERSE',
    tagline: 'Geografie-Plattform mit 3D-Globus, 360°-Straßenmodus & Hide and Seek',
    category: 'Mobile & Apps',
    source: 'Eigenprojekt',
    year: '2026',
    featured: true,
    summary:
      'Geografie-Spieleplattform für Web, iOS und Android — direkt kostenlos im Browser spielbar unter geoverse.icu (ohne Anmeldung oder Download). Läuft offline auf gebündelten Vektorkarten mit eigener Pure-Dart-Engine sowie online über einen eigenen Server mit Räumen, Rangliste und Schulmodus.',
    highlights: [
      'Monorepo aus `geoverse_engine` (Pure Dart), `geoverse_server` (Online-Räume mit Live-Spieler- & Warteschlangen-Anzeige, Rangliste, Schulmodus & Web-Auslieferung) und Flutter-App in 5 Sprachen (DE, EN, FR, ES, RU)',
      'Street-Modus (272 Startpunkte in 39 Ländern) und Online-Hide-&-Seek in 3D-Stadtmodellen mit 360°-Bildern (Strasbourg, Lyon, Nantes, Grenoble, Tours), Papierflieger-Mechanik & Zuschauermodus',
      '3D-Globus mit Themenkarten, 8 Lehrplan-Themen im Schulmodus, Lernlektionen mit Spaced Repetition, ausführlichen Länderseiten sowie Profilen mit Sync-Code (und optionalem Google-/Apple-Login im Web)',
      'Zahlreiche Modi von `TerraTrace` und `TerraDivide` bis `BorderQuest`, `RouteCraft`, `FlagForge`, `Population Pro`, `Atlas Puzzle` und `FlightPath` — inkl. Docker-Deployment unter `deploy/`',
    ],
    architecture:
      'Monorepo aus `packages/geoverse_engine` (Regeln, Scoring, Progression), `packages/geoverse_server` (Online-Räume, Ranking, Unterricht & Web-Auslieferung), `app/` (Flutter-UI, Vektorkarten, Orbit-Globus, i18n), Python-Pipelines unter `tools/` und Docker-Setup unter `deploy/`.',
    techStack: [
      'Flutter',
      'Dart',
      'Dart Server',
      'Python',
      'Vektorkarten',
      'iOS',
      'Android',
      'Web',
    ],
    collaborators: [
      { name: 'Simon Felix Wenzel' },
      { name: 'Luca Bunse' },
      { name: 'Hans Simon Ringwald' },
    ],
    links: [
      {
        label: 'Live spielen',
        url: 'https://geoverse.icu/',
        type: 'web',
      },
    ],
  },
  {
    id: 'dorfmeister',
    slug: 'dorfmeister',
    title: 'Dorfmeister FC',
    tagline: '3D-Comic-Fußball-Manager in Unity 6 (Release 1.0.0)',
    category: 'Games & 3D/VR',
    source: 'Eigenprojekt',
    year: '2025/2026',
    featured: true,
    summary:
      'Ein 3D-Fußball-Manager im Low-Poly-Look für Android und iOS. Man startet in der Kreisklasse B, baut sein Vereinsgelände aus und spielt Spiele selbst im Arcade-Modus oder coacht live von der Seitenlinie.',
    highlights: [
      '9 nationale Ligen, 7 Pokalwettbewerbe, Medien-System, dynamisches Vereinsleben und kleine Cutscenes',
      'Vor jedem Spieltag wählbar: selbst spielen (3D-Arcade) oder im Trainer-Modus Taktik & Wechsel live steuern',
      'Verifizierte Android-`.aab`- und iOS-Xcode-Builds für Version 1.0.0 inkl. Store-Paket, Icons und `PrivacyInfo`',
      'Über 570 automatisierte EditMode-/PlayMode-Tests und eigener `CompactJsonSerializer` für kompakte, prüfbare Spielstände',
    ],
    architecture:
      'Unity 6 (URP) mit getrennten C#-Systemen für Ligasimulation, Spieltag-Physik, Vereinsausbau, Vertragsverhandlungen, kompakte Savegames und Store-Adapter für Android und iOS.',
    techStack: ['Unity 6', 'C#', 'URP', 'Android (.aab)', 'iOS', 'Automated QA'],
    links: [],
  },
  {
    id: 'stagehopper',
    slug: 'stagehopper',
    title: 'Stagehopper',
    tagline: 'Konzert- & Festival-Groundhopping für iOS und Android',
    category: 'Mobile & Apps',
    source: 'Eigenprojekt',
    year: '2025/2026',
    featured: true,
    summary:
      'Inspiriert von Futbology, aber für Konzerte, Festivals und Clubnächte. Mit eigener Python-REST-API und nativen Clients in SwiftUI und Jetpack Compose.',
    highlights: [
      'Zero-Dependency Python 3.11 + SQLite REST-API mit Haversine-GPS-Suche, Profilen und Feed (Follows, Posts, Hashtags, Kommentare & Votes)',
      'Native iOS-App (SwiftUI, MapKit, CoreLocation, PhotosUI) und native Android-App (Kotlin, Jetpack Compose, Material 3) mit ViewModel-Tests',
      'GPS-Check-in (≤ 2,5 km), Ticket-Tracker, Sammelalbum, 9 Badges und CSV-Export',
      'Beide Apps fallen offline sauber auf lokale Vorschaudaten zurück; Docker-Setup ist ebenfalls dabei',
    ],
    architecture:
      'Drei-Schichten-Aufbau: Die Python-API bildet die gemeinsame Schnittstelle über SQLite. iOS (`async/await`) und Android (Coroutines) nutzen dasselbe Datenmodell und sind über Unit- sowie Integrationstests abgesichert.',
    techStack: [
      'Python 3.11',
      'SQLite',
      'SwiftUI',
      'Kotlin',
      'Jetpack Compose',
      'MapKit',
      'CoreLocation',
      'Docker',
    ],
    collaborators: [
      { name: 'Simon Felix Wenzel' },
      { name: 'Luca Bunse' },
    ],
    links: [],
  },
  {
    id: 'schleudersitz',
    slug: 'schleudersitz',
    title: 'Schleudersitz',
    tagline: 'Low-Poly-Arcade-Spiel in Godot 4.8 (Version 1.6.0)',
    category: 'Games & 3D/VR',
    source: 'Eigenprojekt',
    year: '2026',
    featured: true,
    summary:
      'Ein schnelles Handyspiel in Godot 4.8: Agenten-Cabrio in die Riesenschleuder spannen, durch prozedurale Bergtäler schießen, Bossen ausweichen und das Auto nach und nach aufrüsten.',
    highlights: [
      'Version 1.6.0 mit 15 prozedural gemischten Biomtypen, 9 Streckenformen, Boss-Baukasten, Verfolgern und Zeitlupen-Schleudersitz',
      '7 freischaltbare Autos mit eigener Meisterschaft, 26 Gadgets, 40 Kosmetik-Items und Prestige-System („Neue Identität“)',
      'Alle 3D-Meshes und GLSL-Shader per Code erzeugt; Physik und Kursgenerator sind ohne Grafik per `godot --headless` testbar',
      'Soundeffekte und Musik per Python (NumPy/FFmpeg) generiert; Billing- und AdMob-Integration für Android vorbereitet',
    ],
    architecture:
      'Klare Trennung zwischen deterministischer Spiellogik (Balancing, Kursgenerator, Physik, Boss-KI) und prozeduraler 3D-Darstellung in GDScript mit eigenen GLSL-Shadern.',
    techStack: [
      'Godot 4.8',
      'GDScript',
      'GLSL Shader',
      'Python',
      'NumPy',
      'FFmpeg',
    ],
    links: [],
  },
  {
    id: 'parkplex',
    slug: 'parkplex',
    title: 'Parkplex — KI-Parkplatzprognose',
    tagline: 'Web-App zur Vorhersage der Parkplatzauslastung in Paderborn',
    category: 'KI & Daten',
    source: 'Projektkurs & Presse',
    year: '2022',
    featured: true,
    summary:
      'Im Projektkurs Informatik (ProDaBi) mit der Universität Paderborn entstanden: eine Web-App, die aus historischen Belegungsdaten die Auslastung von Parkhäusern in der Paderborner Innenstadt vorhersagt.',
    highlights: [
      'Entwickelt im Team am Gymnasium Theodorianum in Kooperation mit der Universität Paderborn',
      'Aufbereitung offener, historischer Belegungsdaten und Vorhersagen per Machine Learning',
      'Berichterstattung bei Universität Paderborn, WFG Paderborn und im Westfalen-Blatt',
    ],
    architecture:
      'Datengetriebene Web-App mit aufbereiteten Parkraumdaten, Vorhersagemodellen nach Zeitfenster und Parkhaus sowie einer schlichten Oberfläche für Autofahrer.',
    techStack: ['Python', 'Machine Learning', 'Data Science', 'Web'],
    collaborators: [
      { name: 'Lennart Baur' },
      { name: 'Errikos Kontogiannis' },
      { name: 'Finn Krummel' },
      { name: 'Louis Kramer' },
      { name: 'Joshua Römmich' },
      { name: 'Simon Felix Wenzel' },
    ],
    links: [
      {
        label: 'Uni Paderborn',
        url: 'https://www.uni-paderborn.de/nachricht/97708',
        type: 'press',
      },
      {
        label: 'WFG Paderborn',
        url: 'https://wfg-pb.de/news/ki-parken-in-paderborn/',
        type: 'press',
      },
      {
        label: 'Westfalen-Blatt',
        url: 'https://www.westfalen-blatt.de/owl/kreis-paderborn/paderborn/parkplatzsuche-schuler-entwickeln-app-fur-autofahrer-in-paderborn-2558086',
        type: 'press',
      },
    ],
  },
  {
    id: 'schadomsky-dev',
    slug: 'schadomsky-dev',
    title: 'schadomsky.dev',
    tagline: 'Portfolio mit Terminal & interaktivem DuA-Algorithmen-Labor',
    category: 'Web & Uni',
    source: 'Eigenprojekt',
    year: '2026',
    featured: false,
    summary:
      'Gebaut mit React, TypeScript und Vite. Kommt komplett ohne Backend und ohne externe Google-Fonts-Aufrufe aus und geht bei jedem Push über GitHub Actions live.',
    highlights: [
      'Dark- und Lightmode, lokal gebündelte Schriftarten (`@fontsource`), Live-Suche nach Tech/Team und druckbarer Lebenslauf',
      'Interaktives Terminal (`neofetch`, `ls`, `cat`, `collaborators`, `bench`, `algo`, `sort`, `mst`) mit Tab-Completion',
      'Algorithmen-Labor: 7 Pathfinding-Algorithmen (inkl. Weighted A*, Labyrinth-Generator, Sumpf-Gewichten & Live-Vergleich), 6 Sortieralgorithmen sowie Kruskal & Prim (MST)',
    ],
    architecture:
      'Statische Single-Page-Application ohne Backend, Inhalte als typisierte TypeScript-Module unter `src/data/` und CI/CD über `.github/workflows/deploy.yml`.',
    techStack: ['React 19', 'TypeScript', 'Vite', 'HTML5 Canvas', 'GitHub Actions'],
    links: [
      {
        label: 'GitHub',
        url: 'https://github.com/anton-skrr/schadomsky.dev',
        type: 'github',
      },
    ],
  },
  {
    id: 'bark-and-byte',
    slug: 'bark-and-byte',
    title: 'Bark & Byte (Dog-Engine & KI)',
    tagline: 'SWTPra-Gruppenprojekt für das Brettspiel Dog inkl. KI-Spieler',
    category: 'Web & Uni',
    source: 'Uni Paderborn',
    year: '2023/2024',
    featured: false,
    summary:
      'Im Softwaretechnik-Praktikum (SWTPra 23/24) an der Uni Paderborn haben wir eine modulare Turnier-Architektur für das Brettspiel Dog samt eigenem KI-Agenten umgesetzt.',
    highlights: [
      'Vier getrennte Maven-Module: `Ausrichter`, `Beobachter`, `EngineTeilnehmer` und `EngineTeilnehmerAiNew`',
      'Klare Schnittstellen zwischen Turnier-Server, Regel-Engine, GUI-Beobachter und KI-Client',
      'Entstanden im Teamprojekt über das Uni-GitLab',
    ],
    architecture:
      'Java-11-Multi-Module-Maven-Projekt, das die Spielsteuerung strikt von Teilnehmer-Engines trennt, sodass verschiedene KI-Strategien austauschbar gegeneinander spielen können.',
    techStack: ['Java 11', 'Maven', 'Multi-Module', 'Game AI', 'GitLab'],
    collaborators: [
      { name: 'Joshua-Joel Römmich' },
      { name: 'Simon Felix Wenzel' },
      { name: 'Tobias Tappe', url: 'https://www.tobiastappe.site/#projects' },
      { name: 'Alexander Thüte' },
      { name: 'Eugen Shulimov' },
      { name: 'Luise Hennigs' },
      { name: 'Luca Bunse' },
      { name: 'Torben Wippermann' },
      { name: 'Annika Seliger' },
      { name: 'Jonas Cicholas' },
      { name: 'Wilfried Moutcheu' },
    ],
    links: [],
  },
  {
    id: 'mindscape-vr',
    slug: 'mindscape-vr',
    title: 'MindScapeVR',
    tagline: 'VR-Entspannungs-App in Unity (Meditation, Tai Chi & Angeln)',
    category: 'Games & 3D/VR',
    source: 'Uni Paderborn',
    year: '2024/2025',
    featured: false,
    summary:
      'Im Kurs „Systematic Development of VR/AR Applications“ an der Uni Paderborn entstandene VR-Entspannungs-App in Unity — mit Meditation, Tai Chi, Angeln, kleinen Ballspielen und prozeduralem Terrain-Painting.',
    highlights: [
      'Mehrere interaktive VR-Szenen: Hub, Meditation, Tai Chi, Angeln, Ballspiele und ein Radio-Easter-Egg',
      'Regelbasiertes Terrain-Painting über Modifier-Stacks (Steigung, Höhe, Noise, Krümmung)',
      'XR Interaction Toolkit, Ray-/Gaze-Interaktionen und Custom Shader Graph Assets',
    ],
    architecture:
      'Unity-XR-Aufbau mit mehreren Szenen, modularem Modifier-Stack für Terrain-Layer sowie Interaktionsskripten für Ray- und Blicksteuerung.',
    techStack: ['Unity', 'C#', 'XR Interaction Toolkit', 'Shader Graph', 'VR'],
    collaborators: [
      { name: 'Hans Simon Ringwald' },
      { name: 'Jonas Michael Cicholas' },
    ],
    links: [],
  },
  {
    id: 'python-ai-lab',
    slug: 'python-ai-lab',
    title: 'Python AI & Automation Lab',
    tagline: 'Deep-Learning-Experimente und kleinere Automatisierungsskripte',
    category: 'KI & Daten',
    source: 'Eigenprojekt',
    year: '2023–2025',
    featured: false,
    summary:
      'Sammlung aus eigenen Deep-Learning-Versuchen (CNNs, Autoencoder, Style Transfer) und praktischen Python-Helfern für den Alltag.',
    highlights: [
      'Neuronale Netze, CNNs zur Bilderkennung, Autoencoder und Neural Style Transfer mit Keras/TensorFlow',
      'Zeitreihen-Experimente und Textgenerierung zum Ausprobieren verschiedener Architekturen',
      'Kleine Hilfsskripte wie TTS-Automatisierung (`Tik-Tok-Automation`) und WLAN-Check (`fritz_wifi_check.py`)',
    ],
    architecture:
      'Eigenständige Notebooks und kompakte CLI-Skripte zum schnellen Ausprobieren und Automatisieren.',
    techStack: ['Python', 'TensorFlow / Keras', 'CNNs', 'TTS', 'Automation'],
    links: [],
  },
];
