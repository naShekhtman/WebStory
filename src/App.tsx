import React, { useRef, useState } from "react";
import { BookOpen } from "lucide-react";
import { HeroMeadowScene } from "./components/HeroMeadowScene";
import { StorybookSpread } from "./components/StorybookSpread";
import { FOLKLORE_THEMES, UI_COPY } from "./data/folkloreData";
import { LanguageMode, StoryChapter, StoryChoice } from "./types";

export default function App() {
  const [language, setLanguage] = useState<LanguageMode>("en");
  const [selectedTheme, setSelectedTheme] = useState<string>(FOLKLORE_THEMES[0].id);
  const [customPrompt, setCustomPrompt] = useState<string>("");
  const [chapters, setChapters] = useState<StoryChapter[]>([]);
  const [activeChapterIndex, setActiveChapterIndex] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const promptInputRef = useRef<HTMLTextAreaElement | null>(null);

  const scrollToStorybook = () => {
    const el = document.getElementById("storybook");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleOpenStorybookFromHotspot = (presetPrompt?: string) => {
    if (presetPrompt) {
      setChapters([]);
      setActiveChapterIndex(0);
      setCustomPrompt(presetPrompt);
      setSelectedTheme("custom");
    }
    scrollToStorybook();
    setTimeout(() => {
      promptInputRef.current?.focus();
    }, 450);
  };

  const fetchChapter = async (payload: {
    theme: string;
    customPrompt?: string;
    previousChapters?: Array<{
      chapterNumber: number;
      titleEn: string;
      summaryEn: string;
      chosenOptionEn?: string;
    }>;
    chosenOption?: { en: string; ro: string };
    shouldConclude?: boolean;
  }) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/story/chapter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Bunica could not open the storybook right now.");
      }

      const newChapter: StoryChapter = {
        chapterNumber: data.chapterNumber,
        storyTitleEn: data.storyTitleEn,
        storyTitleRo: data.storyTitleRo,
        chapterTitleEn: data.chapterTitleEn,
        chapterTitleRo: data.chapterTitleRo,
        paragraphs: Array.isArray(data.paragraphs) ? data.paragraphs : [],
        bunicaWhisper: data.bunicaWhisper,
        folkloreWord: data.folkloreWord,
        isEnding: Boolean(data.isEnding),
        choices: Array.isArray(data.choices) ? data.choices : [],
      };

      return newChapter;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Something unexpected happened while turning the page.";
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartStory = async (themeOverride?: string, promptOverride?: string) => {
    const activePrompt = (promptOverride ?? customPrompt).trim();
    const activeTheme = themeOverride ?? (activePrompt ? "custom" : selectedTheme);

    setChapters([]);
    setActiveChapterIndex(0);
    scrollToStorybook();

    const firstChapter = await fetchChapter({
      theme: activeTheme,
      customPrompt: activePrompt || undefined,
      previousChapters: [],
      shouldConclude: false,
    });

    if (firstChapter) {
      setChapters([firstChapter]);
      setActiveChapterIndex(0);
    }
  };

  const handleChooseNext = async (choice: StoryChoice) => {
    const updatedChapters = chapters.map((ch, idx) =>
      idx === chapters.length - 1
        ? { ...ch, chosenOption: { en: choice.en, ro: choice.ro } }
        : ch
    );

    const previousChaptersPayload = updatedChapters.map((ch) => ({
      chapterNumber: ch.chapterNumber,
      titleEn: ch.chapterTitleEn,
      summaryEn: ch.paragraphs.map((p) => p.en).join(" "),
      chosenOptionEn: ch.chosenOption?.en,
    }));

    const nextChapter = await fetchChapter({
      theme: selectedTheme,
      customPrompt: customPrompt.trim() || undefined,
      previousChapters: previousChaptersPayload,
      chosenOption: { en: choice.en, ro: choice.ro },
      shouldConclude: updatedChapters.length >= 4,
    });

    if (nextChapter) {
      const nextList = [...updatedChapters, nextChapter];
      setChapters(nextList);
      setActiveChapterIndex(nextList.length - 1);
      scrollToStorybook();
    }
  };

  const handleConcludeStory = async () => {
    const previousChaptersPayload = chapters.map((ch) => ({
      chapterNumber: ch.chapterNumber,
      titleEn: ch.chapterTitleEn,
      summaryEn: ch.paragraphs.map((p) => p.en).join(" "),
      chosenOptionEn: ch.chosenOption?.en,
    }));

    const finalChapter = await fetchChapter({
      theme: selectedTheme,
      customPrompt: customPrompt.trim() || undefined,
      previousChapters: previousChaptersPayload,
      chosenOption: {
        en: "Head home across the sunlit meadow to rest beneath the oak tree",
        ro: "Întoarcerea acasă peste poiana însorită, la umbra stejarului",
      },
      shouldConclude: true,
    });

    if (finalChapter) {
      const nextList = [...chapters, finalChapter];
      setChapters(nextList);
      setActiveChapterIndex(nextList.length - 1);
      scrollToStorybook();
    }
  };

  const handleResetStory = () => {
    setChapters([]);
    setActiveChapterIndex(0);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6EE] text-[#3E2723]">
      {/* Clean 3-Zone Top Bar */}
      <header className="border-b border-[#E3D7C3] bg-[#FAF6EE]/95 backdrop-blur-xs sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#meadow"
            className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#3E2723] whitespace-nowrap shrink-0"
          >
            {language === "ro" ? UI_COPY.brand.ro : UI_COPY.brand.en}
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A3E2B]">
            <a
              href="#meadow"
              className="hover:text-[#8B1E24] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {language === "ro" ? UI_COPY.nav.meadow.ro : UI_COPY.nav.meadow.en}
            </a>
            <a
              href="#heritage"
              className="hover:text-[#8B1E24] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {language === "ro" ? UI_COPY.nav.heritage.ro : UI_COPY.nav.heritage.en}
            </a>
            <a
              href="#storybook"
              className="hover:text-[#8B1E24] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {language === "ro" ? UI_COPY.nav.storybook.ro : UI_COPY.nav.storybook.en}
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => handleOpenStorybookFromHotspot()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-[#8B1E24] text-[#FAF6EE] hover:bg-[#6D151A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              {language === "ro" ? UI_COPY.primaryCta.ro : UI_COPY.primaryCta.en}
            </button>
          </div>
        </div>
      </header>

      {/* Bilingual Language Bar (Workspace Toolbar below Top Bar) */}
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-8 pt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#6B5344]">
          {language === "ro"
            ? "A fost odată ca niciodată · Povești din Moldova"
            : language === "both"
            ? "Once upon a time · A fost odată ca niciodată"
            : "Once upon a time · Stories from the Moldovan meadow"}
        </p>

        <div
          role="group"
          aria-label="Language mode"
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EFE5D3] border border-[#DDD0BA]"
        >
          {(
            [
              { id: "en", label: "English" },
              { id: "ro", label: "Română" },
              { id: "both", label: "Side-by-Side (EN | RO)" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setLanguage(opt.id)}
              aria-pressed={language === opt.id}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                language === opt.id
                  ? "bg-[#FCF9F2] text-[#8B1E24] shadow-xs"
                  : "text-[#5A3E2B] hover:text-[#3E2723]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1">
        <HeroMeadowScene
          language={language}
          onOpenStorybook={handleOpenStorybookFromHotspot}
        />

        <StorybookSpread
          language={language}
          chapters={chapters}
          activeChapterIndex={activeChapterIndex}
          isLoading={isLoading}
          error={error}
          selectedTheme={selectedTheme}
          customPrompt={customPrompt}
          onSelectTheme={(id) => {
            setSelectedTheme(id);
            setCustomPrompt("");
          }}
          onChangeCustomPrompt={(val) => {
            setCustomPrompt(val);
            if (val.trim()) {
              setSelectedTheme("custom");
            }
          }}
          onStartStory={handleStartStory}
          onChooseNext={handleChooseNext}
          onConcludeStory={handleConcludeStory}
          onSelectChapter={(idx) => setActiveChapterIndex(idx)}
          onResetStory={handleResetStory}
          promptInputRef={promptInputRef}
        />
      </main>

      {/* Quiet Storybook Footer */}
      <footer className="border-t border-[#E3D7C3] bg-[#F4EDE0]/60 py-8 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B5344]">
          <p className="font-display italic text-sm text-[#5A3E2B]">
            “{language === "ro"
              ? "Cine are carte, are parte."
              : "Whoever cherishes stories carries a treasure everywhere."}”
          </p>
          <p>
            {language === "ro"
              ? "Poiana Bunicii · Folclor și Povești din Moldova"
              : "Bunica's Meadow Tales · Moldovan Folklore & Bilingual Storytelling"}
          </p>
        </div>
      </footer>
    </div>
  );
}
