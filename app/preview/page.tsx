"use client";

import Image from "next/image";

export default function PreviewPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-black">
      <div className="relative w-[1200px] h-[630px]">
        <Image
          src="/media/preview1.png"
          alt="background preview"
          width={1200}
          height={630}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <h1
            className="text-white text-center [text-stroke:6px_#18320f] [-webkit-text-stroke:6px_#18320f]"
            style={{ lineHeight: "0.7", fontSize: "220px" }}
            dangerouslySetInnerHTML={{ __html: "touch grass" }}
          />
        </div>
      </div>
    </div>
  );
}
