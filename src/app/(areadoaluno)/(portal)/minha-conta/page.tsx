import { AccountDashboard } from '@/app/(areadoaluno)/(portal)/_components/account/AccountDashboard';
import { AccountShell } from '@/app/(areadoaluno)/(portal)/_components/account/AccountShell';

export default function AccountPage() {
  return <AccountShell title="Minha conta"><AccountDashboard /></AccountShell>;
}
