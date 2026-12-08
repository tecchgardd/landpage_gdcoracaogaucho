import { AccountShell } from '@/app/(areadoaluno)/(portal)/_components/account/AccountShell'; import { OrderDetails } from '@/app/(areadoaluno)/(portal)/_components/account/OrderDetails'; export default async function Page(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  return <AccountShell title="Detalhes do pedido"><OrderDetails id={Number(params.id)} /></AccountShell>;
}
