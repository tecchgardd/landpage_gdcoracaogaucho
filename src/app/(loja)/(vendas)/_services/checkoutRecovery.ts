import { deleteCookie, readCookie, writeCookie } from '@/app/_shared/utils/cookies';
import { browserDataMode } from '@/app/_shared/services/local/mode';

// Cookie estritamente necessário: guarda só o número do último pedido para retomar o status
// na volta do gateway (ou se a pessoa fechar a aba e voltar depois). Expira em 2 dias.
const ORDER_COOKIE = 'cg_checkout_order';
const LOCAL_ORDER_KEY = 'cg-fluxos-ultimo-pedido';
export function rememberCheckoutOrder(orderId: number) {
  if (browserDataMode) { localStorage.setItem(LOCAL_ORDER_KEY, String(orderId)); return; }
  writeCookie(ORDER_COOKIE, String(orderId), 2 * 24 * 60 * 60);
}
export function recoverCheckoutOrder() {
  const id = Number(browserDataMode ? localStorage.getItem(LOCAL_ORDER_KEY) : readCookie(ORDER_COOKIE));
  return Number.isInteger(id) && id > 0 ? id : null;
}
export function forgetCheckoutOrder() {
  if (browserDataMode) { localStorage.removeItem(LOCAL_ORDER_KEY); return; }
  deleteCookie(ORDER_COOKIE);
}
