"use client";

import Image, { type ImageProps } from "next/image";
import { forwardRef } from "react";
import {
  cloudinaryImageLoader,
  isTrustedCloudinaryImageUrl,
} from "@/lib/cloudinaryImageLoader";

export const CloudinaryImage = forwardRef<HTMLImageElement, ImageProps>((props, ref) => {
  const loader =
    typeof props.src === "string" && isTrustedCloudinaryImageUrl(props.src)
      ? cloudinaryImageLoader
      : undefined;
  return <Image {...props} alt={props.alt} ref={ref} loader={loader} />;
});

CloudinaryImage.displayName = "CloudinaryImage";
