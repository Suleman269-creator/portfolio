import type { CSSProperties, FC, MouseEvent, KeyboardEvent, ReactNode } from "react";

type Length = number | string;

export interface TiltedCardProps {
  imageSrc?: string;
  altText?: string;
  children?: ReactNode;
  captionText?: string;
  showTooltip?: boolean;
  overlayContent?: ReactNode;
  displayOverlayContent?: boolean;
  overlayDepth?: number;
  backContent?: ReactNode;
  flipOnClick?: boolean;
  flipped?: boolean;
  onFlip?: (flipped: boolean) => void;
  onClick?: (event: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>) => void;
  containerWidth?: Length;
  containerHeight?: Length;
  imageWidth?: Length;
  imageHeight?: Length;
  rotateAmplitude?: number;
  scaleOnHover?: number;
  perspective?: Length;
  radius?: Length;
  smoothness?: number;
  glare?: number;
  glareColor?: string;
  shadow?: number;
  parallax?: number;
  axis?: "both" | "horizontal" | "vertical";
  reverse?: boolean;
  trackWindow?: boolean;
  floating?: boolean;
  gyroscope?: boolean;
  intro?: boolean;
  introDelay?: number;
  /** Local: size to the content (for wrapping a Panel). */
  fluid?: boolean;
  className?: string;
  style?: CSSProperties;
}

export interface TiltedCardLayerProps {
  depth?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export const TiltedCardLayer: FC<TiltedCardLayerProps>;
declare const TiltedCard: FC<TiltedCardProps>;
export default TiltedCard;
