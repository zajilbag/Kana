import { useState } from 'react';
import { Volume2, Snail } from 'lucide-react';
import { speakJapanese } from '../lib/audio';

interface AudioButtonProps {
  text: string;
  label?: string;
  slow?: boolean;
  variant?: 'primary' | 'secondary' | 'compact';
  className?: string;
}

export function AudioButton({
  text,
  label,
  slow = false,
  variant = 'secondary',
  className = '',
}: AudioButtonProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handlePlay = () => {
    speakJapanese(text, {
      slow,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const defaultLabel = slow ? 'نطق بطيء' : 'استمع للنطق';

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={handlePlay}
        aria-label={label ?? `استمع لنطق ${text}`}
        className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C94A38] ${
          isSpeaking
            ? 'bg-[#C94A38] text-white border-[#C94A38]'
            : 'bg-white text-[#1A2228] border-[#DFDCD2] hover:border-[#C94A38] hover:text-[#C94A38]'
        } ${className}`}
      >
        {slow ? <Snail className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handlePlay}
      className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C94A38] ${
        variant === 'primary'
          ? isSpeaking
            ? 'bg-[#A63A2B] text-white border-[#A63A2B]'
            : 'bg-[#C94A38] text-white border-[#C94A38] hover:bg-[#B23E2D]'
          : isSpeaking
            ? 'bg-[#F0ECE2] text-[#C94A38] border-[#C94A38]'
            : 'bg-white text-[#1A2228] border-[#DFDCD2] hover:border-[#1A2228]'
      } ${className}`}
    >
      {slow ? <Snail className="w-4 h-4 shrink-0" /> : <Volume2 className="w-4 h-4 shrink-0" />}
      <span>{label ?? defaultLabel}</span>
    </button>
  );
}
