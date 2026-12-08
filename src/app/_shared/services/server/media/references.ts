import type { LocalData } from '../../local/types';
import { assertConfirmedMedia, mediaReferences, newMediaReferences } from '../../media/references';
import { storageConfig } from './neonStorage';
import { mediaStore } from './store';


export async function validateMediaReferences(name: string, args: unknown[], data: LocalData) {
  const remote = newMediaReferences(mediaReferences(name, args, data));
  if (!remote.length) return;
  const registry = await mediaStore(storageConfig()).read();
  assertConfirmedMedia(remote, registry.entries);
}
