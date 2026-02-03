"use client";

import React from "react";


interface LoadingProps {
 
  alt?: string;
}

const Loading: React.FC<LoadingProps> = ({
 
  
}) => {
  return (
    <div className="flex items-center justify-center p-10 w-full">
     <video  width={220} height={220} src="/loader.mp4"  loop autoPlay muted></video>
    </div>
  );
};

export default Loading;
