import { useCallback, useEffect, useState } from 'react';
import { ContactFooter } from './components/ContactFooter';
import { CvSection } from './components/CvSection';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsSection } from './components/SkillsSection';
import { useTheme } from './hooks/useTheme';

export default function App() {
  const { theme, setTheme, toggleTheme } = useTheme();
  const [focusSignal, setFocusSignal] = useState(0);

  const handleFocusTerminal = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setFocusSignal((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        handleFocusTerminal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleFocusTerminal]);

  return (
    <>
      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        onFocusTerminal={handleFocusTerminal}
      />
      <main>
        <Hero
          theme={theme}
          onSetTheme={setTheme}
          onToggleTheme={toggleTheme}
          focusSignal={focusSignal}
        />
        <ProjectsSection />
        <CvSection />
        <SkillsSection />
      </main>
      <ContactFooter />
    </>
  );
}
