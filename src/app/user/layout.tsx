import Sidebar from '../components/Sidebar';

export default function UserLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar role="user" />
      <main className="flex-1 ml-64 bg-gray-100">{children}</main>
    </div>
  );
}
