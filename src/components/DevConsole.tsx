import { useEffect, useRef, useState } from 'react';
import { Sparkles, Terminal } from 'lucide-react';
import { education, experienceIt } from '../data/cv';
import { profile } from '../data/profile';
import { projects } from '../data/projects';
import { skillCategories } from '../data/skills';
import type { Theme } from '../hooks/useTheme';
import {
  ALGO_META,
  PathfindingLab,
  type AlgoKind,
  type AutoRunRequest,
} from './PathfindingLab';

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

const KNOWN_COMMANDS = [
  'help',
  'whoami',
  'neofetch',
  'ls projects',
  'cat ',
  'cv',
  'skills',
  'theme dark',
  'theme light',
  'theme toggle',
  'algo',
  'algo astar',
  'algo dijkstra',
  'algo bfs',
  'algo dfs',
  'algo greedy',
  'algo bibfs',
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
    `                    Theme:    ${theme} (${viewport})`,
  ].join('\n');
}

export function DevConsole({
  theme,
  onSetTheme,
  onToggleTheme,
  focusSignal,
}: DevConsoleProps) {
  const [activeTab, setActiveTab] = useState<'terminal' | 'algo'>('terminal');
  const [autoRunRequest, setAutoRunRequest] = useState<AutoRunRequest | null>(null);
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
        'Tipp: "help" zeigt alle Befehle, "theme toggle" wechselt den Modus, "algo" startet den A*-Visualizer.',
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
          '  cat <slug>         Projektdetails (z. B. cat stagehopper)',
          '  cv                 Stationen aus Bildung & Beruf',
          '  skills             Tech-Stack nach Kategorie',
          '  theme <dark|light|toggle>',
          '                     Farbmodus live umschalten',
          '  algo [name]        Suchalgorithmus starten (astar|dijkstra|bfs|dfs|greedy|bibfs)',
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

    if (cmd === 'algo' || cmd === 'astar' || cmd === 'pathfinding') {
      const validAlgos: AlgoKind[] = ['astar', 'dijkstra', 'bfs', 'dfs', 'greedy', 'bibfs'];
      const normalized = arg.replace('-', '').replace('*', 'star');
      const chosen: AlgoKind =
        arg === ''
          ? 'astar'
          : validAlgos.includes(normalized as AlgoKind)
            ? (normalized as AlgoKind)
            : 'astar';
      if (arg !== '' && !validAlgos.includes(normalized as AlgoKind)) {
        pushEntry(
          trimmed,
          `Unbekannter Algorithmus "${arg}". Verfügbar: ${validAlgos.join(', ')}`,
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
    <div className="console-window no-print" aria-label="Interaktive Entwicklerkonsole">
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
            <span>&gt;_ Terminal</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'algo'}
            className={`console-tab ${activeTab === 'algo' ? 'active' : ''}`}
            onClick={() => setActiveTab('algo')}
          >
            <Sparkles size={12} aria-hidden="true" />
            <span>Suchalgorithmen</span>
          </button>
        </div>

        <span className="console-host">anton@paderborn:~$</span>
      </div>

      {activeTab === 'terminal' ? (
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
              placeholder="Befehl eingeben… (z. B. help, ls projects, algo)"
              aria-label="Terminal-Befehl"
              autoComplete="off"
              spellCheck={false}
            />
          </div>

          <div className="quick-chips" aria-label="Schnellbefehle">
            {['neofetch', 'ls projects', 'theme toggle', 'algo', 'help'].map((cmd) => (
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
      ) : (
        <PathfindingLab theme={theme} autoRunRequest={autoRunRequest} />
      )}
    </div>
  );
}
