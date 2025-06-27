"use client";

import { ChevronDown, ChevronUp, X } from "lucide-react";
import { useState } from "react";

import TranslucentCard from "@/components/TranslucentCard";
import { ButtonPushable } from "@/components/ui/button-pushable";
import { useIsMobile } from "@/hooks/useIsMobile";

interface FAQItem {
  question: string;
  answer: string;
}

const faqData: FAQItem[] = [
  {
    question: "What is touchgrass.fm?",
    answer:
      "touchgrass.fm is a simple web app that encourages you to stay off your phone and be present. You can use it while you're out to dinner with friends, when you need to focus on work, or when you just want a break from your devices.",
  },
  {
    question: "How does it work?",
    answer:
      "touchgrass.fm works by tracking intentional 'sessions' of time spent off your phone. To start a session, press the 'Start' button on the home page. A timer will begin counting up on the focus screen with a dark background. Your session ends when you navigate away from the focus screen by switching to another tab or app, indicating you were distracted or need to use your device again. <u>Your focus session also ends when you lock your device.</u>",
  },
  {
    question: "When should I use it?",
    answer:
      "You should use touchgrass.fm when you want to be present, or when you're feeling overwhelmed or distracted by your devices and need to disconnect. You shouldn't use touchgrass.fm when you're sleeping or away from your phone, since your device will remain active and unlocked during a session.",
  },
  {
    question: "Why does my device stay unlocked during a session?",
    answer:
      "Your device needs to remain unlocked during a session so that the web app can accurately track the amount of time you spent off your phone. The web app uses the WakeLock API to keep your device awake and unlocked. The focus screen also uses a dark background to minimize battery drain and disables touch events to avoid unintentional interactions with the screen. This means you can safely put your unlocked phone in your pocket or face-down on a table during a session.",
  },
  {
    question: "What devices are supported?",
    answer:
      "touchgrass.fm works on all devices that support web browsers, including desktop computers, laptops, tablets, and smartphones. It's a web app that runs in your browser, so you can use it on any device with a modern web browser.",
  },
];

function FAQItem({
  item,
  isOpen,
  onToggle,
}: {
  item: FAQItem;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <TranslucentCard className="mb-3">
      <button
        onClick={onToggle}
        className="w-full text-left flex items-center justify-between py-2 cursor-pointer"
      >
        <span className="text-lg pr-4">{item.question}</span>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 flex-shrink-0" />
        ) : (
          <ChevronDown className="w-5 h-5 flex-shrink-0" />
        )}
      </button>
      {isOpen && (
        <div className="pt-2 pb-2 border-t border-[#18320f]/50">
          <p
            className="text-lg leading-relaxed"
            dangerouslySetInnerHTML={{ __html: item.answer }}
          />
        </div>
      )}
    </TranslucentCard>
  );
}

export function FAQPage({ onClose }: { onClose: () => void }) {
  const [openItems, setOpenItems] = useState<Set<number>>(new Set());
  const isMobile = useIsMobile();

  const toggleItem = (index: number) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(index)) {
      newOpenItems.delete(index);
    } else {
      newOpenItems.add(index);
    }
    setOpenItems(newOpenItems);
  };

  return (
    <div className="fixed top-0 left-0 bottom-0 right-0 flex justify-center items-center">
      <TranslucentCard
        isFullScreen={isMobile}
        className="p-4 w-full md:max-w-[600px] h-full md:max-h-[700px] flex flex-col backdrop-blur-lg"
      >
        <div className="flex items-center justify-between">
          <h1 className="text-5xl [text-stroke:2px_#18320f] [-webkit-text-stroke:2px_#18320f]">
            Help
          </h1>
          <ButtonPushable className="mt-2" onClick={onClose}>
            <X className="w-6 h-6" />
          </ButtonPushable>
        </div>

        <div
          className="h-fit flex-grow overflow-y-auto"
          style={{
            maskImage:
              "linear-gradient(to bottom, transparent 0px, black 24px, black calc(100% - 24px), transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0px, black 24px, black calc(100% - 24px), transparent 100%)",
          }}
        >
          <div className="space-y-2 py-6">
            {faqData.map((item, index) => (
              <FAQItem
                key={index}
                item={item}
                isOpen={openItems.has(index)}
                onToggle={() => toggleItem(index)}
              />
            ))}
          </div>
        </div>

        {/* <div className="text-center text-sm text-gray-300 pt-4">
          <p>Still have questions? Feel free to reach out to us!</p>
        </div> */}
      </TranslucentCard>
    </div>
  );
}
