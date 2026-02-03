"use client";

import React, { useEffect } from "react";

// Extend Window interface to include Instagram embed
declare global {
  interface Window {
    instgrm?: {
      Embeds: {
        process: () => void;
      };
    };
  }
}

interface ReelData {
  id: number;
  url: string;
}

interface Props {
  reels: ReelData[];
}

export default function ReelShowcase({ reels }: Props) {
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://www.instagram.com/embed.js";
    script.async = true;
    document.body.appendChild(script);

    // Reinitialize Instagram embeds when reels change
    return () => {
      if (window.instgrm) {
        window.instgrm.Embeds.process();
      }
    };
  }, [reels]);

  return (
    <div className="w-full mt-4 overflow-hidden px-2 sm:px-4">
      <div
        className="
          grid 
          grid-cols-1
          xs:grid-cols-2
          sm:grid-cols-2
          md:grid-cols-3 
          lg:grid-cols-4 
          xl:grid-cols-4
          2xl:grid-cols-4
          gap-3
          sm:gap-4
          md:gap-5
        "
      >
        {reels.map((reel) => (
          <div
            key={reel.id}
            className="
              bg-white 
              rounded-xl 
              overflow-hidden 
              shadow-sm
              hover:shadow-md
              transition-shadow
              duration-300
              w-full
              aspect-[9/16]
              flex
              items-center
              justify-center
            "
          >
            <blockquote
              className="instagram-media"
              data-instgrm-permalink={reel.url}
              data-instgrm-version="14"
              style={{
                width: "100%",
                height: "100%",
                margin: 0,
                padding: 0,
                background: "#fff",
                minWidth: "200px",
                maxWidth: "540px",
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}