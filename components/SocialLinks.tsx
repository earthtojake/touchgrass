"use client";

import { LINKS } from "@/configs/links";
import { trackSocialLinkClicked } from "@/lib/analytics";

export default function SocialLinks() {
  return (
    <div className="flex items-center justify-center">
      <a
        href={LINKS.WEBSITE}
        target="_blank"
        className="text-sm opacity-80 hover:opacity-100"
        onClick={() => trackSocialLinkClicked()}
      >
        by @earthtojake
      </a>
    </div>
  );
}
