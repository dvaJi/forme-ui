import { TiltCard } from "./tilt-card";

const places = [
  { src: "/images/dunes.webp", title: "Erg Chebbi", meta: "Morocco · 31°N" },
  { src: "/images/lake.webp", title: "String Lake", meta: "Wyoming · 43°N" },
];

export function TiltCardDemo() {
  return (
    <div className="grid w-full max-w-xl gap-5 sm:grid-cols-2">
      {places.map((place) => (
        <TiltCard key={place.title}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={place.src} alt="" className="aspect-[4/5] w-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 bg-black/45 p-4 text-white backdrop-blur-sm">
            <p className="text-title-2-semibold">{place.title}</p>
            <p className="text-caption-1-regular text-white/75">{place.meta}</p>
          </div>
        </TiltCard>
      ))}
    </div>
  );
}
