"use client";

import Image from "next/image";

export default function PreviewPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-black">
      <div className="relative w-[450px] h-[450px]">
        <Image
          src="/media/preview1.png"
          alt="background preview"
          width={450}
          height={450}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <h1
            className="text-white text-center [text-stroke:4px_#18320f] [-webkit-text-stroke:4px_#18320f]"
            style={{ lineHeight: "0.8", fontSize: "180px" }}
            dangerouslySetInnerHTML={{ __html: "touch<br/>grass" }}
          />
        </div>
      </div>
    </div>
  );
}
