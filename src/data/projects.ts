export type ProjectCategory =
  | 'Alle'
  | 'Mobile & Apps'
  | 'Games & 3D/VR'
  | 'KI & Daten'
  | 'Web & Uni';

export type ProjectSource = 'DEV' | 'Lebenslauf & Internet' | 'Uni Paderborn';

export interface ProjectLink {
  label: string;
  url: string;
  type: 'github' | 'press' | 'web';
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
    tagline: 'Geografie-Gaming-Plattform mit 3D-Orbit-Globus, TerraTrace & Atlas',
    category: 'Mobile & Apps',
    source: 'DEV',
    year: '2026',
    featured: true,
    summary:
      'Offline-fähige Geografie-Spieleplattform für iOS, Android und Web auf Basis von Flutter, einer entkoppelten Pure-Dart-Game-Engine und eigenem 3D-Orbit-Globus — inklusive Online-Räumen, Panorama-Modus und interaktivem Atlas.',
    highlights: [
      'Pure-Dart-Game-Engine (`geoverse_engine`, 117 Unit-Tests), eigener Dart-Server (`geoverse_server` für Online-Räume & Schulmodus) und Flutter-App in 4 Sprachen (154 App-Tests)',
      'TerraTrace: Street-Level-/Panorama-Modus mit 265 Orten in 91 Ländern (Wikimedia Commons & Panoramax) in 8 Varianten (u. a. Classic, No Move, NMPZ, Speedrun, Country Streak)',
      'TerraDivide für 162 Länder inkl. Zufalls-Kartenausschnitten, Insel-Logik & Satellitenbild-Pipeline (`bake_ground.py`) sowie Atlas (25 Kategorien, 132 Wahrzeichen, 16 deutsche & 50 US-Bundesstaaten)',
      '10 Spielmodi offline spielbar dank gebündelter Vektorkarten und eigener Python-Geodaten- & Textur-Pipeline (`bake_orbit.py`)',
    ],
    architecture:
      'Monorepo aus `packages/geoverse_engine` (Regeln, Scoring, Progression), `packages/geoverse_server` (Online-Räume & Web-Auslieferung), `app/` (Flutter-UI, Vektorkarten, Orbit-Globus, i18n) sowie Python-Pipelines unter `tools/` — abgesichert durch 270+ automatisierte Unit-, Widget- und iOS-Integrationstests.',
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
    links: [],
  },
  {
    id: 'dorfmeister',
    slug: 'dorfmeister',
    title: 'Dorfmeister FC',
    tagline: '3D-Comic-Fußball-Manager in Unity 6 (Release 1.0.0 · Android & iOS)',
    category: 'Games & 3D/VR',
    source: 'DEV',
    year: '2025/2026',
    featured: true,
    summary:
      'Plattformübergreifendes 3D-Fußball-Managerspiel im comichaften Stil mit Unity 6 und der Universal Render Pipeline (URP) — vom Dorfplatz bis zur Weltspitze, inzwischen mit verifizierten Release-1.0.0-Builds.',
    highlights: [
      '9 nationale Ligen (Kreisklasse B bis 1. Meisterliga), 7 nationale & internationale Pokalwettbewerbe, Medien-System, Living Club/World/Squad & Ensemble-Cutscenes',
      'Dual-Modus vor jedem Spieltag (3D-Arcade selbst spielen oder 3D-Live-Taktik), ausbaubares 3D-Vereinsgelände (Stufe 1–10) & mehrstufige Vertragsverhandlungen',
      'Verifizierte Android-`.aab`- & iOS-Xcode-Builds für Release 1.0.0 inkl. Store-Paket, App-Icons & `PrivacyInfo`',
      'Umfangreiche automatisierte QA-Suite (>570 EditMode- & PlayMode-Tests) und eigener `CompactJsonSerializer` für kompakte, integritätsgeprüfte Spielstände',
    ],
    architecture:
      'Entwickelt in Unity 6 (URP) mit klar strukturierten C#-Core-Systemen für Liga-Simulation, Spieltag-Physik, Vereinsausbau, Vertragslogik, kompakte Save-Serialisierung und Store-Adapter für Android und iOS.',
    techStack: ['Unity 6', 'C#', 'URP', 'Android (.aab)', 'iOS', 'Automated QA'],
    links: [],
  },
  {
    id: 'stagehopper',
    slug: 'stagehopper',
    title: 'Stagehopper',
    tagline: 'Live-Musik-, Festival- & Venue-Groundhopping (Full-Stack)',
    category: 'Mobile & Apps',
    source: 'DEV',
    year: '2025/2026',
    featured: true,
    summary:
      'Full-Stack-Plattform für Live-Musik-, Festival- und Venue-Groundhopping — inspiriert von Futbology und Grounder, mit nativen Apps für iOS und Android sowie Social-Feed.',
    highlights: [
      'Zero-Dependency Python 3.11 + SQLite REST-API mit Haversine-GPS-Umkreissuche, Nutzerprofilen und Social-Feed (Follows, Posts, Hashtags, Kommentare, Antworten & Votes)',
      'Native iOS-App (SwiftUI, MapKit, CoreLocation, PhotosUI) & native Android-App (Kotlin, Jetpack Compose, Material 3) mit ViewModel- & API-Integrationstests',
      'GPS-Check-in-Logbuch (≤ 2,5 km Verifikation), Ticket-Tracker, Sammelalbum, 9 Badges & CSV-Export',
      'Offline-Fallback-Vorschau für beide Clients sowie Docker-Setup für lokales Deployment',
    ],
    architecture:
      'Sauber getrennte Drei-Schichten-Architektur: Das Python-Backend stellt eine per unittest geprüfte REST-API mit SQLite bereit. iOS (SwiftUI, async/await) und Android (Jetpack Compose, Coroutines, getestete ViewModels) binden dieselbe Schnittstelle an und fallen offline graceful auf lokale Daten zurück.',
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
    links: [],
  },
  {
    id: 'schleudersitz',
    slug: 'schleudersitz',
    title: 'Schleudersitz',
    tagline: 'Prozedurales Low-Poly-Arcade-Spiel in Godot 4.8 (Version 1.6.0)',
    category: 'Games & 3D/VR',
    source: 'DEV',
    year: '2026',
    featured: true,
    summary:
      'Low-Poly-Handyspiel in Godot 4.8: Agenten-Cabrio in die Riesenschleuder spannen, abschießen, durch endlose prozedurale Bergtäler fliegen und aufrüsten.',
    highlights: [
      'Version 1.6.0 mit 15 prozedural gemischten Biomtypen, 9 Streckenformen, modularem Boss-Baukasten, dynamischen Verfolgern & Zeitlupen-Schleudersitz',
      'Fuhrpark aus 7 Fahrzeugen mit eigener Meisterschaft, Sammelalbum (26 Gadgets & 40 Kosmetik-Items), Zentrale mit Agentenkoffern & Prestige-System („Neue Identität“)',
      'Alle 3D-Meshes & GLSL-Shader (Himmel, Wasser, Lack, Flammen, Wasserfälle) per Code erzeugt; headless-testbare Fahr-/Flugphysik (`car_sim.gd`, `course_gen.gd`)',
      'Eigene Python-Audiosynthese (NumPy/FFmpeg) sowie Google-Play-Billing- & AdMob-Integration für den Android-Release vorbereitet',
    ],
    architecture:
      'Strikte Trennung zwischen deterministischer Simulation (Balancing, Kursgenerator, Physik, Boss-KI, Meta-Progression — per `godot --headless` testbar) und prozeduraler Darstellungsschicht aus GDScript-Mesh-Baukasten und custom GLSL-Shadern.',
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
    tagline: 'KI-gestützte Web-App zur Parkplatzvorhersage in Paderborn',
    category: 'KI & Daten',
    source: 'Lebenslauf & Internet',
    year: '2022',
    featured: true,
    summary:
      'Webanwendung, die mithilfe von Künstlicher Intelligenz und historischen Belegungsdaten die Auslastung diverser Parkplätze und Parkhäuser in der Paderborner Innenstadt vorhersagt.',
    highlights: [
      'Entwickelt im Rahmen des Projektkurses Informatik (ProDaBi — Gymnasium Theodorianum × Universität Paderborn)',
      'Analyse historischer Auslastungsdaten und Einsatz von Machine-Learning-Modellen für praxisnahe Prognosen',
      'Mediale Berichterstattung durch Universität Paderborn, WFG Paderborn und Westfalen-Blatt',
    ],
    architecture:
      'Datengetriebene Web-App mit aufbereiteten historischen Parkraumdaten, trainierten Vorhersagemodellen für Zeitfenster und Parkhäuser sowie einer für Autofahrer optimierten Oberfläche.',
    techStack: ['Python', 'Machine Learning', 'Data Science', 'Web'],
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
    title: 'schadomsky.dev — Entwicklerwebseite',
    tagline: 'Klassisches Developer-Portfolio mit Terminal & Pathfinding-Labor',
    category: 'Web & Uni',
    source: 'DEV',
    year: '2026',
    featured: false,
    summary:
      'Diese persönliche Entwicklerwebseite mit Dark-/Lightmode, lokal gebündelten DSGVO-sicheren Fonts, interaktivem CLI-Terminal, 6-Algorithmen-Pathfinding-Visualizer und automatischem GitHub-Pages-Deployment.',
    highlights: [
      'React 19 + TypeScript + Vite mit modularem CSS-Token-System (Dark-/Lightmode ohne FOUC & druckoptimierter Lebenslauf)',
      'Interaktives Terminal (`neofetch`, `ls`, `cat`, `theme`, `algo`) und HiDPI-Canvas für 6 Suchalgorithmen (`A*`, `Dijkstra`, `BFS`, `DFS`, `Greedy`, `Bi-BFS`)',
      '0 externe Drittanbieter-Requests dank lokaler `@fontsource`-Fonts und CI/CD über GitHub Actions auf GitHub Pages',
    ],
    architecture:
      'Statische Single-Page-Application ohne Backend-Abhängigkeit, mit datengetriebenen TypeScript-Modulen unter `src/data/`, barrierefreien Modals und automatischem Build-/Deploy-Workflow für `schadomsky.dev`.',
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
    tagline: 'Modulares SWTPra-Projekt für das Brettspiel Dog inkl. KI-Agent',
    category: 'Web & Uni',
    source: 'Uni Paderborn',
    year: '2023/2024',
    featured: false,
    summary:
      'Softwaretechnik-Praktikum (SWTPra 23/24) an der Universität Paderborn: Entwicklung einer modularen Turnier-Architektur für das strategische Brettspiel Dog inklusive eigenem KI-Spieler.',
    highlights: [
      'Vier getrennte Maven-Module: `Ausrichter`, `Beobachter`, `EngineTeilnehmer` und `EngineTeilnehmerAiNew`',
      'Saubere Schnittstellenarchitektur zwischen Turnier-Server, Regel-Engine, GUI-Beobachter und KI-Client',
      'Entstanden im strukturierten Teamprojekt mit Versionsverwaltung im Uni-GitLab',
    ],
    architecture:
      'Java-11-Multi-Module-Maven-Projekt, das die Spielsteuerung strikt von Teilnehmer-Engines und Beobachtern entkoppelt, sodass verschiedene KI-Strategien austauschbar gegeneinander antreten können.',
    techStack: ['Java 11', 'Maven', 'Multi-Module', 'Game AI', 'GitLab'],
    links: [],
  },
  {
    id: 'mindscape-vr',
    slug: 'mindscape-vr',
    title: 'MindScapeVR',
    tagline: 'Interaktive VR-Umgebung mit prozeduralem Terrain-Painting',
    category: 'Games & 3D/VR',
    source: 'DEV',
    year: '2025',
    featured: false,
    summary:
      'Virtual-Reality-Projekt in Unity mit XR Interaction Toolkit, prozedural generierten Landschaftsschichten und interaktiven Szenen-Elementen.',
    highlights: [
      'Prozedurales Terrain-Painting über modulare Modifier-Stacks (Steigung, Höhe, Noise, Krümmung, Richtung)',
      'VR-Ray-Interaktionen, Gaze-Callouts und interaktive Objekte wie ein Radio-Easter-Egg',
      'Custom Shader Graph Assets und performante XR-Szenenkonfiguration',
    ],
    architecture:
      'Unity-XR-Architektur mit eigenem Modifier-Stack-System zur regelbasierten Terrain-Texturierung sowie VR-Interaktionskomponenten für Blick- und Ray-basierte Steuerung.',
    techStack: ['Unity', 'C#', 'XR Interaction Toolkit', 'Shader Graph', 'VR'],
    links: [],
  },
  {
    id: 'python-ai-lab',
    slug: 'python-ai-lab',
    title: 'Python AI & Automation Lab',
    tagline: 'Deep-Learning-Experimente, CNNs & praktische CLI-Automationen',
    category: 'KI & Daten',
    source: 'DEV',
    year: '2023–2025',
    featured: false,
    summary:
      'Wachsende Sammlung eigener Deep-Learning-Projekte und alltagsnaher Python-Skripte — von neuronalen Netzen und Bilderkennung bis hin zu TTS- und Netzwerk-Tools.',
    highlights: [
      'Implementierung von Neuronalen Netzen, CNNs zur Bilderkennung, Autoencodern und Neural Style Transfer',
      'Zeitreihen-Experimente (Stock Prediction) und Textgenerierung mit Keras/TensorFlow',
      'Praktische Skripte wie Text-to-Speech-Automatisierung (`Tik-Tok-Automation`) und WLAN-Diagnose (`fritz_wifi_check.py`)',
    ],
    architecture:
      'Eigenständige Python-Notebooks und modulare Hilfsskripte zum schnellen Prototyping, Training und Automatisieren wiederkehrender Aufgaben.',
    techStack: ['Python', 'TensorFlow / Keras', 'CNNs', 'TTS', 'Automation'],
    links: [],
  },
];
