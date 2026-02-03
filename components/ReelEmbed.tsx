"use client";

import React, { useEffect } from "react";

interface ReelEmbedProps {
  url: string;
}

export default function ReelEmbed({ url }: ReelEmbedProps) {
  useEffect(() => {
    // Check if Instagram embed script is already in the DOM
    const scriptUrl = "https://www.instagram.com/embed.js";
    const existingScript = document.querySelector(`script[src="${scriptUrl}"]`);

    if (!existingScript) {
      // Load the script only once
      const script = document.createElement("script");
      script.src = scriptUrl;
      script.async = true;
      document.body.appendChild(script);

      script.onload = () => {
        
        window.instgrm?.Embeds?.process();
      };
    } else {
      // Script exists — reprocess embeds
     
      window.instgrm?.Embeds?.process();
    }
  }, [url]);

  return (
    <div className="w-full flex justify-center py-4">
      <blockquote
        className="instagram-media"
        data-instgrm-permalink={url}
        data-instgrm-version="14"
        style={{
          background: "#fff",
          border: 0,
          borderRadius: "12px",
          margin: "0 auto",
          maxWidth: "320px", // perfect mobile reel size
          width: "100%",
        }}
      />
    </div>
  );
}
