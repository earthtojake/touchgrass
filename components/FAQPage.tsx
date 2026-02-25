"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

import { GenericPage } from "@/components/GenericPage";
import TranslucentCard from "@/components/TranslucentCard";
import { trackFaqItemOpened } from "@/lib/analytics";

import SocialLinks from "./SocialLinks";

interface FAQItem {
  question: string;
  answer: string;
}

const faqData: FAQItem[] = [
  {
    question: "What is touchgrass.fm?",
    answer:
      "touchgrass.fm is a simple web app that helps you use your phone less and be present in the moment. It works by tracking intentional stretches of time spent off your phone. You can use it when you're out to dinner with friends, when you need to focus on work, or when you just want a break from your devices.",
  },
  {
    question: "How does it work?",
    answer:
      "touchgrass.fm works by tracking intentional time spent off your phone. When you press the 'Start' button on the home page, you are taken to the focus screen and a timer begins counting up. If you navigate away from the focus screen, e.g. by switching to another tab or app to use your phone, the timer stops. Your goal is to stay on the focus screen for as long as possible.",
  },
  {
    question: "When should I use it?",
    answer:
      "You should use touchgrass.fm when you want to be present, e.g. during a date or a social gathering, or when you're feeling overwhelmed or distracted by your devices and need to disconnect. You shouldn't use touchgrass.fm when you're already away from your phone, e.g. while you are sleeping.",
  },
  {
    question: "Why does my device need to be unlocked on the focus screen?",
    answer:
      "Your device needs to remain unlocked so that the app can accurately track the time you spend on the focus screen. The focus screen uses the WakeLock API to keep your device awake and unlocked. It also has a dark background to minimize battery drain and disables touch events to avoid unintentional interactions with the screen. You can safely put your unlocked phone in your pocket or face-down on a table while on the focus screen.",
  },
  {
    question: "What devices are supported?",
    answer:
      "touchgrass.fm works on all devices that support web browsers, including desktop computers, laptops, tablets, and smartphones. It's a web app that runs in your browser, so you can use it on any device with a modern web browser.",
  },
  {
    question: "How do I save my progress?",
    answer:
      "By default, your account is anonymous and tied to your browser. If you sign out orclear your browser's cookies, your account will be deleted. You can save your progress across devices by creating a username and password on the account page.",
  },
  {
    question: "What is my weekly goal?",
    answer:
      "Your weekly goal is the total amount of time you want to spend intentionally away from your phone each week. The week resets every Monday at midnight. You can customize your goal at any time on the account page.",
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

  const toggleItem = (index: number) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(index)) {
      newOpenItems.delete(index);
    } else {
      newOpenItems.add(index);
      trackFaqItemOpened(faqData[index].question);
    }
    setOpenItems(newOpenItems);
  };

  return (
    <GenericPage
      title="Help"
      onClose={onClose}
      width={600}
      height={750}
      className="space-y-2"
      footer={<SocialLinks />}
    >
      {faqData.map((item, index) => (
        <FAQItem
          key={index}
          item={item}
          isOpen={openItems.has(index)}
          onToggle={() => toggleItem(index)}
        />
      ))}
    </GenericPage>
  );
}
