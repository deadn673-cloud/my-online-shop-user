import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, PhoneOff, Video, VideoOff } from 'lucide-react';
import { CallSession, Language } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { formatCallDuration } from '../utils/appLogic';

interface CallModalProps {
  session: CallSession | null;
  lang: Language;
  onEndCall: () => void;
}

export function CallModal({ session, lang, onEndCall }: CallModalProps) {
  const t = TRANSLATIONS[lang];
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [muted, setMuted] = useState(false);
  const [cameraOn, setCameraOn] = useState(true);
  const [hasLiveVideo, setHasLiveVideo] = useState(false);
  const [status, setStatus] = useState<'calling' | 'connected'>('calling');
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!session) return;
    setMuted(false);
    setCameraOn(session.mode === 'video');
    setStatus('calling');
    setElapsedSec(0);
    setHasLiveVideo(false);

    const connectTimer = window.setTimeout(() => {
      setStatus('connected');
    }, 1800);

    // Attempt real WebRTC local media preview with graceful fallback
    let cancelled = false;
    if (
      typeof navigator !== 'undefined' &&
      navigator.mediaDevices &&
      navigator.mediaDevices.getUserMedia
    ) {
      navigator.mediaDevices
        .getUserMedia({
          audio: true,
          video: session.mode === 'video',
        })
        .then((stream) => {
          if (cancelled) {
            stream.getTracks().forEach((tr) => tr.stop());
            return;
          }
          streamRef.current = stream;
          if (session.mode === 'video' && videoRef.current) {
            videoRef.current.srcObject = stream;
            setHasLiveVideo(true);
          }
        })
        .catch(() => {
          // Graceful fallback studio preview when camera/mic unavailable or blocked
          setHasLiveVideo(false);
        });
    }

    return () => {
      cancelled = true;
      window.clearTimeout(connectTimer);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
      }
    };
  }, [session]);

  useEffect(() => {
    if (!session || status !== 'connected') return;
    const interval = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [session, status]);

  useEffect(() => {
    if (!streamRef.current) return;
    streamRef.current.getAudioTracks().forEach((track) => {
      track.enabled = !muted;
    });
  }, [muted]);

  useEffect(() => {
    if (!streamRef.current) return;
    streamRef.current.getVideoTracks().forEach((track) => {
      track.enabled = cameraOn;
    });
  }, [cameraOn]);

  if (!session) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#0B1215]/95 backdrop-blur-md flex flex-col items-center justify-between p-6 sm:p-10 text-white animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={session.mode === 'video' ? t.call.videoCall : t.call.voiceCall}
    >
      {/* Top Info */}
      <div className="text-center space-y-1">
        <p className="text-xs font-medium text-white/70">
          {session.mode === 'video' ? t.call.videoCall : t.call.voiceCall}
        </p>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">{session.targetName}</h2>
        <p className="text-sm text-white/80 tabular-nums">
          {session.targetUsername ? `@${session.targetUsername} · ` : ''}
          {status === 'calling' ? t.call.calling : `${t.call.connected} · ${formatCallDuration(elapsedSec)}`}
        </p>
      </div>

      {/* Center Stage: Live Video or Avatar Preview */}
      <div className="relative flex items-center justify-center w-full max-w-2xl aspect-video rounded-3xl overflow-hidden bg-[#152024] border border-white/10">
        {session.mode === 'video' && hasLiveVideo && cameraOn ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover scale-x-[-1]"
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-4 p-6">
            <div
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full text-3xl font-bold flex items-center justify-center shadow-xl"
              style={{ backgroundColor: session.targetColor }}
            >
              {session.targetInitials}
            </div>

            {status === 'connected' && !muted ? (
              <div className="flex items-end gap-1 h-7" aria-hidden="true">
                {[0, 150, 300, 120, 240].map((delay, i) => (
                  <span
                    key={i}
                    className="voice-bar w-1.5 h-6 rounded-full bg-[#34D399]"
                    style={{ animationDelay: `${delay}ms` }}
                  />
                ))}
              </div>
            ) : (
              <p className="text-xs text-white/60">
                {session.mode === 'video' && !cameraOn ? t.call.camOff : t.call.previewFallback}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-pressed={muted}
          aria-label={muted ? t.call.unmute : t.call.mute}
          className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            muted ? 'bg-white text-[#111827]' : 'bg-white/15 hover:bg-white/25 text-white'
          }`}
        >
          {muted ? (
            <MicOff className="w-6 h-6" aria-hidden="true" />
          ) : (
            <Mic className="w-6 h-6" aria-hidden="true" />
          )}
        </button>

        {session.mode === 'video' && (
          <button
            type="button"
            onClick={() => setCameraOn((c) => !c)}
            aria-pressed={!cameraOn}
            aria-label={cameraOn ? t.call.camOff : t.call.camOn}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              !cameraOn ? 'bg-white text-[#111827]' : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
          >
            {cameraOn ? (
              <Video className="w-6 h-6" aria-hidden="true" />
            ) : (
              <VideoOff className="w-6 h-6" aria-hidden="true" />
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onEndCall}
          aria-label={t.call.endCall}
          className="h-14 px-6 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
        >
          <PhoneOff className="w-5 h-5" aria-hidden="true" />
          <span>{t.call.endCall}</span>
        </button>
      </div>
    </div>
  );
}
