// src/components/Sidebar.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { LogOut, Users, Settings, Upload, FileText } from 'lucide-react';

type Role = 'admin' | 'user';

type SidebarProps = {
  role: Role;
};

export default function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const isActive = (href: string) => pathname.startsWith(href);

  const handleLogout = () => {
    signOut({ callbackUrl: '/login' });
  };

  const links =
    role === 'admin'
      ? [
          { href: '/admin', label: 'Gestion utilisateurs', icon: Users },
          { href: '/admin/cv', label: 'Gestion des CVs', icon: FileText },
        ]
      : [
          { href: '/user', label: 'Mon CV', icon: FileText },
        ];

  return (
    <aside className="w-64 h-screen bg-purple-800 text-white shadow-lg flex flex-col fixed left-0 top-0">
      <div className="p-6 border-b border-purple-600 flex-shrink-0">
        <h1 className="text-2xl font-bold">
          {role === 'admin' ? 'Admin Panel' : 'Mon Espace'}
        </h1>
        {session?.user && (
          <div className="mt-2 text-sm text-purple-200">
            <p className="font-medium truncate">{session.user.name}</p>
            <p className="text-xs truncate">{session.user.email}</p>
          </div>
        )}
      </div>

      <nav className="flex flex-col p-4 space-y-2 flex-1 overflow-y-auto">
        {links.map(link => {
          const IconComponent = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`block px-4 py-3 rounded-lg transition-all duration-200 flex items-center space-x-3
                ${isActive(link.href)
                  ? 'bg-purple-700 font-semibold text-white shadow-lg'
                  : 'hover:bg-purple-700 text-purple-100 hover:text-white'}
              `}
            >
              <IconComponent size={20} />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bouton de déconnexion - toujours visible en bas */}
      <div className="p-4 border-t border-purple-600 flex-shrink-0">
        <button
          onClick={handleLogout}
          className="w-full px-4 py-3 bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700 text-white rounded-lg transition-all duration-300 font-medium flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
        >
          <LogOut size={18} />
          <span>Se déconnecter</span>
        </button>
      </div>
    </aside>
  );
}
