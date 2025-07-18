import { ReactNode } from 'react';
import Sidebar from '@/app/components/Sidebar';

export default function UserStatusLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="user" />
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}
