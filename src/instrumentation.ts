// Ao subir o servidor (modo server): liga o relógio dos WhatsApps agendados (lembretes da cota e do termo).
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.NEXT_PUBLIC_DATA_MODE !== 'server') return;
  const { startWhatsappTicker } = await import('./app/_shared/services/server/whatsapp');
  startWhatsappTicker();
}
