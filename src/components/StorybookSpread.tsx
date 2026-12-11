import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Feather,
  Pause,
  RotateCcw,
  Square,
  Volume2,
} from "lucide-react";
import { FOLKLORE_THEMES, UI_COPY } from "../data/folkloreData";
import { useBunicaSpeech } from "../hooks/useBunicaSpeech";
import { LanguageMode, StoryChoice, StoryChapter } from "../types";
import { MoldovanStitchDivider, OpenBookIllustration } from "./MoldovanMotifs";

interface StorybookSpreadProps {
  language: LanguageMode;
  chapters: StoryChapter[];
  activeChapterIndex: number;
  isLoading: boolean;
  error: string | null;
  selectedTheme: string;
  customPrompt: string;
  onSelectTheme: (themeId: string) => void;
  onChangeCustomPrompt: (value: string) => void;
  onStartStory: (themeOverride?: string, promptOverride?: string) => void;
  onChooseNext: (choice: StoryChoice) => void;
  onConcludeStory: () => void;
  onSelectChapter: (index: number) => void;
  onResetStory: () => void;
  promptInputRef: React.RefObject<HTMLTextAreaElement | null>;
}

function HighlightedParagraph({
  text,
  isActiveParagraph,
  activeCharIndex,
  isDropCap = false,
  className = "",
}: {
  text: string;
  isActiveParagraph: boolean;
  activeCharIndex: number;
  isDropCap?: boolean;
  className?: string;
}) {
  const dropCapClasses = isDropCap
    ? "first-letter:text-[3.1rem] first-letter:font-display first-letter:font-bold first-letter:text-[#8B1E24] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-[0.82]"
    : "";

  if (!isActiveParagraph || activeCharIndex < 0) {
    return <p className={`${dropCapClasses} ${className}`}>{text}</p>;
  }

  // Find word boundaries around activeCharIndex
  let wordStart = activeCharIndex;
  while (wordStart > 0 && !/\s/.test(text[wordStart - 1])) {
    wordStart--;
  }
  let wordEnd = activeCharIndex;
  while (wordEnd < text.length && !/\s/.test(text[wordEnd])) {
    wordEnd++;
  }

  const before = text.slice(0, wordStart);
  const currentWord = text.slice(wordStart, wordEnd);
  const after = text.slice(wordEnd);

  return (
    <p
      className={`${dropCapClasses} ${className} rounded-lg px-2.5 py-1.5 -mx-2.5 bg-[#F4E6C3]/55 transition-colors duration-200`}
    >
      <span>{before}</span>
      {currentWord && (
        <mark className="bg-[#E5B756]/75 text-[#3E2723] rounded px-0.5 font-medium">
          {currentWord}
        </mark>
      )}
      <span>{after}</span>
    </p>
  );
}

