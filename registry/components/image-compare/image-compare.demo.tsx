/* eslint-disable @next/next/no-img-element */
import { ImageCompare } from "./image-compare";

export function ImageCompareDemo() {
  return (
    <ImageCompare
      className="aspect-[4/3] w-full max-w-2xl"
      beforeLabel="Raw"
      afterLabel="Graded"
      before={
        <img
          src="/images/coast.webp"
          alt="The coastline before grading, flat and grey"
          className="grayscale contrast-75 brightness-110"
        />
      }
      after={<img src="/images/coast.webp" alt="The coastline after grading, peach and violet" />}
    />
  );
}
