import { useEffect, useRef, useState } from 'react';
import { BarChart3, Network, Route, Terminal } from 'lucide-react';
import { education, experienceIt } from '../data/cv';
import { profile } from '../data/profile';
import { projects } from '../data/projects';
import { skillCategories } from '../data/skills';
import type { Theme } from '../hooks/useTheme';
import {
  GraphLab,
  MST_META,
  MST_ORDER,
  type MstAlgoKind,
  type MstAutoRunRequest,
} from './GraphLab';
import {
  ALGO_META,
  ALGO_ORDER,
  PathfindingLab,
  type AlgoKind,
  type AutoRunRequest,
} from './PathfindingLab';
import {
  SORT_META,
  SORT_ORDER,
  SortingLab,
  type SortAlgoKind,
  type SortAutoRunRequest,
} from './SortingLab';

interface TerminalEntry {
  id: number;
  command: string;
  output: string;
  tone?: 'normal' | 'dim' | 'error' | 'accent';
}

interface DevConsoleProps {
  theme: Theme;
  onSetTheme: (theme: Theme) => void;
  onToggleTheme: () => void;
  focusSignal: number;
}

type ConsoleTab = 'terminal' | 'algo' | 'sort' | 'mst';

const KNOWN_COMMANDS = [
  'help',
  'whoami',
  'neofetch',
  'ls projects',
  'cat ',
  'collaborators',
  'cv',
  'skills',
  'theme dark',
  'theme light',
  'theme toggle',
  'algo',
  'algo astar',
  'algo wastar',
  'algo dijkstra',
  'algo bfs',
  'algo dfs',
  'algo greedy',
  'algo bibfs',
  'bench',
  'sort',
  'sort quick',
  'sort merge',
  'sort heap',
  'sort insertion',
  'sort bubble',
  'sort selection',
  'mst',
  'mst kruskal',
  'mst prim',
  'open projects',
  'open cv',
  'open skills',
  'open contact',
  'clear',
];

function buildNeofetch(theme: Theme): string {
  const viewport =
    typeof window !== 'undefined'
      ? `${window.innerWidth}×${window.innerHeight}`
      : '1280×720';
  return [
    '    ___   ____      anton@paderborn',
    '   /   | / __/      ---------------',
    '  / /| | \\__ \\      Name:     Anton Schadomsky',
    ` / ___ |___/ /      Web:      ${profile.domain}`,
    '/_/  |_/____/       Ort:      Paderborn, DE',
    '                    Studium:  Informatik (B.Sc., UPB)',
    `                    Stack:    Python · C# · Dart · Swift · Kotlin`,
    `                    Projekte: ${projects.length} dokumentiert`,
    `                    Labor:    7 Path · 6 Sort · 2 MST`,
    `                    Theme:    ${theme} (${viewport})`,
  ].join('\n');
}

