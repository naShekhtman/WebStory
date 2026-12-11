import { useCallback, useEffect, useRef, useState } from "react";

export type SpeechStatus = "idle" | "playing" | "paused";

interface UseBunicaSpeechOptions {
  paragraphs: string[];
  lang: "en" | "ro";
}

export function useBunicaSpeech({ paragraphs, lang }: UseBunicaSpeechOptions) {
  const [status, setStatus] = useState<SpeechStatus>("idle");
  const [activeParagraphIndex, setActiveParagraphIndex] = useState<number | null>(null);
  const [activeCharIndex, setActiveCharIndex] = useState<number>(-1);
  const [speechRate, setSpeechRate] = useState<number>(0.88);
  const [isSupported, setIsSupported] = useState<boolean>(true);

  const cancelledRef = useRef<boolean>(false);
  const paragraphsRef = useRef<string[]>(paragraphs);
  paragraphsRef.current = paragraphs;

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setIsSupported(false);
    }
  }, []);

  const stop = useCallback(() => {
    cancelledRef.current = true;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setStatus("idle");
    setActiveParagraphIndex(null);
    setActiveCharIndex(-1);
  }, []);

  // Stop narration cleanly if chapter text or language changes
  useEffect(() => {
    stop();
  }, [paragraphs, lang, stop]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const pickVoice = useCallback((targetLang: "en" | "ro"): SpeechSynthesisVoice | null => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    const prefix = targetLang === "ro" ? "ro" : "en";
    const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
    if (!matching.length) return null;

    // Prefer natural/warm voices if available
    const preferred = matching.find((v) =>
      /natural|google|samantha|victoria|karen|alina|ioana|female/i.test(v.name)
    );
    return preferred ?? matching[0];
  }, []);

  const speakParagraph = useCallback(
    (index: number, rate: number, targetLang: "en" | "ro") => {
      const list = paragraphsRef.current;
      if (cancelledRef.current || index >= list.length) {
        setStatus("idle");
        setActiveParagraphIndex(null);
        setActiveCharIndex(-1);
        return;
      }

      const text = list[index];
      if (!text.trim()) {
        speakParagraph(index + 1, rate, targetLang);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = targetLang === "ro" ? "ro-RO" : "en-US";
      utterance.rate = rate;
      utterance.pitch = 1.02;

      const voice = pickVoice(targetLang);
      if (voice) {
        utterance.voice = voice;
      }

      setActiveParagraphIndex(index);
      setActiveCharIndex(0);

      utterance.onboundary = (event) => {
        if (event.name === "word" || typeof event.charIndex === "number") {
          setActiveCharIndex(event.charIndex);
        }
      };

      utterance.onend = () => {
        if (!cancelledRef.current) {
          speakParagraph(index + 1, rate, targetLang);
        }
      };

      utterance.onerror = () => {
        setStatus("idle");
        setActiveParagraphIndex(null);
        setActiveCharIndex(-1);
      };

      window.speechSynthesis.speak(utterance);
    },
    [pickVoice]
  );

  const play = useCallback(() => {
    if (!isSupported || !paragraphs.length) return;

    if (status === "paused") {
      window.speechSynthesis.resume();
      setStatus("playing");
      return;
    }

    cancelledRef.current = false;
    window.speechSynthesis.cancel();
    setStatus("playing");
    speakParagraph(0, speechRate, lang);
  }, [isSupported, paragraphs.length, status, speakParagraph, speechRate, lang]);

  const pause = useCallback(() => {
    if (!isSupported || status !== "playing") return;
    window.speechSynthesis.pause();
    setStatus("paused");
  }, [isSupported, status]);

  const toggleRate = useCallback(() => {
    const nextRate = speechRate < 0.95 ? 1.0 : 0.85;
    setSpeechRate(nextRate);
    if (status === "playing") {
      stop();
    }
  }, [speechRate, status, stop]);

  return {
    status,
    activeParagraphIndex,
    activeCharIndex,
    speechRate,
    isSupported,
    play,
    pause,
    stop,
    toggleRate,
  };
}
