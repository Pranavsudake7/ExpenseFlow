import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  X,
  Send,
  Bot,
  User,
  RotateCcw,
  CheckCircle2,
  Loader2,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Radio,
} from 'lucide-react';
import { aiService } from '../../services/aiService';
import toast from 'react-hot-toast';

// Convert markdown & currency text into clean human speech
const cleanSpeechText = (text) => {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/_(.*?)_/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/•/g, '')
    .replace(/₹/g, ' rupees ')
    .replace(/—/g, ', ')
    .replace(/⚡|🚨|⚠️|✅|💡|👋|💳|📊|💸|📅/g, '')
    .replace(/\n+/g, '. ')
    .replace(/\s{2,}/g, ' ')
    .trim();
};

export default function AICopilotDrawer({ isOpen, onClose }) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text:
        `👋 **Hello! I'm your ExpenseFlow AI Voice & Financial Copilot.**\n\n` +
        `I have direct access to your accounts, budgets, and ledger. You can speak into your microphone or ask questions like:\n\n` +
        `• _"How much did I spend in last month?"_\n` +
        `• _"How much did I spend on 30 Nov 2026?"_\n` +
        `• _"What is my Net Available Liquidity?"_\n` +
        `• _"Add expense of ₹350 for Chai & Snacks"_`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState(null);

  const [suggestions] = useState([
    'How much did I spend in last month?',
    'How much did I spend on 30 Nov 2026?',
    'What is my Net Available Liquidity?',
    'Add expense of ₹350 for Chai & Snacks',
    'Give me tips to save money',
    'Can I afford a ₹40,000 phone?',
    'Explain 50-30-20 rule',
    'How much spent on Food?',
  ]);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);
  const speechTranscriptRef = useRef('');
  const handleSendRef = useRef(null);

  // Setup Web Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-IN'; // Indian English for accurate currency & accent detection

      recognition.onstart = () => {
        setIsListening(true);
        speechTranscriptRef.current = '';
      };

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        speechTranscriptRef.current = transcript;
        setInput(transcript);
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          toast.error('Microphone permission denied.');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        const spoken = speechTranscriptRef.current.trim();
        if (spoken && spoken.length > 1) {
          toast.success('Voice captured! Asking FlowAI...', { icon: '🎙️', duration: 1800 });
          handleSendRef.current?.(spoken);
          speechTranscriptRef.current = '';
        }
      };

      recognitionRef.current = recognition;
    }
  }, []);

  // Cancel any active speech synthesis when drawer closes
  useEffect(() => {
    if (!isOpen) {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setSpeakingMessageId(null);
      if (recognitionRef.current && isListening) {
        recognitionRef.current.stop();
      }
    } else {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 200);
    }
  }, [isOpen, isListening]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Voice output: Speak text using SpeechSynthesis
  const speakText = (text, messageId = null) => {
    if (!('speechSynthesis' in window)) {
      toast.error('Speech synthesis not supported in this browser.');
      return;
    }

    window.speechSynthesis.cancel();

    if (speakingMessageId === messageId && messageId !== null) {
      setSpeakingMessageId(null);
      return;
    }

    const clean = cleanSpeechText(text);
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.lang = 'en-IN';

    // Find Indian English or natural voice if available
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang.includes('en-IN') || v.name.includes('India')) ||
      voices.find((v) => v.lang.startsWith('en')) ||
      voices[0];

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => {
      setSpeakingMessageId(messageId);
    };

    utterance.onend = () => {
      setSpeakingMessageId(null);
    };

    utterance.onerror = () => {
      setSpeakingMessageId(null);
    };

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMessageId(null);
  };

  // Toggle Microphone
  const toggleListening = () => {
    if (!recognitionRef.current) {
      toast.error('Voice recognition is not supported in this browser. Try Chrome/Edge.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        stopSpeaking();
        recognitionRef.current.start();
        toast('Listening... Speak now', { icon: '🎙️', duration: 2500 });
      } catch (err) {
        console.error('Failed to start speech recognition:', err);
      }
    }
  };

  const handleSend = async (messageText = null) => {
    const textToSend = (typeof messageText === 'string' ? messageText : input).trim();
    if (!textToSend || loading) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
    }

    stopSpeaking();

    const userMsg = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await aiService.chat(textToSend);
      if (res.data?.data) {
        const { reply, actionTaken, data } = res.data.data;
        const msgId = (Date.now() + 1).toString();
        const aiMsg = {
          id: msgId,
          sender: 'ai',
          text: reply,
          actionTaken,
          data,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, aiMsg]);

        if (actionTaken?.type === 'TRANSACTION_CREATED') {
          toast.success('Transaction logged via FlowAI!', { icon: '⚡' });
        }

        // Auto-speak response if enabled
        if (autoSpeak) {
          setTimeout(() => {
            speakText(reply, msgId);
          }, 300);
        }
      }
    } catch (err) {
      const errorMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: '⚠️ Sorry, I encountered an issue analyzing your ledger. Please try again.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  handleSendRef.current = handleSend;

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleReset = () => {
    stopSpeaking();
    setMessages([
      {
        id: 'welcome-reset',
        sender: 'ai',
        text: `Conversation restarted. How can I assist with your finances today? You can speak into your microphone or type your question.`,
        timestamp: new Date(),
      },
    ]);
  };

  // Markdown line-by-line renderer
  const renderFormattedText = (raw) => {
    const lines = raw.split('\n');
    return lines.map((line, idx) => {
      let formatted = line
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/_(.*?)_/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code class="bg-black/10 dark:bg-white/10 px-1 py-0.5 rounded text-xs font-mono">$1</code>');

      if (line.startsWith('• ') || line.startsWith('  • ')) {
        return (
          <div
            key={idx}
            className="flex items-start gap-1.5 my-0.5 text-xs sm:text-sm"
            dangerouslySetInnerHTML={{ __html: formatted }}
          />
        );
      }

      if (line.trim() === '') {
        return <div key={idx} className="h-2" />;
      }

      return (
        <p
          key={idx}
          className="my-0.5 text-xs sm:text-sm leading-relaxed"
          dangerouslySetInnerHTML={{ __html: formatted }}
        />
      );
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-screen max-w-full sm:max-w-[440px] h-[100dvh] bg-cream-50 dark:bg-navy-900 sm:border-l border-cream-200 dark:border-navy-750 shadow-2xl flex flex-col justify-between">
          {/* Header */}
          <div className="px-5 py-4 border-b border-cream-200 dark:border-navy-750 bg-white/90 dark:bg-navy-850/90 backdrop-blur-md flex items-center justify-between z-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 via-brand-500 to-amber-400 text-white flex items-center justify-center shadow-pill-orange relative">
                <Sparkles className="w-5 h-5" />
                {isListening && (
                  <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-rose-500" />
                  </span>
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display font-extrabold text-slate-900 dark:text-cream-50 text-base">
                    FlowAI Voice Assistant
                  </h3>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[9px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    AUDIO VOICE READY
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">Ask anything • Voice assistant & ledger copilot</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {/* Auto-Speak Toggle */}
              <button
                type="button"
                onClick={() => {
                  if (autoSpeak) stopSpeaking();
                  setAutoSpeak(!autoSpeak);
                  toast(autoSpeak ? 'Voice output muted' : 'Voice output enabled', {
                    icon: autoSpeak ? '🔇' : '🔊',
                  });
                }}
                title={autoSpeak ? 'Mute AI Voice Responses' : 'Enable AI Voice Responses'}
                className={`p-2 rounded-xl transition-colors ${
                  autoSpeak
                    ? 'text-brand-500 bg-brand-500/10 hover:bg-brand-500/20'
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-cream-100 hover:bg-cream-200 dark:hover:bg-navy-800'
                }`}
              >
                {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={handleReset}
                title="Restart conversation"
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-cream-100 rounded-xl hover:bg-cream-200 dark:hover:bg-navy-800 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onClose}
                title="Close chat"
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-cream-100 rounded-xl hover:bg-cream-200 dark:hover:bg-navy-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Active Listening Audio Wave Banner */}
          {isListening && (
            <div className="px-5 py-2.5 bg-gradient-to-r from-brand-500 to-amber-500 text-white flex items-center justify-between text-xs font-semibold shadow-inner">
              <div className="flex items-center gap-2">
                <span className="flex h-2.5 w-2.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
                </span>
                <span>Listening to your speech... Speak clearly</span>
              </div>
              <button
                type="button"
                onClick={toggleListening}
                className="px-2.5 py-0.5 rounded-full bg-black/20 hover:bg-black/30 text-[11px] font-bold"
              >
                Stop
              </button>
            </div>
          )}

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              const isSpeakingThis = speakingMessageId === msg.id;

              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
                      isUser
                        ? 'bg-slate-800 dark:bg-navy-700 text-cream-50'
                        : 'bg-gradient-to-tr from-brand-600 to-amber-400 text-white shadow-sm'
                    }`}
                  >
                    {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={`max-w-[85%] rounded-2xl p-4 shadow-sm relative group ${
                      isUser
                        ? 'bg-gradient-to-r from-brand-500 to-brand-600 text-white rounded-tr-none'
                        : 'bg-white dark:bg-navy-800 border border-cream-200 dark:border-navy-700/60 text-slate-800 dark:text-cream-50 rounded-tl-none'
                    }`}
                  >
                    <div>{renderFormattedText(msg.text)}</div>

                    {/* Action Execution Badge if created */}
                    {msg.actionTaken?.type === 'TRANSACTION_CREATED' && (
                      <div className="mt-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 flex items-center gap-2 text-xs font-medium">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>Ledger updated automatically! Live liquidity recalculated.</span>
                      </div>
                    )}

                    {/* Bottom strip: Timestamp + Read Aloud speaker button */}
                    <div className="flex items-center justify-between mt-2 pt-1 border-t border-black/5 dark:border-white/5">
                      {!isUser ? (
                        <button
                          type="button"
                          onClick={() => speakText(msg.text, msg.id)}
                          className={`flex items-center gap-1 text-[10px] font-semibold transition-colors ${
                            isSpeakingThis
                              ? 'text-brand-500 animate-pulse'
                              : 'text-slate-400 hover:text-brand-500'
                          }`}
                          title={isSpeakingThis ? 'Stop speaking' : 'Read aloud'}
                        >
                          {isSpeakingThis ? (
                            <>
                              <VolumeX className="w-3.5 h-3.5" />
                              <span>Speaking... (Tap to stop)</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>Read Aloud</span>
                            </>
                          )}
                        </button>
                      ) : (
                        <span />
                      )}

                      <span
                        className={`text-[9px] font-mono ${
                          isUser ? 'text-brand-100' : 'text-slate-400'
                        }`}
                      >
                        {new Intl.DateTimeFormat('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        }).format(new Date(msg.timestamp))}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Thinking / Loading Bubble */}
            {loading && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-amber-400 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-white dark:bg-navy-800 border border-cream-200 dark:border-navy-700/60 rounded-2xl p-3.5 rounded-tl-none flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin text-brand-500" />
                  <span>Analyzing ledger & computing figures...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions & Voice Input Footer */}
          <div className="p-4 border-t border-cream-200 dark:border-navy-750 bg-white/95 dark:bg-navy-850/95 backdrop-blur-md space-y-3">
            {/* Quick Suggestion Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {suggestions.map((sugg, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSend(sugg)}
                  className="whitespace-nowrap px-3 py-1 rounded-full border border-cream-300 dark:border-navy-700 bg-cream-50 dark:bg-navy-800 hover:border-brand-500 hover:text-brand-600 dark:hover:text-brand-400 text-xs font-medium text-slate-600 dark:text-slate-300 transition-all active:scale-95 shrink-0"
                >
                  {sugg}
                </button>
              ))}
            </div>

            {/* Input Bar with Voice Microphone */}
            <div className="relative flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={
                    isListening
                      ? 'Listening to your speech... Speak now'
                      : 'Ask anything or tap mic to speak...'
                  }
                  className={`w-full pl-4 pr-12 py-3 rounded-full border bg-cream-50 dark:bg-navy-900 text-slate-900 dark:text-cream-50 text-xs sm:text-sm transition-all focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 placeholder:text-slate-400 ${
                    isListening
                      ? 'border-brand-500 ring-2 ring-brand-500/20 animate-pulse'
                      : 'border-cream-300 dark:border-navy-700'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => handleSend()}
                  disabled={!input.trim() || loading}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white disabled:opacity-30 transition-all active:scale-95 shadow-sm"
                  title="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>

              {/* Microphone Voice Assistant Button */}
              <button
                type="button"
                onClick={toggleListening}
                className={`p-3 rounded-full transition-all duration-200 active:scale-95 shadow-md shrink-0 flex items-center justify-center ${
                  isListening
                    ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30 scale-105 animate-pulse'
                    : 'bg-gradient-to-tr from-brand-500 to-amber-500 hover:from-brand-600 hover:to-amber-600 text-white'
                }`}
                title={isListening ? 'Stop listening' : 'Speak with Voice Assistant'}
                aria-label="Voice input"
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex justify-between items-center text-[10px] text-slate-400 px-1 font-mono">
              <span className="flex items-center gap-1">
                <Radio className="w-3 h-3 text-brand-500 animate-pulse" />
                Voice Recognition Active
              </span>
              <span>Speak or tap Send</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
