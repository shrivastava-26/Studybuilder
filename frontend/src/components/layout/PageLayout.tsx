import { ReactNode } from 'react';
import AppShell from './AppShell';

const PageLayout = ({ children }: { children: ReactNode }) => (
  <AppShell>{children}</AppShell>
);

export default PageLayout;
