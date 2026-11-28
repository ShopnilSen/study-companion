import type { Metadata } from 'next';
import './globals.css';
import './pages.css';
import './workspace.css';
import './modules.css';
import './arena.css';
import './responsive.css';
import './files.css';
import './community.css';
import './ai-workspace.css';
import { AppProvider } from '@/lib/store';
import { LanguageProvider } from '@/lib/i18n';
import { AppShell } from '@/components/AppShell';
import { ToastHost } from '@/components/ToastHost';

export const metadata: Metadata = {
  title: 'WS AI — Your AI companion for mastering university life',
  description:
    'WS AI turns courses, notes, deadlines and exams into a clear plan — with a course-aware AI companion, learning paths and professor boss battles. Demonstration mode, no credentials required.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppProvider>
          <LanguageProvider>
            <AppShell>{children}</AppShell>
            <ToastHost />
          </LanguageProvider>
        </AppProvider>
      </body>
    </html>
  );
}
