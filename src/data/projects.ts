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
    id: 'stagehopper',
    slug: 'stagehopper',
    title: 'Stagehopper',
    tagline: 'Live-Musik-, Festival- & Venue-Groundhopping (Full-Stack)',
    category: 'Mobile & Apps',
    source: 'DEV',
    year: '2025/2026',
    featured: true,
    summary:
      'Full-Stack-Plattform für Live-Musik-, Festival- und Venue-Groundhopping — inspiriert von Futbology und Grounder, mit nativen Apps für iOS und Android.',
    highlights: [
      'Zero-Dependency Python 3.11 REST-API mit SQLite und Haversine-GPS-Umkreissuche',
      'Native iOS-App (SwiftUI, MapKit, CoreLocation, PhotosUI) & native Android-App (Kotlin, Jetpack Compose, Material 3)',
      'GPS-Check-in-Logbuch (≤ 2,5 km Verifikation), Ticket-Tracker, Sammelalbum, 9 Badges & Freundes-Feed',
      'Vollständiger CSV-Logbuch-Export und Offline-Fallback-Vorschau für beide Clients',
    ],
    architecture:
      'Sauber getrennte Drei-Schichten-Architektur: Das Python-Backend stellt eine schlanke, per unittest geprüfte REST-API mit SQLite bereit. iOS (SwiftUI, async/await) und Android (Jetpack Compose, Coroutines) binden dieselbe Schnittstelle an und fallen im Offline-Modus graceful auf lokale Daten zurück.',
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
    id: 'dorfmeister',
    slug: 'dorfmeister',
    title: 'Dorfmeister FC',
    tagline: '3D-Comic-Fußball-Manager in Unity 6 (Android & iOS)',
    category: 'Games & 3D/VR',
    source: 'DEV',
    year: '2025/2026',
    featured: true,
    summary:
      'Plattformübergreifendes 3D-Fußball-Managerspiel im comichaften Stil mit Unity 6 und der Universal Render Pipeline (URP) — vom Dorfplatz bis zur Weltspitze.',
    highlights: [
      'Aufstieg durch 9 nationale Ligen (Kreisklasse B bis 1. Meisterliga) plus 7 Pokalwettbewerbe',
      'Dual-Modus vor jedem Spieltag: 3D-Arcade selbst spielen oder 3D-Live-Taktik als Trainer steuern',
      'Ausbaubares 3D-Vereinsgelände (Stufe 1–10) mit sofort sichtbaren Änderungen im Hub & Stadion',
      'Mehrstufige Vertragsverhandlungen für Transfer-Spieler, NLZ-Talente und 7 Trainerstab-Rollen',
    ],
    architecture:
      'Entwickelt in Unity 6 (URP) mit klar strukturierten C#-Core-Systemen für Liga-Simulation, Spieltag-Physik, Vereinsausbau, Vertragslogik und vorbereiteten IAP-/Ads-Adaptern für Android und iOS.',
    techStack: ['Unity 6', 'C#', 'URP', 'Android', 'iOS', '3D'],
    links: [],
  },
  {
    id: 'geoverse',
    slug: 'geoverse',
    title: 'GEOVERSE',
    tagline: 'Offline-fähige Geografie-Gaming-Plattform mit 3D-Orbit-Globus',
    category: 'Mobile & Apps',
    source: 'DEV',
    year: '2026',
    featured: true,
    summary:
      'Geografie-Spieleplattform für iOS, Android und Web auf Basis von Flutter und einer entkoppelten Pure-Dart-Game-Engine mit eigenem 3D-Orbit-Globus.',
    highlights: [
      'Entkoppelte Pure-Dart-Engine (`geoverse_engine`) ohne Flutter-Abhängigkeit — server- & testfähig',
      '8 Spielmodi (MapStrike, WorldWise, NearSphere, PinPoint, TerraReveal, GeoClash, Rank the World, TerraDivide) in 4 Sprachen',
      'Eigene Python-Pipeline für versionierte Geodaten, Bevölkerungsraster und gebackene Globus-Texturen (`bake_orbit.py`)',
      'Komplett offline spielbar dank gebündelter Vektorkarten ohne laufende Tile-API-Kosten',
    ],
    architecture:
      'Monorepo aus `packages/geoverse_engine` (Regeln, Scoring, Progression), `app/` (Flutter-UI, Vektorkarten, Orbit-Globus, i18n) und `tools/data_pipeline` (Python-Aufbereitung). Umfassend abgesichert durch Unit-, Widget- und iOS-Integrationstests.',
    techStack: ['Flutter', 'Dart', 'Python', 'Vektorkarten', 'iOS', 'Web'],
    links: [],
  },
  {
    id: 'schleudersitz',
    slug: 'schleudersitz',
    title: 'Schleudersitz',
    tagline: 'Prozedurales Low-Poly-Arcade-Spiel in Godot 4.8',
    category: 'Games & 3D/VR',
    source: 'DEV',
    year: '2026',
    featured: true,
    summary:
      'Low-Poly-Handyspiel in Godot 4.8: Agenten-Cabrio in die Riesenschleuder spannen, abschießen, durch endlose prozedurale Bergtäler fliegen und aufrüsten.',
    highlights: [
      '15 prozedural kombinierte Biomtypen, 9 Streckenformen, modularer Boss-Baukasten & dynamische Verfolger',
      'Alle 3D-Modelle, Effekte und Shader (Himmel, Wasser, Lack, Flammen, Wasserfälle) per Code erzeugt',
      'Grafikfreie, headless-testbare Fahr- und Flugphysik (`car_sim.gd`, `course_gen.gd`)',
      'Eigene Python-Audiosynthese (`make_audio.py`) mit NumPy & FFmpeg für Musik und Soundeffekte',
    ],
    architecture:
      'Strikte Trennung zwischen deterministischer Simulation (Balancing, Kursgenerator, Physik, Boss-KI — per `godot --headless` testbar) und prozeduraler Darstellungsschicht aus GDScript-Mesh-Baukasten und custom GLSL-Shadern.',
    techStack: ['Godot 4.8', 'GDScript', 'GLSL Shader', 'Python', 'NumPy', 'FFmpeg'],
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
