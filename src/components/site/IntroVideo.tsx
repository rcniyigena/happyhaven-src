import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { assetUrl } from "@/lib/assets";
import introVideo from "@/assets/happyhaven-intro.mp4.asset.json";
import compatibleVideo from "@/assets/happyhaven-intro.webm.asset.json";

const SEEN_KEY = "hh_intro_seen";

export function IntroVideo() {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(SEEN_KEY)) setOpen(true);
    } catch {
      setOpen(true);
    }
  }, []);

  const close = () => {
    try {
      window.localStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* storage unavailable — still close */
    }
    videoRef.current?.pause();
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome video from Happy Haven"
      className="fixed inset-0 z-50 grid place-items-center bg-deep/80 p-4 backdrop-blur-sm"
      onClick={close}
    >
      <div
        className="relative w-full max-w-3xl overflow-hidden rounded-3xl bg-deep shadow-lift"
        onClick={(e) => e.stopPropagation()}
      >
        <Button
          variant="ghost"
          size="icon"
          onClick={close}
          aria-label="Close welcome video"
          className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-deep/70 text-deep-foreground transition hover:bg-deep"
        >
          <X className="size-5" />
        </Button>
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          controls
          preload="metadata"
          className="aspect-video w-full"
          onError={() => setFailed(true)}
          onPlaying={() => setFailed(false)}
        >
          <source src={assetUrl(compatibleVideo.url)} type="video/webm" />
          <source src={assetUrl(introVideo.url)} type="video/mp4" />
        </video>
        {failed && (
          <div role="alert" className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm text-deep-foreground">
            <p>The welcome video couldn’t load.</p>
            <Button variant="secondary" onClick={() => {
              setFailed(false);
              videoRef.current?.load();
              void videoRef.current?.play().catch(() => setFailed(true));
            }}>Try again</Button>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3 text-sm text-deep-foreground">
          <p className="opacity-80">Welcome to Happy Haven — turn sound on to listen.</p>
          <Button variant="ghost" onClick={close} className="h-auto whitespace-normal p-0 font-semibold underline underline-offset-4 hover:text-accent">
            Skip and enter the site
          </Button>
        </div>
      </div>
    </div>
  );
}
