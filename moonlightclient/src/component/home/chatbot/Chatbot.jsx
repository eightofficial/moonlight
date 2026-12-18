"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Bot, MessageCircle, Send, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const QUICK_TOPICS = [
  "Find a machine",
  "Most affordable product",
  "Company contact",
];

const INITIAL_MESSAGES = [
  {
    role: "bot",
    text: "Hi! I’m the Moonlight Machinery assistant. Tell me what you want to make, and I’ll ask one question at a time.",
  },
];

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const audioContextRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const showTimer = window.setTimeout(() => setShowWelcome(true), 900);
    const hideTimer = window.setTimeout(() => setShowWelcome(false), 8000);

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  useEffect(() => {
    if (open) setShowWelcome(false);
  }, [open]);

  function playChatbotSound(type) {
    if (typeof window === "undefined" || !window.AudioContext) return;

    if (!audioContextRef.current) {
      audioContextRef.current = new window.AudioContext();
    }

    const context = audioContextRef.current;
    const frequencies =
      type === "open" ? [660, 880] : type === "reply" ? [760, 920] : [520];

    const playTone = (frequency, startOffset, duration) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const startAt = context.currentTime + startOffset;

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, startAt);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(0.08, startAt + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(startAt);
      oscillator.stop(startAt + duration);
    };

    const startSounds = () => {
      frequencies.forEach((frequency, index) =>
        playTone(frequency, index * 0.09, 0.18),
      );
    };

    if (context.state === "suspended") {
      context.resume().then(startSounds, (error) => {
        console.warn("Unable to play chatbot sound:", error);
      });
      return;
    }

    startSounds();
  }

  async function sendMessage(text) {
    const message = text.trim();
    if (!message || loading) return;

    playChatbotSound("message");
    setMessages((current) => [...current, { role: "user", text: message }]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          history: messages.slice(-10).map(({ role, text }) => ({
            role,
            text,
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to answer.");
      setMessages((current) => [
        ...current,
        { role: "bot", text: data.reply, product: data.product },
      ]);
      playChatbotSound("reply");
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "bot",
          text: error.message || "Unable to answer right now. Please try again.",
        },
      ]);
      playChatbotSound("reply");
    } finally {
      setLoading(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    sendMessage(input);
  }

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-3">
      {open && (
        <section
          aria-label="Moonlight Machinery chatbot"
          className="flex h-[min(620px,calc(100vh-120px))] w-[min(380px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-[#d9d6c9] bg-[#faf9f5] shadow-2xl"
        >
          <header className="flex items-center justify-between bg-[#12372a] px-4 py-3 text-white">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                <Bot size={20} />
              </span>
              <div>
                <p className="text-sm font-semibold">Moonlight Assistant</p>
                <p className="text-xs text-white/70">Product & company help</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close chatbot"
              onClick={() => setOpen(false)}
              className="rounded-full p-2 hover:bg-white/10"
            >
              <X size={20} />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-4">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`mb-3 flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] overflow-hidden rounded-2xl text-sm leading-5 ${
                    message.role === "user"
                      ? "rounded-br-sm bg-[#12372a] text-white"
                      : "rounded-bl-sm border border-[#e4e1d7] bg-white text-[#25332d]"
                  }`}
                >
                  <p className="whitespace-pre-line px-3 py-2">
                    {message.text}
                  </p>
                  {message.product?.slug && (
                    <div className="border-t border-[#e4e1d7]">
                      {message.product.image && (
                        <Image
                          src={message.product.image}
                          alt={message.product.name || "Machine"}
                          width={320}
                          height={180}
                          className="h-40 w-full object-contain bg-[#f3f1eb]"
                        />
                      )}
                      <Link
                        href={`/home/machines/${message.product.slug}`}
                        className="block bg-[#12372a] px-4 py-3 text-center font-semibold text-white hover:bg-[#1c4b3b]"
                      >
                        View product
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <p className="mb-3 w-fit rounded-2xl rounded-bl-sm border border-[#e4e1d7] bg-white px-3 py-2 text-sm text-[#65716b]">
                Thinking…
              </p>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-[#e4e1d7] bg-white p-3">
            <div className="mb-2 flex gap-2 overflow-x-auto pb-1">
              {QUICK_TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  disabled={loading}
                  onClick={() => sendMessage(topic)}
                  className="shrink-0 rounded-full border border-[#c9c6ba] px-3 py-1 text-xs text-[#35433d] hover:bg-[#f0eee7] disabled:opacity-50"
                >
                  {topic}
                </button>
              ))}
            </div>
            <form onSubmit={submit} className="flex items-center gap-2">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={500}
                placeholder="Ask about a product..."
                aria-label="Chat message"
                className="min-w-0 flex-1 rounded-full border border-[#c9c6ba] bg-[#faf9f5] px-4 py-2 text-sm outline-none focus:border-[#12372a]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#12372a] text-white disabled:opacity-50"
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        </section>
      )}

      <AnimatePresence>
        {showWelcome && !open && (
          <motion.button
            type="button"
            initial={{ opacity: 0, x: 18, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 12, scale: 0.96 }}
            transition={{ duration: reduceMotion ? 0 : 0.35, ease: "easeOut" }}
            onClick={() => {
              setShowWelcome(false);
              setOpen(true);
              playChatbotSound("open");
            }}
            aria-label="Open chatbot and say hi"
            className="mb-1 max-w-[240px] rounded-2xl rounded-br-sm border border-[#d9d6c9] bg-white px-4 py-3 text-left text-sm font-medium text-[#25332d] shadow-xl"
          >
            Hi! How can I help you?
          </motion.button>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        aria-label={open ? "Close chatbot" : "Open chatbot"}
        onClick={() => {
          if (!open) playChatbotSound("open");
          setOpen((current) => !current);
        }}
        initial={{ opacity: 0, scale: 0.7 }}
        animate={
          reduceMotion
            ? { opacity: 1, scale: 1 }
            : {
                opacity: 1,
                scale: [1, 1.08, 1],
                y: [0, -6, 0],
              }
        }
        transition={
          reduceMotion
            ? { duration: 0 }
            : {
                opacity: { duration: 0.35 },
                scale: {
                  duration: 2.8,
                  repeat: Infinity,
                  repeatDelay: 1.2,
                  ease: "easeInOut",
                },
                y: {
                  duration: 2.8,
                  repeat: Infinity,
                  repeatDelay: 1.2,
                  ease: "easeInOut",
                },
              }
        }
        className="flex h-14 w-14 items-center justify-center rounded-full bg-[#12372a] text-white shadow-xl hover:bg-[#1c4b3b]"
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </motion.button>
    </div>
  );
}
