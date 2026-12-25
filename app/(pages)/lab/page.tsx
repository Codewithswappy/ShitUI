import type { Metadata } from 'next';
import { LabWorkbench } from './LabWorkbench';
import { LabAuthGate } from './LabAuthGate';

export const metadata: Metadata = {
  title: 'Lab & Component Workbench',
  description:
    'Isolated developer workbench to prototype, animate, and test experimental ShitUI components without touching production code.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function LabPage() {
  return (
    <LabAuthGate>
      <LabWorkbench />
    </LabAuthGate>
  );
}
