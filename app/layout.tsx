import { LanguageProvider } from './context/LanguageContext';
import './globals.css';

export const metadata = { title: 'Sankalp – Voice Goal Planner', description: 'Vernacular voice-first financial planning' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hi">
      <body>
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}