export function DevConsole({
  theme,
  onSetTheme,
  onToggleTheme,
  focusSignal,
}: DevConsoleProps) {
  const [activeTab, setActiveTab] = useState<ConsoleTab>('terminal');
  const [autoRunRequest, setAutoRunRequest] = useState<AutoRunRequest | null>(null);
  const [sortAutoRunRequest, setSortAutoRunRequest] = useState<SortAutoRunRequest | null>(null);
  const [mstAutoRunRequest, setMstAutoRunRequest] = useState<MstAutoRunRequest | null>(null);
  const autoRunCounter = useRef(1);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [entries, setEntries] = useState<TerminalEntry[]>(() => [
    {
      id: 1,
      command: 'neofetch',
      output: buildNeofetch(theme),
      tone: 'accent',
    },
    {
      id: 2,
      command: '',
      output:
        'Tipp: "help" zeigt alle Befehle, "algo" startet A*, "sort quick" Quicksort, "mst kruskal" den Spannbaum-Visualizer.',
      tone: 'dim',
    },
  ]);

  const idCounter = useRef(3);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [entries, activeTab]);

  useEffect(() => {
    if (focusSignal > 0) {
      setActiveTab('terminal');
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 40);
    }
  }, [focusSignal]);

  const pushEntry = (
    command: string,
    output: string,
    tone: TerminalEntry['tone'] = 'normal'
  ) => {
    setEntries((prev) => [
      ...prev,
      { id: idCounter.current++, command, output, tone },
    ]);
  };

  const executeCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    setHistory((prev) => [trimmed, ...prev.filter((item) => item !== trimmed)].slice(0, 30));
    setHistoryIdx(-1);
    setInput('');

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ').toLowerCase();

    if (cmd === 'clear') {
      setEntries([]);
      return;
    }

    if (cmd === 'help') {
      pushEntry(
        trimmed,
        [
          'Verfügbare Befehle:',
          '  whoami             Kurzprofil anzeigen',
          '  neofetch           System- & Stack-Übersicht',
          '  ls projects        Alle Projekte mit Slug auflisten',
          '  cat <slug>         Projektdetails (z. B. cat geoverse)',
          '  collaborators      Alle Mitwirkenden & Projekte auflisten',
          '  cv                 Stationen aus Bildung & Beruf',
          '  skills             Tech-Stack nach Kategorie',
          '  theme <dark|light|toggle>',
          '                     Farbmodus live umschalten',
          '  algo [name]        Suche starten (astar|wastar|dijkstra|bfs|dfs|greedy|bibfs)',
          '  bench              Alle 7 Suchalgorithmen auf dem Gitter vergleichen',
          '  sort [name]        Sortierung (quick|merge|heap|insertion|bubble|selection)',
          '  mst [name]         Minimaler Spannbaum (kruskal|prim)',
          '  open <section>     projects | cv | skills | contact',
          '  clear              Terminal leeren',
        ].join('\n')
      );
      return;
    }

    if (cmd === 'whoami') {
      pushEntry(
        trimmed,
        `${profile.name} — ${profile.role}\n${profile.university} · ${profile.location}\nGitHub: ${profile.githubHandle} · Mail: ${profile.email}`
      );
      return;
    }

    if (cmd === 'neofetch') {
      pushEntry(trimmed, buildNeofetch(theme), 'accent');
      return;
    }

    if ((cmd === 'ls' && (!arg || arg === 'projects')) || cmd === 'projects') {
      const list = projects
        .map((p) => `  ${p.slug.padEnd(16)} [${p.category}]  ${p.title} (${p.year})`)
        .join('\n');
      pushEntry(
        trimmed,
        `${list}\n\nDetails anzeigen mit: cat <slug> (z. B. cat geoverse)`
      );
      return;
    }

    if (cmd === 'collaborators' || cmd === 'team' || cmd === 'mitwirkende') {
      const byPerson = new Map<string, { url?: string; projects: string[] }>();
      for (const p of projects) {
        for (const c of p.collaborators ?? []) {
          const entry = byPerson.get(c.name) ?? { url: c.url, projects: [] };
          if (c.url && !entry.url) entry.url = c.url;
          entry.projects.push(p.title);
          byPerson.set(c.name, entry);
        }
      }
      const lines = Array.from(byPerson.entries())
        .sort((a, b) => b[1].projects.length - a[1].projects.length || a[0].localeCompare(b[0], 'de'))
        .map(([name, info]) => {
          const suffix = info.url ? ` · ${info.url}` : '';
          return `  ${name.padEnd(24)} ${info.projects.join(', ')}${suffix}`;
        });
      pushEntry(
        trimmed,
        `Mitwirkende über alle Projekte (${lines.length} Personen):\n\n${lines.join('\n')}`
      );
      return;
    }

    if (cmd === 'cat') {
      const match = projects.find(
        (p) => p.slug === arg || p.id === arg || p.title.toLowerCase() === arg
      );
      if (!match) {
        pushEntry(
          trimmed,
          `Projekt "${arg || '(leer)'}" nicht gefunden. Nutze "ls projects".`,
          'error'
        );
        return;
      }
      pushEntry(
        trimmed,
        [
          `${match.title} (${match.year}) — ${match.source}`,
          match.tagline,
          '',
          match.summary,
          '',
          `Stack: ${match.techStack.join(', ')}`,
          ...(match.collaborators && match.collaborators.length
            ? [
                `Mitwirkende: ${match.collaborators
                  .map((c) => (c.url ? `${c.name} (${c.url})` : c.name))
                  .join(', ')}`,
              ]
            : []),
          ...(match.links.length
            ? [`Links: ${match.links.map((l) => `${l.label}: ${l.url}`).join(' | ')}`]
            : []),
        ].join('\n')
      );
      return;
    }

    if (cmd === 'cv') {
      const expLines = experienceIt.map(
        (e) => `  ${e.period.padEnd(18)} ${e.company} — ${e.role}`
      );
      const eduLines = education.map(
        (ed) => `  ${ed.period.padEnd(18)} ${ed.institution} — ${ed.degree}`
      );
      pushEntry(
        trimmed,
        ['Berufserfahrung (IT):', ...expLines, '', 'Bildung:', ...eduLines].join('\n')
      );
      return;
    }

    if (cmd === 'skills') {
      const lines = skillCategories.map(
        (c) => `  ${c.title}:\n    ${c.items.join(', ')}`
      );
      pushEntry(trimmed, lines.join('\n\n'));
      return;
    }

    if (cmd === 'theme') {
      if (arg === 'dark') {
        onSetTheme('dark');
        pushEntry(trimmed, 'Theme gesetzt auf: dark', 'accent');
      } else if (arg === 'light') {
        onSetTheme('light');
        pushEntry(trimmed, 'Theme gesetzt auf: light', 'accent');
      } else if (!arg || arg === 'toggle') {
        const next: Theme = theme === 'dark' ? 'light' : 'dark';
        onToggleTheme();
        pushEntry(trimmed, `Theme umgeschaltet: ${theme} → ${next}`, 'accent');
      } else {
        pushEntry(trimmed, 'Nutzung: theme [dark|light|toggle]', 'error');
      }
      return;
    }

    if (cmd === 'bench' || cmd === 'benchmark') {
      pushEntry(
        trimmed,
        'Öffne Pathfinding-Vergleich für alle 7 Suchalgorithmen auf dem aktuellen Gitter…',
        'accent'
      );
      setActiveTab('algo');
      setAutoRunRequest({ id: autoRunCounter.current++, algo: 'astar', benchmark: true });
      return;
    }

    if (cmd === 'algo' || cmd === 'astar' || cmd === 'pathfinding') {
      const normalized = arg.replace('-', '').replace('*', 'star');
      const chosen: AlgoKind =
        arg === ''
          ? 'astar'
          : ALGO_ORDER.includes(normalized as AlgoKind)
            ? (normalized as AlgoKind)
            : 'astar';
      if (arg !== '' && !ALGO_ORDER.includes(normalized as AlgoKind)) {
        pushEntry(
          trimmed,
          `Unbekannter Algorithmus "${arg}". Verfügbar: ${ALGO_ORDER.join(', ')}`,
          'error'
        );
        return;
      }
      pushEntry(
        trimmed,
        `Starte ${ALGO_META[chosen].label}-Visualizer (${ALGO_META[chosen].description})…`,
        'accent'
      );
      setActiveTab('algo');
      setAutoRunRequest({ id: autoRunCounter.current++, algo: chosen });
      return;
    }

    if (cmd === 'sort') {
      const chosen: SortAlgoKind =
        arg === ''
          ? 'quick'
          : SORT_ORDER.includes(arg as SortAlgoKind)
            ? (arg as SortAlgoKind)
            : 'quick';
      if (arg !== '' && !SORT_ORDER.includes(arg as SortAlgoKind)) {
        pushEntry(
          trimmed,
          `Unbekannter Sortieralgorithmus "${arg}". Verfügbar: ${SORT_ORDER.join(', ')}`,
          'error'
        );
        return;
      }
      pushEntry(
        trimmed,
        `Starte ${SORT_META[chosen].label}sort (${SORT_META[chosen].complexity})…`,
        'accent'
      );
      setActiveTab('sort');
      setSortAutoRunRequest({ id: autoRunCounter.current++, algo: chosen });
      return;
    }

    if (cmd === 'mst' || cmd === 'graph') {
      const chosen: MstAlgoKind =
        arg === ''
          ? 'kruskal'
          : MST_ORDER.includes(arg as MstAlgoKind)
            ? (arg as MstAlgoKind)
            : 'kruskal';
      if (arg !== '' && !MST_ORDER.includes(arg as MstAlgoKind)) {
        pushEntry(
          trimmed,
          `Unbekannter MST-Algorithmus "${arg}". Verfügbar: ${MST_ORDER.join(', ')}`,
          'error'
        );
        return;
      }
      pushEntry(
        trimmed,
        `Starte ${MST_META[chosen].label} (${MST_META[chosen].complexity})…`,
        'accent'
      );
      setActiveTab('mst');
      setMstAutoRunRequest({ id: autoRunCounter.current++, algo: chosen });
      return;
    }

    if (cmd === 'open') {
      const valid = ['projects', 'cv', 'skills', 'contact'];
      if (!valid.includes(arg)) {
        pushEntry(trimmed, `Nutzung: open <${valid.join('|')}>`, 'error');
        return;
      }
      document.getElementById(arg)?.scrollIntoView({ behavior: 'smooth' });
      pushEntry(trimmed, `Scrolle zu #${arg}…`, 'dim');
      return;
    }

    pushEntry(
      trimmed,
      `Unbekannter Befehl: "${cmd}". Tippe "help" für verfügbare Kommandos.`,
      'error'
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      executeCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const next = Math.min(historyIdx + 1, history.length - 1);
      setHistoryIdx(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput('');
      } else {
        const next = historyIdx - 1;
        setHistoryIdx(next);
        setInput(history[next]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const val = input.trim().toLowerCase();
      if (!val) return;
      const projectMatches = projects.map((p) => `cat ${p.slug}`);
      const all = [...KNOWN_COMMANDS, ...projectMatches];
      const match = all.find((c) => c.startsWith(val));
      if (match) setInput(match);
    }
  };

  return (
    <div className="console-window no-print" aria-label="Interaktives Terminal & Algorithmen-Labor">
      <div className="console-titlebar">
        <div className="console-tabs" role="tablist" aria-label="Konsole Modus">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'terminal'}
            className={`console-tab ${activeTab === 'terminal' ? 'active' : ''}`}
            onClick={() => setActiveTab('terminal')}
          >
            <Terminal size={12} aria-hidden="true" />
            <span>Terminal</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'algo'}
            className={`console-tab ${activeTab === 'algo' ? 'active' : ''}`}
            onClick={() => setActiveTab('algo')}
          >
            <Route size={12} aria-hidden="true" />
            <span>Suche</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'sort'}
            className={`console-tab ${activeTab === 'sort' ? 'active' : ''}`}
            onClick={() => setActiveTab('sort')}
          >
            <BarChart3 size={12} aria-hidden="true" />
            <span>Sortieren</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'mst'}
            className={`console-tab ${activeTab === 'mst' ? 'active' : ''}`}
            onClick={() => setActiveTab('mst')}
          >
            <Network size={12} aria-hidden="true" />
            <span>MST</span>
          </button>
        </div>

        <span className="console-host">anton@paderborn:~$</span>
      </div>

      {activeTab === 'terminal' && (
        <>
          <div
            ref={bodyRef}
            className="terminal-body"
            onClick={() => inputRef.current?.focus()}
            role="log"
            aria-live="polite"
          >
            {entries.map((entry) => (
              <div key={entry.id} className="term-entry">
                {entry.command && (
                  <div className="term-cmd-line">
                    <span className="term-prompt">anton@paderborn:~$</span>
                    <span>{entry.command}</span>
                  </div>
                )}
                <pre className={`term-output ${entry.tone ?? 'normal'}`}>
                  {entry.output}
                </pre>
              </div>
            ))}
          </div>

          <div className="terminal-input-bar">
            <span className="term-prompt">anton@paderborn:~$</span>
            <input
              ref={inputRef}
              type="text"
              className="terminal-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Befehl eingeben… (z. B. help, bench, sort merge, mst prim)"
              aria-label="Terminal-Befehl"
              autoComplete="off"
              spellCheck={false}
            />
          </div>

          <div className="quick-chips" aria-label="Schnellbefehle">
            {['neofetch', 'algo', 'sort quick', 'mst kruskal', 'bench', 'help'].map((cmd) => (
              <button
                key={cmd}
                type="button"
                className="chip-btn"
                onClick={() => executeCommand(cmd)}
              >
                {cmd}
              </button>
            ))}
          </div>
        </>
      )}

      {activeTab === 'algo' && (
        <PathfindingLab theme={theme} autoRunRequest={autoRunRequest} />
      )}

      {activeTab === 'sort' && (
        <SortingLab theme={theme} autoRunRequest={sortAutoRunRequest} />
      )}

      {activeTab === 'mst' && (
        <GraphLab theme={theme} autoRunRequest={mstAutoRunRequest} />
      )}
    </div>
  );
}
