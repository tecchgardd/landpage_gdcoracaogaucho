import type { LocalData } from '../../local/types';
import { assertConfirmedMedia, mediaReferences, newMediaReferences } from '../../media/references';
import { cloudinaryConfig } from './cloudinary';
import { mediaStore } from './store';


export async function validateMediaReferences(name: string, args: unknown[], data: LocalData) {
  const remote = newMediaReferences(mediaReferences(name, args, data));
  if (!remote.length) return;
  const config = cloudinaryConfig();
  const registry = await mediaStore(config).read();
  assertConfirmedMedia(remote, registry.entries, config.cloud);
}
