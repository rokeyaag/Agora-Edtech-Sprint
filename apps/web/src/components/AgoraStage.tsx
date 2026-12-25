'use client';

import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Radio, Video, VideoOff } from 'lucide-react';
import type { AgoraTokenPayload, UserRole } from '@classarena/shared';

interface Participant {
  userId: string;
  name: string;
  role: UserRole;
}

interface FloatingReaction {
  id: string;
  userName: string;
  emoji: string;
}

interface AgoraStageProps {
  agora: AgoraTokenPayload | null;
  currentUser: { userId: string; name: string; role: UserRole };
  participants: Participant[];
  reactions: FloatingReaction[];
}

export function AgoraStage({ agora, currentUser, participants, reactions }: AgoraStageProps) {
  const localVideoRef = useRef<HTMLDivElement | null>(null);
  const remoteContainerRef = useRef<HTMLDivElement | null>(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [agoraConnected, setAgoraConnected] = useState(false);
  const [hasLocalVideo, setHasLocalVideo] = useState(false);
  const [mediaNotice, setMediaNotice] = useState<string | null>(null);

  const tracksRef = useRef<{
    audio?: { setEnabled: (v: boolean) => Promise<void>; close: () => void };
    video?: { setEnabled: (v: boolean) => Promise<void>; close: () => void };
    leave?: () => Promise<void>;
  }>({});

  useEffect(() => {
    if (!agora?.configured || !agora.appId || !agora.token) {
      return;
    }

    let cancelled = false;

    async function joinAgora() {
      const AgoraRTC = (await import('agora-rtc-sdk-ng')).default;
      if (cancelled) return;

      const client = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });

      client.on('user-published', async (remoteUser, mediaType) => {
        await client.subscribe(remoteUser, mediaType);
        if (mediaType === 'video' && remoteContainerRef.current) {
          const tileId = `agora-remote-${remoteUser.uid}`;
          let tile = document.getElementById(tileId);
          if (!tile) {
            tile = document.createElement('div');
            tile.id = tileId;
            tile.className = 'aspect-video w-full overflow-hidden rounded-2xl bg-slate-900';
            remoteContainerRef.current.appendChild(tile);
          }
          remoteUser.videoTrack?.play(tile);
        }
        if (mediaType === 'audio') {
          remoteUser.audioTrack?.play();
        }
      });

      client.on('user-unpublished', (remoteUser) => {
        const tile = document.getElementById(`agora-remote-${remoteUser.uid}`);
        tile?.remove();
      });

      await client.join(agora!.appId!, agora!.channel, agora!.token, agora!.uid);
      setMediaNotice(null);
      setAgoraConnected(true);

      const audioTrack = await AgoraRTC.createMicrophoneAudioTrack().catch(() => null);
      const videoTrack = await AgoraRTC.createCameraVideoTrack().catch(() => null);

      if (cancelled) {
        audioTrack?.close();
        videoTrack?.close();
        await client.leave();
        return;
      }

      tracksRef.current = {
        audio: audioTrack ?? undefined,
        video: videoTrack ?? undefined,
        leave: async () => {
          audioTrack?.close();
          videoTrack?.close();
          await client.leave();
        },
      };

      const toPublish = [audioTrack, videoTrack].filter(
        (t): t is NonNullable<typeof t> => t !== null
      );

      if (videoTrack && localVideoRef.current) {
        videoTrack.play(localVideoRef.current);
        setHasLocalVideo(true);
      } else {
        setHasLocalVideo(false);
      }

      if (toPublish.length > 0) {
        await client.publish(toPublish);
      }

      if (!audioTrack && !videoTrack) {
        setMediaNotice('Connected to Agora channel (no camera/mic detected or permission blocked).');
      } else if (!videoTrack) {
        setMediaNotice('Audio connected (no camera detected).');
      }
    }

    void joinAgora().catch((err) => {
      setAgoraConnected(false);
      setHasLocalVideo(false);
      setMediaNotice(
        err instanceof Error ? `Agora connection fallback: ${err.message}` : 'Agora connection failed.'
      );
    });

    return () => {
      cancelled = true;
      void tracksRef.current.leave?.();
      setAgoraConnected(false);
      setHasLocalVideo(false);
    };
  }, [agora]);

  async function toggleMic() {
    const next = !micOn;
    setMicOn(next);
    await tracksRef.current.audio?.setEnabled(next);
  }

  async function toggleCam() {
    const next = !camOn;
    setCamOn(next);
    await tracksRef.current.video?.setEnabled(next);
  }

  return (
    <div className="relative flex flex-col justify-between rounded-3xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
            <Radio className="h-3 w-3 animate-pulse" />
            {agoraConnected ? 'Agora Live RTC' : 'Studio Demo Stage'}
          </span>
          {!agora?.configured && (
            <span className="text-[11px] text-slate-400">
              Add AGORA_APP_ID &amp; AGORA_APP_CERTIFICATE in apps/api/.env for live WebRTC
            </span>
          )}
          {mediaNotice && <span className="text-[11px] text-amber-300">{mediaNotice}</span>}
        </div>
        <span className="text-xs text-slate-400">{participants.length} in room</span>
      </div>

      {/* Video grid */}
      <div className="relative grid min-h-[300px] gap-3 sm:min-h-[380px] sm:grid-cols-2">
        {/* Local tile */}
        <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-indigo-950/60">
          <div ref={localVideoRef} className="h-full w-full" />
          {(!agoraConnected || !hasLocalVideo || !camOn) && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-600/30 text-2xl font-bold text-indigo-200 ring-2 ring-indigo-500/40">
                {currentUser.name.slice(0, 1).toUpperCase()}
              </div>
              <span className="mt-2 text-xs text-slate-300">
                {camOn ? 'Stage Ready' : 'Camera Muted'}
              </span>
            </div>
          )}
          <div className="absolute bottom-2.5 left-2.5 rounded-lg bg-slate-950/80 px-2.5 py-1 text-xs font-medium text-white">
            {currentUser.name} (You · {currentUser.role})
          </div>
        </div>

        {/* Remote participants */}
        {agoraConnected ? (
          <div ref={remoteContainerRef} className="contents" />
        ) : (
          participants
            .filter((p) => p.userId !== currentUser.userId)
            .slice(0, 3)
            .map((p) => (
              <div
                key={p.userId}
                className="relative flex aspect-video items-center justify-center overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/80"
              >
                <div className="flex flex-col items-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600/20 text-xl font-bold text-emerald-300 ring-1 ring-emerald-500/30">
                    {p.name.slice(0, 1).toUpperCase()}
                  </div>
                  <span className="mt-2 text-xs text-slate-400">Connected live</span>
                </div>
                <div className="absolute bottom-2.5 left-2.5 rounded-lg bg-slate-950/80 px-2.5 py-1 text-xs font-medium text-slate-200">
                  {p.name} ({p.role})
                </div>
              </div>
            ))
        )}

        {/* Floating emoji reactions */}
        <div className="pointer-events-none absolute bottom-4 right-4 flex gap-2">
          {reactions.map((r) => (
            <div
              key={r.id}
              className="animate-float-up rounded-full bg-slate-900/90 px-2.5 py-1 text-lg shadow-lg"
            >
              {r.emoji}
            </div>
          ))}
        </div>
      </div>

      {/* Media controls */}
      <div className="mt-4 flex items-center justify-center gap-3 border-t border-slate-800/80 pt-4">
        <button
          onClick={toggleMic}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            micOn
              ? 'bg-slate-800 text-slate-100 hover:bg-slate-700'
              : 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40'
          }`}
        >
          {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
          {micOn ? 'Mic On' : 'Mic Off'}
        </button>

        <button
          onClick={toggleCam}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            camOn
              ? 'bg-slate-800 text-slate-100 hover:bg-slate-700'
              : 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40'
          }`}
        >
          {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
          {camOn ? 'Camera On' : 'Camera Off'}
        </button>
      </div>
    </div>
  );
}
