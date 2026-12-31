import { bacaVideo } from "@/lib/video";

export default function Video({ url, judul }) {
  const v = bacaVideo(url);
  if (!v) return null;
  return (
    <div>
      <div className={`panel bg-foreground ${v.tegak ? "mx-auto h-[min(75dvh,38rem)] max-w-sm" : "aspect-video"}`}>
        <iframe src={v.src} title={judul} loading="lazy" allow="encrypted-media; fullscreen; picture-in-picture" allowFullScreen className="size-full border-0" />
      </div>
      <a href={url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-bold underline">Buka di sumber asli</a>
    </div>
  );
}
