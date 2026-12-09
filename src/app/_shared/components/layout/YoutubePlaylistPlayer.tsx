'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPause, faPlay, faVolumeHigh, faVolumeXmark, faXmark, faMusic } from '@fortawesome/free-solid-svg-icons';

const PLAYLIST_ID = 'PLTRU2u_bXJop_-ypehMMWgKUv1J-edMWI';
const DISMISS_KEY = 'cg-yt-player-dismissed';

type YTPlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  getVideoData: () => { title?: string };
  destroy: () => void;
};

declare global {
  interface Window {
    YT?: { Player: new (target: HTMLElement, options: Record<string, unknown>) => YTPlayer; PlayerState: { PLAYING: number } };
    onYouTubeIframeAPIReady?: () => void;
  }
}

export function YoutubePlaylistPlayer({ visible }: { visible: boolean }) {
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [dismissed, setDismissed] = useState(true);
  const [title, setTitle] = useState('');
  const [revealed, setRevealed] = useState(false);
  const mountRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    try { setDismissed(window.sessionStorage.getItem(DISMISS_KEY) === '1'); } catch { setDismissed(false); }
  }, []);

  useEffect(() => { if (visible) setRevealed(true); }, [visible]);

  // Mounts outside React's tree: the YouTube API replaces this element with its own
  // <iframe>, and React must never know about or re-diff that child (see insertBefore
  // crashes if a React-rendered node is handed directly to YT.Player).
  useEffect(() => {
    if (dismissed || !revealed || !mountRef.current) return;
    let active = true;
    const mount = document.createElement('div');
    mountRef.current.appendChild(mount);
    const create = () => {
      if (!active || playerRef.current) return;
      playerRef.current = new window.YT!.Player(mount, {
        height: '1',
        width: '1',
        playerVars: { listType: 'playlist', list: PLAYLIST_ID, autoplay: 1, mute: 1, playsinline: 1, controls: 0, modestbranding: 1, rel: 0 },
        events: {
          onReady: (event: { target: YTPlayer }) => { if (active) { event.target.mute(); event.target.playVideo(); setReady(true); setTitle(event.target.getVideoData().title ?? ''); } },
          onStateChange: (event: { target: YTPlayer; data: number }) => {
            if (!active) return;
            if (event.data === 0 || event.data === 2) setPlaying(false);
            if (event.data === window.YT?.PlayerState.PLAYING) setPlaying(true);
            setTitle(event.target.getVideoData().title ?? '');
          }
        }
      });
    };
    const previous = window.onYouTubeIframeAPIReady;
    const onApiReady = () => { previous?.(); create(); };
    if (window.YT?.Player) create();
    else {
      window.onYouTubeIframeAPIReady = onApiReady;
      if (!document.getElementById('cg-yt-iframe-api')) {
        const script = document.createElement('script');
        script.id = 'cg-yt-iframe-api';
        script.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(script);
      }
    }
    return () => {
      active = false;
      if (window.onYouTubeIframeAPIReady === onApiReady) window.onYouTubeIframeAPIReady = previous;
      playerRef.current?.destroy();
      playerRef.current = null;
      mount.remove();
    };
  }, [dismissed, revealed]);

  const togglePlay = () => { if (!playerRef.current) return; playing ? playerRef.current.pauseVideo() : playerRef.current.playVideo(); setPlaying(!playing); };
  const toggleMute = () => { if (!playerRef.current) return; muted ? playerRef.current.unMute() : playerRef.current.mute(); setMuted(!muted); };
  const dismiss = () => { setDismissed(true); try { window.sessionStorage.setItem(DISMISS_KEY, '1'); } catch { /* storage unavailable */ } };

  return (
    <>
      <div ref={mountRef} className="pointer-events-none fixed -left-[9999px] -top-[9999px] h-px w-px overflow-hidden" />
      <AnimatePresence initial={false}>
        {!dismissed && visible && (
          <motion.div
            role="group" aria-label="Playlist Coração Gaúcho"
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
            transition={{ duration: reduceMotion ? 0 : .2, ease: [.23, 1, .32, 1] }}
            className="cg-float-left fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-[140] flex h-12 w-[min(17.5rem,calc(100vw-5.5rem))] items-center gap-1.5 rounded-full border border-white/15 bg-gaucho-night/95 pl-1 pr-1 text-white shadow-[0_8px_25px_rgba(0,0,0,.3)] backdrop-blur sm:left-6 sm:gap-2"
          >
            {ready ? <button type="button" onClick={togglePlay} aria-label={playing ? 'Pausar música' : 'Tocar música'} className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gaucho-gold text-gaucho-ink hover:bg-gaucho-snow">
              <FontAwesomeIcon icon={playing ? faPause : faPlay} className="text-sm" />
            </button> : <a href={`https://www.youtube.com/playlist?list=${PLAYLIST_ID}`} target="_blank" rel="noopener noreferrer" aria-label="Abrir playlist no YouTube" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gaucho-gold text-gaucho-ink hover:bg-gaucho-snow">
              <FontAwesomeIcon icon={faPlay} className="text-sm" />
            </a>}
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 text-[10px] font-bold text-gaucho-gold"><FontAwesomeIcon icon={faMusic} />{ready && playing ? 'Tocando agora' : 'Playlist'}</p>
              <p className="truncate text-xs font-bold text-white/90">{title || 'Coração Gaúcho'}</p>
            </div>
            {ready && <button type="button" onClick={toggleMute} aria-label={muted ? 'Ativar som' : 'Silenciar'} className="flex size-9 shrink-0 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-gaucho-gold">
              <FontAwesomeIcon icon={muted ? faVolumeXmark : faVolumeHigh} className="text-xs" />
            </button>}
            <button type="button" onClick={dismiss} aria-label="Fechar player" className="flex size-9 shrink-0 items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white">
              <FontAwesomeIcon icon={faXmark} className="text-xs" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
