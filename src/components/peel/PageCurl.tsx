"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useId, useState } from "react";
import { usePeelGesture } from "./usePeelGesture";

type PageCurlProps = {
  href: string;
  action: string;
  label: string;
  tone: "dark" | "light";
  underlay: ReactNode;
};

const svgId = (id: string) => id.replace(/[^\w-]/g, "");

export function PageCurl({
  href,
  action,
  label,
  tone,
  underlay,
}: PageCurlProps) {
  const router = useRouter();
  const baseId = svgId(useId());
  const flapGradientId = `${baseId}-flap`;
  const shadeGradientId = `${baseId}-shade`;
  const [isUnderlayMounted, setUnderlayMounted] = useState(false);
  const { rootRef, grabHandlers, actionHandlers } = usePeelGesture({
    onEngage: () => setUnderlayMounted(true),
    onComplete: () => router.push(href),
  });

  return (
    <div ref={rootRef} data-tone={tone} className="page-curl">
      <div data-curl="under" className="page-curl-under" {...grabHandlers}>
        <div aria-hidden="true" inert className="absolute inset-0">
          {isUnderlayMounted && underlay}
        </div>
        <Link
          href={href}
          aria-label={label}
          draggable={false}
          className="page-curl-action"
          {...actionHandlers}
        >
          <span>{action}</span>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-3.5"
          >
            <path d="M7 17 17 7M9 7h8v8" />
          </svg>
        </Link>
      </div>
      <svg aria-hidden="true" className="page-curl-paper">
        <defs>
          <linearGradient
            id={shadeGradientId}
            data-curl="shade-gradient"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" className="page-curl-stop-shade" />
            <stop offset="1" className="page-curl-stop-clear" />
          </linearGradient>
          <linearGradient
            id={flapGradientId}
            data-curl="flap-gradient"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" className="page-curl-stop-crease" />
            <stop offset="0.3" className="page-curl-stop-sheen" />
            <stop offset="0.75" className="page-curl-stop-body" />
            <stop offset="1" className="page-curl-stop-tip" />
          </linearGradient>
        </defs>
        <polygon data-curl="shade" fill={`url(#${shadeGradientId})`} />
        <path
          data-curl="flap"
          className="page-curl-flap"
          fill={`url(#${flapGradientId})`}
          {...grabHandlers}
        />
      </svg>
    </div>
  );
}
