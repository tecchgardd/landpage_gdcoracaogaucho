import { currentAccount, register, requireAccount, saveProfile, sessionFrom, signIn, signOutLocal, uid } from './accounts';
import { localProduct, orderStatus, publicLocalEvents } from './catalog';
import { cartItems, createCartOrder, editCart, ownOrder, retryOrder, upsertCart, validateCart } from './commerce';
import { LocalError } from './mode';
import { onlineRequest } from './online';
import { trialAlbum, trialCourse } from './seed';
import { isDemoAdminUsername, signInDemoAdmin } from './staffSession';
import { readLocal } from './storage';
import type { LocalOrder } from './types';

const paymentLabel = {
  PENDENTE: 'Aguardando pagamento', PAGO: 'Pago', FALHOU: 'Pagamento falhou',
  EXPIRADO: 'Reserva expirada', CANCELADO: 'Cancelado', ESTORNADO: 'Estornado'
};

export const orderLabel = (order: LocalOrder) => paymentLabel[orderStatus(order)];
const checkoutResult = (order: LocalOrder) => ({ success: true, data: {
  orderId: order.id, paymentId: order.id, checkoutSessionId: null, checkoutUrl: `/checkout/local/${order.id}`, status: orderStatus(order)
} });
const orderResult = (order: LocalOrder) => ({
  id: order.id, code: `CG-${String(order.id).padStart(4, '0')}`, createdAt: order.createdAt, total: order.total,
  status: orderStatus(order), statusLabel: orderLabel(order), paymentStatus: orderStatus(order), paymentMethod: order.method,
  items: order.items.map(item => ({ ...item, description: item.name })),
  ...(order.participants ? { participants: order.participants.map(item => item.name) } : {})
});

type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
type Line = Parameters<typeof validateCart>[1][number];

export async function localRequest(method: Method, url: string, payload?: unknown, requestKey?: string): Promise<unknown> {
  const { pathname: path, searchParams } = new URL(url, 'http://local.invalid');
  const segments = path.split('/').slice(1).map(decodeURIComponent);
  const body = (payload ?? {}) as Record<string, unknown>;
  if (path === '/api/auth/sign-in/email' && method === 'POST') {
    const identifier = String(body.email ?? '');
    const password = String(body.password ?? '');
    return isDemoAdminUsername(identifier) ? signInDemoAdmin(password) : signIn(identifier, password);
  }
  if (path === '/api/customer-auth/sign-up' && method === 'POST') return register(body);
  if (path === '/api/auth/sign-out' && method === 'POST') return signOutLocal();
  if (path === '/api/consents' && method === 'POST') return { success: true };
  if (path === '/api/me/profile' && method === 'PATCH') return saveProfile(body);
  const cartKey = segments[3];
  if (path === '/api/cart/items' && method === 'POST') return upsertCart(body as Line);
  if (segments[0] === 'api' && segments[1] === 'cart' && segments[2] === 'items' && cartKey && method === 'PATCH') return editCart(cartKey, body.quantity === undefined ? undefined : Number(body.quantity), Array.isArray(body.holders) ? body.holders : undefined);
  if (segments[0] === 'api' && segments[1] === 'cart' && method === 'DELETE') return editCart(cartKey);
  const lines = Array.isArray(body.items) ? body.items as Line[] : [];
  if (path === '/api/payments/checkout' && method === 'POST') return checkoutResult(await createCartOrder(lines, requestKey ?? uid()));

  const data = readLocal();
  if (path === '/api/auth/get-session' && method === 'GET') return sessionFrom(currentAccount(data));
  if (path === '/api/cart' && method === 'GET') return { items: cartItems(data) };
  if (path === '/api/me/checkout/validate' && method === 'POST') { requireAccount(data); return validateCart(data, lines); }
  if (segments[0] === 'api' && segments[1] === 'public' && method === 'GET') {
    const resource = segments[2];
    const reference = segments[3];
    if (resource === 'empresas') return { data: [] };
    if (resource === 'events') {
      const events = publicLocalEvents(data);
      if (!reference) return events.filter(item => !searchParams.has('type') || item.type === searchParams.get('type'));
      const event = events.find(item => item.slug === reference || String(item.id) === reference);
      if (event) return event;
    }
    if (resource === 'products') {
      const product = localProduct(data);
      if (!reference) return data.product?.status && data.product.status !== 'PUBLICADO' ? [] : [product];
      if (reference === product.id || reference === product.slug) return product;
    }
    if (resource === 'courses') {
      if (!reference) return [trialCourse];
      if (reference === trialCourse.id || reference === trialCourse.slug) return trialCourse;
    }
    if (resource === 'albums') {
      if (!reference) return [trialAlbum];
      if (reference === trialAlbum.id || reference === trialAlbum.slug) {
        return segments[4] === 'photos' ? { data: trialAlbum.images, nextCursor: null, total: trialAlbum.images.length } : trialAlbum;
      }
    }
    throw new LocalError('Item não encontrado.', 404);
  }
  if (segments[0] === 'api' && segments[1] === 'payments') {
    const order = ownOrder(data, Number(segments[2]));
    if (segments[3] === 'status' && method === 'GET') return { success: true, data: {
      orderId: order.id, paymentId: order.id, orderStatus: orderStatus(order), paymentStatus: orderStatus(order), checkoutStatus: null, paidAt: order.paidAt ?? null
    } };
    if (segments[3] === 'retry' && method === 'POST') return checkoutResult(await retryOrder(order.id));
  }
  if (segments[0] === 'api' && segments[1] === 'me') {
    const account = requireAccount(data);
    if (segments[2] === 'profile' && method === 'GET') return account.profile;
    if (segments[2] === 'orders' && method === 'GET') {
      return segments[3] ? orderResult(ownOrder(data, Number(segments[3]))) : { data: data.orders.filter(item => item.accountId === account.id).reverse().map(orderResult) };
    }
    if (segments[2] === 'enrollments' && method === 'GET') return { data: data.enrollments.filter(item => item.accountId === account.id).map(item => {
      const group = data.groups.find(entry => entry.id === item.groupId);
      return { id: item.id, status: item.status, statusLabel: item.status === 'ATIVA' ? 'Confirmada' : 'Cancelada',
        evento: { nome: group?.title, local: group?.place, cidade: group?.city } };
    }) };
    if (segments[2] === 'tickets' && method === 'GET') return { data: data.tickets.filter(item => item.accountId === account.id).map(item => {
      const event = data.events.find(entry => entry.id === item.eventId);
      return { id: item.code, qrcode: item.code, holder: item.holder, holderCpf: item.holderCpf, status: item.access,
        statusLabel: item.access === 'UTILIZADO' ? 'Utilizado' : item.finance === 'PAGO' ? 'Válido' : 'Cancelado',
        evento: { nome: event?.title, local: event?.place, cidade: event?.city } };
    }) };
    if (['courses', 'course-sessions', 'devices', 'lessons'].includes(segments[2])) return onlineRequest(path, method, body, searchParams);
  }
  throw new LocalError('Operação indisponível na demonstração.', 404);
}
