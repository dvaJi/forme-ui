import { Marquee } from "./marquee";

const tags = [
  "Data Table",
  "Calendar",
  "Toast",
  "OTP Input",
  "Area Chart",
  "Prompt Input",
  "Drawer",
  "Sortable List",
  "Dock",
  "Lightbox",
];

const photos = ["coast", "dunes", "forest", "lake", "meadow", "aurora", "city"];

export function MarqueeDemo() {
  return (
    <div className="flex w-full flex-col gap-4">
      <Marquee label="Components" duration={30}>
        {tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-border bg-card px-3.5 py-1.5 text-body-2-medium whitespace-nowrap"
          >
            {tag}
          </span>
        ))}
      </Marquee>
      <Marquee label="Photographs" duration={45} reverse>
        {photos.map((photo) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={photo}
            src={`/images/${photo}.webp`}
            alt=""
            className="h-28 w-40 rounded-2xl object-cover"
          />
        ))}
      </Marquee>
    </div>
  );
}
