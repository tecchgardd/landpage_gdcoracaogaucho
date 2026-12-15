import './globals.css';
import { StaffAutoLogout } from './_components/StaffAutoLogout';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <><StaffAutoLogout />{children}</>;
}
