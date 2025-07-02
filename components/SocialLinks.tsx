"use client";

import "react-social-icons/x";
import "react-social-icons/substack";
import "react-social-icons/mailto";

import { Mail } from "lucide-react";
import { SocialIcon } from "react-social-icons/component";

import { LINKS } from "@/configs/links";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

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
      <DropdownMenu>
        <DropdownMenuTrigger className="w-8 h-8 flex items-center justify-center">
          <Mail className="!w-5 !h-5 opacity-80 hover:opacity-100 cursor-pointer" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="bg-[#18320f] border-none text-white text-lg">
          <a href={LINKS.GMAIL} target="_blank">
            <DropdownMenuItem className="text-lg cursor-pointer">
              Gmail
            </DropdownMenuItem>
          </a>
          <a href={LINKS.EMAIL} target="_blank">
            <DropdownMenuItem className="text-lg cursor-pointer">
              Native Mail
            </DropdownMenuItem>
          </a>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