export function StorybookSpread({
  language,
  chapters,
  activeChapterIndex,
  isLoading,
  error,
  selectedTheme,
  customPrompt,
  onSelectTheme,
  onChangeCustomPrompt,
  onStartStory,
  onChooseNext,
  onConcludeStory,
  onSelectChapter,
  onResetStory,
  promptInputRef,
}: StorybookSpreadProps) {
  const [sideBySideAudioLang, setSideBySideAudioLang] = useState<"en" | "ro">("en");

  const currentChapter = chapters[activeChapterIndex] ?? null;
  const isLatestChapter = currentChapter ? activeChapterIndex === chapters.length - 1 : false;

  const narrationLang: "en" | "ro" =
    language === "both" ? sideBySideAudioLang : language === "ro" ? "ro" : "en";

  const paragraphsForSpeech = useMemo(() => {
    if (!currentChapter) return [];
    return currentChapter.paragraphs.map((p) => (narrationLang === "ro" ? p.ro : p.en));
  }, [currentChapter, narrationLang]);

  const speech = useBunicaSpeech({
    paragraphs: paragraphsForSpeech,
    lang: narrationLang,
  });

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    onStartStory();
  };

  // Split paragraphs across Left and Right book pages in single-language mode
  const halfIndex = currentChapter ? Math.ceil(currentChapter.paragraphs.length / 2) : 0;

  return (
    <section id="storybook" className="pb-16 px-4 sm:px-8 max-w-6xl mx-auto">
      <MoldovanStitchDivider className="mb-10" />

      {/* Leather-Bound Book Outer Cover */}
      <div className="relative bg-[#5C3322] p-2.5 sm:p-4 lg:p-5 rounded-2xl shadow-[0_24px_60px_-18px_rgba(62,39,35,0.42)] border border-[#3E2723]">
        {/* Crimson silk bookmark ribbon peeking from top center */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute -top-2 left-1/2 -translate-x-1/2 w-5 h-9 bg-[#8B1E24] rounded-b-sm shadow-md z-10"
        />

        {/* Open Book Inner Parchment Spread */}
        <div className="storybook-paper rounded-xl border border-[#D4C4AC] overflow-hidden">
          {/* Top Book Header Strip (when reading a story) */}
          {currentChapter && !isLoading && (
            <div className="px-5 sm:px-8 py-4 border-b border-[#E3D7C3] bg-[#F6EFE2]/80 flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs tracking-[0.14em] uppercase text-[#8B1E24] font-semibold">
                  {language === "ro"
                    ? `${UI_COPY.storybook.chapterLabel.ro} ${currentChapter.chapterNumber}`
                    : language === "both"
                    ? `${UI_COPY.storybook.chapterLabel.en} ${currentChapter.chapterNumber} · ${UI_COPY.storybook.chapterLabel.ro} ${currentChapter.chapterNumber}`
                    : `${UI_COPY.storybook.chapterLabel.en} ${currentChapter.chapterNumber}`}
                  <span className="mx-2 text-[#B8A58D]">·</span>
                  <span className="text-[#5A3E2B] normal-case tracking-normal font-medium">
                    {language === "ro" ? currentChapter.storyTitleRo : currentChapter.storyTitleEn}
                  </span>
                </p>
              </div>

              {/* Read-Aloud Narration & Chapter Actions */}
              <div className="flex flex-wrap items-center gap-2">
                {language === "both" && (
                  <div className="inline-flex items-center rounded-lg bg-[#EAE0CE] p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setSideBySideAudioLang("en")}
                      className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                        sideBySideAudioLang === "en"
                          ? "bg-[#FCF9F2] text-[#3E2723] shadow-xs"
                          : "text-[#6B5344]"
                      }`}
                    >
                      Voice: EN
                    </button>
                    <button
                      type="button"
                      onClick={() => setSideBySideAudioLang("ro")}
                      className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                        sideBySideAudioLang === "ro"
                          ? "bg-[#FCF9F2] text-[#3E2723] shadow-xs"
                          : "text-[#6B5344]"
                      }`}
                    >
                      Voce: RO
                    </button>
                  </div>
                )}

                {speech.isSupported && (
                  <div className="flex items-center gap-1.5">
                    {speech.status === "playing" ? (
                      <button
                        type="button"
                        onClick={speech.pause}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-[#2E5339] text-[#FAF6EE] hover:bg-[#23412C] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Pause className="w-3.5 h-3.5" />
                        {language === "ro" ? UI_COPY.storybook.pauseButton.ro : UI_COPY.storybook.pauseButton.en}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={speech.play}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-[#2E5339] text-[#FAF6EE] hover:bg-[#23412C] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        {language === "ro" ? UI_COPY.storybook.listenButton.ro : UI_COPY.storybook.listenButton.en}
                      </button>
                    )}

                    {speech.status !== "idle" && (
                      <button
                        type="button"
                        onClick={speech.stop}
                        aria-label={UI_COPY.storybook.stopButton.en}
                        className="p-1.5 rounded-lg bg-[#FAF6EE] text-[#5A3E2B] border border-[#D8CBB8] hover:bg-[#EAE0CE] transition-colors cursor-pointer"
                      >
                        <Square className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={speech.toggleRate}
                      title="Toggle reading pace"
                      className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-[#FAF6EE] text-[#5A3E2B] border border-[#D8CBB8] hover:bg-[#EAE0CE] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {speech.speechRate < 0.95 ? "Gentle Pace" : "Natural Pace"}
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    speech.stop();
                    onResetStory();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#FAF6EE] text-[#5A3E2B] border border-[#D8CBB8] hover:bg-[#EAE0CE] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {language === "ro" ? UI_COPY.storybook.newStory.ro : UI_COPY.storybook.newStory.en}
                </button>
              </div>
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div
              role="alert"
              className="mx-6 sm:mx-10 mt-6 p-4 rounded-lg bg-[#F9EAEB] border border-[#D9A7AA] text-[#6D151A] text-sm"
            >
              {error}
            </div>
          )}

          {/* STATE 1: LOADING ("Bunica is turning the pages...") */}
          {isLoading ? (
            <div className="py-20 px-6 text-center max-w-md mx-auto">
              <OpenBookIllustration animated />
              <h3 className="font-display text-2xl font-semibold text-[#3E2723] mt-6">
                {language === "ro" ? UI_COPY.storybook.loadingTitle.ro : UI_COPY.storybook.loadingTitle.en}
              </h3>
              {language === "both" && (
                <p className="font-display italic text-base text-[#8B1E24] mt-1">
                  {UI_COPY.storybook.loadingTitle.ro}
                </p>
              )}
              <p className="text-sm text-[#6B5344] mt-2 leading-relaxed">
                {language === "ro" ? UI_COPY.storybook.loadingSub.ro : UI_COPY.storybook.loadingSub.en}
              </p>
            </div>
          ) : !currentChapter ? (
            /* STATE 2: STORY LAUNCHER (Two-Page Open Book Spread) */
            <div className="grid lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#DECDB6]">
              {/* Left Page: Classic Moldovan Folklore Themes */}
              <div className="book-spine-left p-6 sm:p-10 lg:p-12 flex flex-col justify-between">
                <div>
                  <p className="text-xs tracking-[0.18em] uppercase text-[#8B1E24] font-semibold mb-2">
                    {language === "ro"
                      ? UI_COPY.storybook.kicker.ro
                      : language === "both"
                      ? `${UI_COPY.storybook.kicker.en} · ${UI_COPY.storybook.kicker.ro}`
                      : UI_COPY.storybook.kicker.en}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3E2723] text-balance mb-3">
                    {language === "ro"
                      ? UI_COPY.storybook.chooseTheme.ro
                      : UI_COPY.storybook.chooseTheme.en}
                  </h2>
                  {language === "both" && (
                    <p className="font-display italic text-base text-[#6B5344] mb-4">
                      {UI_COPY.storybook.chooseTheme.ro}
                    </p>
                  )}

                  <div className="mt-5 space-y-3">
                    {FOLKLORE_THEMES.map((theme) => {
                      const isSelected = selectedTheme === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => onSelectTheme(theme.id)}
                          className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-[#F4E9D6] border-[#8B1E24] shadow-xs"
                              : "bg-[#FAF6EE]/80 border-[#DFD2BE] hover:bg-[#F5EDE0]"
                          }`}
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <h3 className="font-display text-lg font-semibold text-[#3E2723]">
                              {language === "ro" ? theme.titleRo : theme.titleEn}
                            </h3>
                            <span className="text-xs text-[#8B1E24] font-medium shrink-0">
                              {isSelected
                                ? language === "ro"
                                  ? "Selectat"
                                  : "Selected"
                                : ""}
                            </span>
                          </div>
                          <p className="text-xs font-medium text-[#2E5339] mt-0.5">
                            {language === "ro"
                              ? theme.subtitleRo
                              : language === "both"
                              ? `${theme.subtitleEn} · ${theme.subtitleRo}`
                              : theme.subtitleEn}
                          </p>
                          <p className="text-sm text-[#5A3E2B] mt-1.5 leading-relaxed">
                            {language === "ro" ? theme.promptHintRo : theme.promptHintEn}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <p className="mt-6 text-xs text-[#7D6655] italic">
                  {language === "ro"
                    ? "Fiecare capitol îți oferă alegeri noi pentru a îndruma povestea."
                    : "Each short chapter offers 3 whimsical choices so your child can guide the tale."}
                </p>
              </div>

              {/* Right Page: Custom Prompt & Begin Story */}
              <form
                onSubmit={handleSubmitForm}
                className="book-spine-right p-6 sm:p-10 lg:p-12 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2.5 text-[#8B1E24] mb-3">
                    <Feather className="w-4 h-4" />
                    <span className="text-xs tracking-[0.16em] uppercase font-semibold">
                      {language === "ro" ? "Poveste la Alegere" : "Personal Fairy Tale"}
                    </span>
                  </div>

                  <label
                    htmlFor="custom-story-prompt"
                    className="block font-display text-xl sm:text-2xl font-semibold text-[#3E2723] mb-3"
                  >
                    {language === "ro"
                      ? UI_COPY.storybook.customLabel.ro
                      : UI_COPY.storybook.customLabel.en}
                  </label>
                  {language === "both" && (
                    <p className="font-display italic text-sm text-[#6B5344] mb-3">
                      {UI_COPY.storybook.customLabel.ro}
                    </p>
                  )}

                  <textarea
                    ref={promptInputRef}
                    id="custom-story-prompt"
                    rows={4}
                    value={customPrompt}
                    onChange={(e) => onChangeCustomPrompt(e.target.value)}
                    placeholder={
                      language === "ro"
                        ? UI_COPY.storybook.customPlaceholder.ro
                        : UI_COPY.storybook.customPlaceholder.en
                    }
                    className="w-full rounded-xl bg-[#FAF6EE] border border-[#D4C4AC] p-4 text-[15px] text-[#3E2723] placeholder:text-[#8F7A68] focus:outline-none focus:border-[#8B1E24] focus:ring-1 focus:ring-[#8B1E24] leading-relaxed"
                  />

                  {/* Quick Story Starters */}
                  <div className="mt-4">
                    <p className="text-xs text-[#6B5344] mb-2">
                      {language === "ro" ? "Idei rapide de la gura sobei:" : "Quick ideas to try:"}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        {
                          en: "A brave little boy in a căciulă and a talking fox",
                          ro: "Un băiețel curajos cu căciulă și o vulpe vorbitoare",
                        },
                        {
                          en: "The secret song hidden inside a woven Moldovan rug",
                          ro: "Cântecul tainic ascuns într-un covor moldovenesc",
                        },
                        {
                          en: "Three golden acorns from the oldest oak in Codrii",
                          ro: "Trei ghinde de aur din cel mai bătrân stejar al Codrilor",
                        },
                      ].map((idea) => (
                        <button
                          key={idea.en}
                          type="button"
                          onClick={() => onChangeCustomPrompt(language === "ro" ? idea.ro : idea.en)}
                          className="text-left text-xs px-3 py-1.5 rounded-md bg-[#F2E9D8] text-[#5A3E2B] hover:bg-[#E7DAC3] border border-[#DFD2BE] transition-colors cursor-pointer"
                        >
                          {language === "ro" ? idea.ro : idea.en}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-[#E3D7C3]">
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#8B1E24] hover:bg-[#6D151A] text-[#FAF6EE] font-medium text-base shadow-sm transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    {language === "ro"
                      ? UI_COPY.storybook.beginTale.ro
                      : language === "both"
                      ? `${UI_COPY.storybook.beginTale.en} / ${UI_COPY.storybook.beginTale.ro}`
                      : UI_COPY.storybook.beginTale.en}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* STATE 3: ACTIVE STORY CHAPTER SPREAD */
            <div>
              {language === "both" ? (
                /* SIDE-BY-SIDE BILINGUAL SPREAD (Left Page = English, Right Page = Romanian) */
                <div className="grid lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#DECDB6]">
                  {/* Left Page: English */}
                  <article className="book-spine-left p-6 sm:p-10 lg:p-12">
                    <p className="text-xs tracking-[0.16em] uppercase text-[#6B5344] mb-1">
                      English · Chapter {currentChapter.chapterNumber}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3E2723] mb-6 text-balance">
                      {currentChapter.chapterTitleEn}
                    </h2>
                    <div className="space-y-5 text-[16.5px] leading-[1.82] text-[#3E2723] max-w-[65ch]">
                      {currentChapter.paragraphs.map((p, idx) => (
                        <HighlightedParagraph
                          key={idx}
                          text={p.en}
                          isDropCap={idx === 0}
                          isActiveParagraph={
                            narrationLang === "en" && speech.activeParagraphIndex === idx
                          }
                          activeCharIndex={speech.activeCharIndex}
                        />
                      ))}
                    </div>
                  </article>

                  {/* Right Page: Romanian */}
                  <article className="book-spine-right p-6 sm:p-10 lg:p-12">
                    <p className="text-xs tracking-[0.16em] uppercase text-[#8B1E24] mb-1">
                      Română · Capitolul {currentChapter.chapterNumber}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3E2723] mb-6 text-balance">
                      {currentChapter.chapterTitleRo}
                    </h2>
                    <div className="space-y-5 text-[16.5px] leading-[1.82] text-[#3E2723] max-w-[65ch]">
                      {currentChapter.paragraphs.map((p, idx) => (
                        <HighlightedParagraph
                          key={idx}
                          text={p.ro}
                          isDropCap={idx === 0}
                          isActiveParagraph={
                            narrationLang === "ro" && speech.activeParagraphIndex === idx
                          }
                          activeCharIndex={speech.activeCharIndex}
                        />
                      ))}
                    </div>
                  </article>
                </div>
              ) : (
                /* SINGLE-LANGUAGE SPREAD (EN or RO split across Left and Right Book Pages) */
                <div className="grid lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#DECDB6]">
                  {/* Left Page */}
                  <article className="book-spine-left p-6 sm:p-10 lg:p-12 flex flex-col justify-between">
                    <div>
                      <p className="text-xs tracking-[0.16em] uppercase text-[#8B1E24] mb-1.5">
                        {language === "ro"
                          ? `${UI_COPY.storybook.chapterLabel.ro} ${currentChapter.chapterNumber}`
                          : `${UI_COPY.storybook.chapterLabel.en} ${currentChapter.chapterNumber}`}
                      </p>
                      <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3E2723] mb-6 text-balance">
                        {language === "ro"
                          ? currentChapter.chapterTitleRo
                          : currentChapter.chapterTitleEn}
                      </h2>

                      <div className="space-y-5 text-[16.5px] leading-[1.85] text-[#3E2723] max-w-[65ch]">
                        {currentChapter.paragraphs.slice(0, halfIndex).map((p, idx) => (
                          <HighlightedParagraph
                            key={idx}
                            text={language === "ro" ? p.ro : p.en}
                            isDropCap={idx === 0}
                            isActiveParagraph={speech.activeParagraphIndex === idx}
                            activeCharIndex={speech.activeCharIndex}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="mt-8 pt-4 border-t border-[#E6DAC7] flex items-center justify-between text-xs text-[#8A7360] tabular-nums">
                      <span>
                        {language === "ro" ? currentChapter.storyTitleRo : currentChapter.storyTitleEn}
                      </span>
                      <span>p. {currentChapter.chapterNumber * 2 - 1}</span>
                    </div>
                  </article>

                  {/* Right Page */}
                  <article className="book-spine-right p-6 sm:p-10 lg:p-12 flex flex-col justify-between">
                    <div>
                      <div className="space-y-5 text-[16.5px] leading-[1.85] text-[#3E2723] max-w-[65ch]">
                        {currentChapter.paragraphs.slice(halfIndex).map((p, offsetIdx) => {
                          const realIdx = halfIndex + offsetIdx;
                          return (
                            <HighlightedParagraph
                              key={realIdx}
                              text={language === "ro" ? p.ro : p.en}
                              isActiveParagraph={speech.activeParagraphIndex === realIdx}
                              activeCharIndex={speech.activeCharIndex}
                            />
                          );
                        })}
                      </div>

                      {/* Bunica's Whisper & Village Word */}
                      <div className="mt-7 pt-5 border-t border-[#E3D7C3] space-y-4">
                        <p className="font-display italic text-[17px] text-[#5A3E2B] leading-relaxed">
                          “
                          {language === "ro"
                            ? currentChapter.bunicaWhisper.ro
                            : currentChapter.bunicaWhisper.en}
                          ”
                          <span className="not-italic text-xs uppercase tracking-widest text-[#8B1E24] ml-2">
                            — Bunica
                          </span>
                        </p>

                        <div className="bg-[#F4EDE0] border border-[#DFD2BE] rounded-lg p-4">
                          <p className="text-[11px] tracking-[0.14em] uppercase text-[#2E5339] font-semibold">
                            {language === "ro"
                              ? UI_COPY.storybook.wordTreasure.ro
                              : UI_COPY.storybook.wordTreasure.en}
                          </p>
                          <p className="mt-1 text-sm text-[#3E2723]">
                            <strong className="font-display text-base text-[#8B1E24]">
                              {currentChapter.folkloreWord.wordRo}
                            </strong>
                            <span className="mx-2 text-[#A7937E]">—</span>
                            <span>
                              {language === "ro"
                                ? currentChapter.folkloreWord.meaningRo
                                : currentChapter.folkloreWord.meaningEn}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 pt-4 border-t border-[#E6DAC7] flex items-center justify-between text-xs text-[#8A7360] tabular-nums">
                      <span>{language === "ro" ? "Poiana Bunicii" : "Bunica's Meadow"}</span>
                      <span>p. {currentChapter.chapterNumber * 2}</span>
                    </div>
                  </article>
                </div>
              )}

              {/* Side-by-Side Footer Notes (Whisper + Folklore Word) */}
              {language === "both" && (
                <div className="px-6 sm:px-10 lg:px-12 py-5 border-t border-[#E3D7C3] bg-[#F8F2E6] grid md:grid-cols-2 gap-6 items-center">
                  <div>
                    <p className="font-display italic text-base text-[#3E2723]">
                      “{currentChapter.bunicaWhisper.en}”
                    </p>
                    <p className="font-display italic text-sm text-[#6B5344] mt-1">
                      “{currentChapter.bunicaWhisper.ro}”
                    </p>
                  </div>
                  <div className="bg-[#FCF9F2] border border-[#DFD2BE] rounded-lg p-3.5 text-sm">
                    <span className="text-[11px] tracking-wider uppercase text-[#2E5339] font-semibold block mb-0.5">
                      {UI_COPY.storybook.wordTreasure.en} · {UI_COPY.storybook.wordTreasure.ro}
                    </span>
                    <strong className="font-display text-base text-[#8B1E24]">
                      {currentChapter.folkloreWord.wordRo}
                    </strong>
                    <span className="mx-1.5 text-[#A7937E]">—</span>
                    <span className="text-[#3E2723]">{currentChapter.folkloreWord.meaningEn}</span>
                    <span className="block text-xs italic text-[#6B5344] mt-0.5">
                      {currentChapter.folkloreWord.meaningRo}
                    </span>
                  </div>
                </div>
              )}

              {/* Interactive Choices OR Story Ending + Chapter History Navigation */}
              <div className="px-6 sm:px-10 lg:px-12 py-7 border-t border-[#DECDB6] bg-[#F4EDE0]/75">
                {isLatestChapter && !currentChapter.isEnding && currentChapter.choices.length > 0 ? (
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <h3 className="font-display text-xl font-semibold text-[#3E2723]">
                        {language === "ro"
                          ? UI_COPY.storybook.whatNext.ro
                          : language === "both"
                          ? `${UI_COPY.storybook.whatNext.en} · ${UI_COPY.storybook.whatNext.ro}`
                          : UI_COPY.storybook.whatNext.en}
                      </h3>

                      {chapters.length >= 2 && (
                        <button
                          type="button"
                          onClick={() => {
                            speech.stop();
                            onConcludeStory();
                          }}
                          className="text-xs font-medium text-[#8B1E24] hover:underline cursor-pointer"
                        >
                          {language === "ro"
                            ? UI_COPY.storybook.finishStory.ro
                            : UI_COPY.storybook.finishStory.en}
                        </button>
                      )}
                    </div>

                    <div className="grid sm:grid-cols-3 gap-3.5">
                      {currentChapter.choices.map((choice) => (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() => {
                            speech.stop();
                            onChooseNext(choice);
                          }}
                          className="group text-left p-4 rounded-xl bg-[#FCF9F2] border border-[#D4C4AC] hover:border-[#8B1E24] hover:bg-[#FFFDF8] transition-all shadow-xs cursor-pointer flex flex-col justify-between"
                        >
                          <div>
                            <p className="font-display font-semibold text-[15.5px] text-[#3E2723] group-hover:text-[#8B1E24] transition-colors leading-snug">
                              {language === "ro" ? choice.ro : choice.en}
                            </p>
                            {language === "both" && (
                              <p className="font-display italic text-sm text-[#6B5344] mt-1">
                                {choice.ro}
                              </p>
                            )}
                            <p className="text-xs text-[#6B5344] mt-2 leading-relaxed">
                              {language === "ro" ? choice.teaserRo : choice.teaserEn}
                            </p>
                          </div>
                          <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#2E5339] group-hover:translate-x-0.5 transition-transform">
                            {language === "ro" ? "Alege această cale" : "Turn the page"}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : currentChapter.isEnding && isLatestChapter ? (
                  <div className="text-center py-3">
                    <p className="font-display italic text-xl text-[#2E5339] mb-4">
                      {language === "ro"
                        ? UI_COPY.storybook.endBanner.ro
                        : language === "both"
                        ? `${UI_COPY.storybook.endBanner.en} · ${UI_COPY.storybook.endBanner.ro}`
                        : UI_COPY.storybook.endBanner.en}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        speech.stop();
                        onResetStory();
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#8B1E24] text-[#FAF6EE] hover:bg-[#6D151A] text-sm font-medium transition-colors cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" />
                      {language === "ro" ? UI_COPY.storybook.newStory.ro : UI_COPY.storybook.newStory.en}
                    </button>
                  </div>
                ) : (
                  /* Viewing an earlier chapter in the story */
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-[#5A3E2B]">
                      {currentChapter.chosenOption && (
                        <>
                          <span className="font-medium text-[#3E2723]">
                            {language === "ro" ? "Alegerea voastră: " : "You chose: "}
                          </span>
                          <span className="italic">
                            {language === "ro"
                              ? currentChapter.chosenOption.ro
                              : currentChapter.chosenOption.en}
                          </span>
                        </>
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectChapter(chapters.length - 1)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#8B1E24] text-[#FAF6EE] text-xs font-medium hover:bg-[#6D151A] transition-colors cursor-pointer"
                    >
                      {language === "ro" ? "Înapoi la Capitolul Curent" : "Jump to Latest Chapter"}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Chapter Page Flipper Strip */}
                {chapters.length > 1 && (
                  <div className="mt-5 pt-4 border-t border-[#DECDB6] flex items-center justify-between gap-4">
                    <button
                      type="button"
                      disabled={activeChapterIndex === 0}
                      onClick={() => onSelectChapter(activeChapterIndex - 1)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#5A3E2B] disabled:opacity-35 hover:text-[#8B1E24] cursor-pointer disabled:cursor-default"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      {language === "ro" ? "Capitolul Anterior" : "Previous Chapter"}
                    </button>

                    <div className="flex items-center gap-1.5">
                      {chapters.map((ch, idx) => (
                        <button
                          key={ch.chapterNumber}
                          type="button"
                          onClick={() => onSelectChapter(idx)}
                          className={`w-7 h-7 rounded-md text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                            idx === activeChapterIndex
                              ? "bg-[#8B1E24] text-[#FAF6EE]"
                              : "bg-[#FAF6EE] text-[#5A3E2B] border border-[#D8CBB8] hover:bg-[#EAE0CE]"
                          }`}
                        >
                          {ch.chapterNumber}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      disabled={activeChapterIndex === chapters.length - 1}
                      onClick={() => onSelectChapter(activeChapterIndex + 1)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#5A3E2B] disabled:opacity-35 hover:text-[#8B1E24] cursor-pointer disabled:cursor-default"
                    >
                      {language === "ro" ? "Capitolul Următor" : "Next Chapter"}
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
