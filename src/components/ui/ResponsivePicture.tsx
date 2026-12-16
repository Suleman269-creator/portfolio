import { imageManifest, type ImageKey, type ImageManifestEntry } from "@/lib/image-manifest";
import { cn } from "@/lib/utils";

export interface ResponsivePictureProps {
  /** Manifest key, e.g. "projects/quickbi". */
  image: ImageKey;
  alt: string;
  /** Rendered-size hint for srcset selection, e.g. "100vw" or "(min-width: 768px) 50vw, 100vw". */
  sizes: string;
  /** Above-the-fold: eager + high fetch priority + sync decode. Default false (lazy). */
  priority?: boolean;
  /** Classes for the <img> (object-fit, sizing, etc.). */
  className?: string;
  /** Classes for the <picture> wrapper. */
  pictureClassName?: string;
}

export function ResponsivePicture({
  image,
  alt,
  sizes,
  priority = false,
  className,
  pictureClassName,
}: ResponsivePictureProps) {
  const entry: ImageManifestEntry = imageManifest[image];

  return (
    <picture className={pictureClassName}>
      <source type="image/avif" srcSet={entry.avifSrcSet} sizes={sizes} />
      <source type="image/webp" srcSet={entry.webpSrcSet} sizes={sizes} />
      <img
        src={entry.src}
        srcSet={entry.webpSrcSet}
        sizes={sizes}
        width={entry.width}
        height={entry.height}
        alt={alt}
        className={cn("h-auto max-w-full", className)}
        {...(priority
          ? { fetchPriority: "high", loading: "eager", decoding: "sync" }
          : { loading: "lazy", decoding: "async" })}
      />
    </picture>
  );
}

export default ResponsivePicture;
