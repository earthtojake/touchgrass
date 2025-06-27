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
    question: "What is TouchGrass?",
    answer:
      "TouchGrass is a focus timer app designed to help you stay productive and mindful. It tracks your focus sessions and encourages you to take breaks to 'touch grass' - get outside and connect with nature.",
  },
  {
    question: "How do I start a focus session?",
    answer:
      "Simply click the 'Start' button on the home page. The timer will begin counting up, and you can focus on your work. When you're ready to take a break, click 'Stop' to end your session.",
  },
  {
    question: "What counts as a valid focus session?",
    answer:
      "Any session that lasts at least 25 seconds is considered valid and will be recorded in your statistics. This helps filter out accidental starts while still capturing meaningful focus time.",
  },
  {
    question: "How is the leaderboard calculated?",
    answer:
      "The leaderboard shows two types of rankings: 'Total Time' (cumulative focus time across all sessions) and 'Longest Session' (your single longest focus session). Only sessions of 25 seconds or longer are counted.",
  },
  {
    question: "Can I change my username?",
    answer:
      "Yes! If you have at least one valid focus session, you can set or change your username by clicking the username button on the leaderboard page. This will display your name on the public leaderboard.",
  },
  {
    question: "Is my data private?",
    answer:
      "Your focus session data is stored securely. Only your username (if you choose to set one) and your leaderboard statistics are publicly visible. Your personal session details remain private.",
  },
  {
    question: "How do I view my statistics?",
    answer:
      "Your focus statistics are displayed on the home page: Last Session (your most recent focus time), Longest Session (your best single session), and Total Time (your cumulative focus time).",
  },
  {
    question: "Can I use TouchGrass offline?",
    answer:
      "Yes! The focus timer works offline. However, you'll need an internet connection to sync your data and view the leaderboard.",
  },
  {
    question: "What's the purpose of the audio player?",
    answer:
      "The audio player provides ambient background sounds to help you focus. You can toggle it on/off during your focus sessions to create a more conducive work environment.",
  },
  {
    question: "How often should I take breaks?",
    answer:
      "While TouchGrass doesn't enforce specific break intervals, we recommend following the Pomodoro Technique: 25 minutes of focused work followed by a 5-minute break. Listen to your body and take breaks when you need them!",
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
          <p className="text-lg leading-relaxed">{item.answer}</p>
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
        className="p-4 w-full md:max-w-[600px] h-full md:max-h-[700px] space-y-4 flex flex-col pb-8 backdrop-blur-lg"
      >
        <div className="flex items-center justify-between">
          <h1 className="text-5xl [text-stroke:2px_#18320f] [-webkit-text-stroke:2px_#18320f]">
            Help
          </h1>
          <ButtonPushable className="mt-2" onClick={onClose}>
            <X className="w-6 h-6" />
          </ButtonPushable>
        </div>

        <div className="flex-grow overflow-y-auto space-y-2">
          {faqData.map((item, index) => (
            <FAQItem
              key={index}
              item={item}
              isOpen={openItems.has(index)}
              onToggle={() => toggleItem(index)}
            />
          ))}
        </div>

        <div className="text-center text-sm text-gray-300 pt-4">
          <p>Still have questions? Feel free to reach out to us!</p>
        </div>
      </TranslucentCard>
    </div>
  );
}
