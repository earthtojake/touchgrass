"use client";

import "react-social-icons/x";
import "react-social-icons/substack";
import "react-social-icons/mailto";

import { SocialIcon } from "react-social-icons/component";

import { LINKS } from "@/configs/links";

export default function SocialLinks() {
  return (
    <div className="flex gap-2 items-center justify-center">
      <SocialIcon
        url={LINKS.X}
        target="_blank"
        network="x"
        bgColor="transparent"
        className="!w-8 !h-8 opacity-80 hover:opacity-100"
      />
      <SocialIcon
        url={LINKS.SUBSTACK}
        target="_blank"
        network="substack"
        bgColor="transparent"
        className="!w-8 !h-8 opacity-80 hover:opacity-100"
      />
      <SocialIcon
        url={LINKS.EMAIL}
        target="_blank"
        network="mailto"
        bgColor="transparent"
        className="!w-8 !h-8 opacity-80 hover:opacity-100"
      />
    </div>
  );
}
