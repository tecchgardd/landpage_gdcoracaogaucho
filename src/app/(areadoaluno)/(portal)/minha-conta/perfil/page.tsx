import { AccountShell } from '@/app/(areadoaluno)/(portal)/_components/account/AccountShell';
import { ProfileForm } from '@/app/(areadoaluno)/(portal)/_components/account/ProfileForm';
import { PasswordChange } from '@/app/(areadoaluno)/(portal)/_components/account/PasswordChange';
import { localDataMode } from '@/app/_shared/services/local/mode';

export default function Page() {
  return <AccountShell title="Meus dados"><div className="space-y-6"><ProfileForm />{localDataMode && <PasswordChange change />}</div></AccountShell>;
}
