import { AccountShell } from '@/app/(areadoaluno)/(portal)/_components/account/AccountShell';
import { EnrollmentsList } from '@/app/(areadoaluno)/(portal)/_components/account/AccountLists';
import { LocalEnrollments } from '@/app/(areadoaluno)/(portal)/_components/account/LocalEnrollments';
import { localDataMode } from '@/app/_shared/services/local/mode';

export default function Page() {
  return <AccountShell title="Minhas inscrições">{localDataMode ? <LocalEnrollments /> : <EnrollmentsList />}</AccountShell>;
}
