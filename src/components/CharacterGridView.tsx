import { useState } from 'react';
import { Volume2, Check, RotateCw } from 'lucide-react';
import {
  CHARACTER_MAP,
  DAKUTEN_GROUPS,
  EXTENDED_RULES,
  HIRAGANA_ROWS,
  KATAKANA_ROWS,
  YOON_GROUPS,
} from '../data/kanaIndex';
import { CharacterProgress, KanaCharacter } from '../types/kana';
import { getMasteryLevel } from '../lib/srs';
import { speakJapanese } from '../lib/audio';

interface CharacterGridViewProps {
  progressMap: Record<string, CharacterProgress>;
  onSelectCharacter: (char: KanaCharacter) => void;
}

type ChartTab = 'hiragana' | 'katakana' | 'extras';

export function CharacterGridView({
  progressMap,
  onSelectCharacter,
}: CharacterGridViewProps) {
  const [activeTab, setActiveTab] = useState<ChartTab>('hiragana');
  const [speakingText, setSpeakingText] = useState<string | null>(null);

  const playSound = (text: string) => {
    speakJapanese(text, {
      onStart: () => setSpeakingText(text),
      onEnd: () => setSpeakingText(null),
    });
  };

  const rows = activeTab === 'hiragana' ? HIRAGANA_ROWS : KATAKANA_ROWS;

  return (
    <div className="space-y-6">
      {/* Header & Segmented Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1A2228]">
            موسوعة الحروف اليابانية
          </h1>
          <p className="text-sm text-[#5E676E] mt-1">
            جميع الحروف الـ 46 للهيراغانا والـ 46 للكاتاكانا، بالإضافة إلى الأصوات المركّبة وقواعد النطق.
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 bg-[#EAE7DD] rounded-xl self-start sm:self-auto"
          role="tablist"
          aria-label="اختيار نظام الكتابة"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'hiragana'}
            onClick={() => setActiveTab('hiragana')}
            className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'hiragana'
                ? 'bg-white text-[#1A2228] shadow-xs'
                : 'text-[#525B62] hover:text-[#1A2228]'
            }`}
          >
            هيراغانا (46)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'katakana'}
            onClick={() => setActiveTab('katakana')}
            className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'katakana'
                ? 'bg-white text-[#1A2228] shadow-xs'
                : 'text-[#525B62] hover:text-[#1A2228]'
            }`}
          >
            كاتاكانا (46)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'extras'}
            onClick={() => setActiveTab('extras')}
            className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'extras'
                ? 'bg-white text-[#1A2228] shadow-xs'
                : 'text-[#525B62] hover:text-[#1A2228]'
            }`}
          >
            الأصوات الإضافية
          </button>
        </div>
      </div>

      {/* Hiragana / Katakana Complete 46-Character Grid */}
      {(activeTab === 'hiragana' || activeTab === 'katakana') && (
        <div className="space-y-4">
          {rows.map((row) => (
            <section
              key={row.id}
              className="bg-white border border-[#E4E1D8] rounded-2xl p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-sm font-semibold text-[#5E676E]">
                  {row.title}
                </h2>
                <span className="text-xs text-[#7D858C] tabular-nums">
                  {row.ids.length} حروف
                </span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 sm:gap-3">
                {row.ids.map((id) => {
                  const char = CHARACTER_MAP[id];
                  if (!char) return null;
                  const prog = progressMap[char.id];
                  const mastery = getMasteryLevel(prog);

                  return (
                    <button
                      key={char.id}
                      type="button"
                      onClick={() => onSelectCharacter(char)}
                      data-testid={`char-card-${char.id}`}
                      className={`group relative flex flex-col items-center justify-center min-h-[104px] p-3 rounded-xl border text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C94A38] ${
                        mastery === 'mastered'
                          ? 'bg-[#F3FAF8] border-[#BCE0D7] hover:border-[#1D6F63]'
                          : mastery === 'review'
                            ? 'bg-[#FFF8F1] border-[#F2D3B3] hover:border-[#C94A38]'
                            : 'bg-[#FAF9F5] border-[#E8E4DA] hover:border-[#1A2228] hover:bg-white'
                      }`}
                    >
                      {/* Mastery Indicator Icon */}
                      {mastery === 'mastered' && (
                        <span
                          className="absolute top-2 left-2 text-[#1D6F63]"
                          title="متقن"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                      {mastery === 'review' && (
                        <span
                          className="absolute top-2 left-2 text-[#D97706]"
                          title="يحتاج مراجعة"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </span>
                      )}

                      <span className="font-jp text-4xl sm:text-5xl font-semibold text-[#1A2228] leading-none group-hover:text-[#C94A38] transition-colors">
                        {char.char}
                      </span>

                      <div className="mt-2.5 flex items-center gap-1.5 text-xs">
                        <span className="font-semibold text-[#1A2228]">
                          {char.arabicApprox}
                        </span>
                        <span className="text-[#B8B4A8]" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono-num text-[#5E676E]">
                          {char.romaji}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Extended Sounds: Dakuten, Handakuten, Combined (Yoon), Long Vowels, Small tsu, Pronunciation Notes */}
      {activeTab === 'extras' && (
        <div className="space-y-8">
          {/* Dakuten & Handakuten */}
          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-[#1A2228]">
                أولاً: الداكوتين (゛) والهانداكوتين (゜)
              </h2>
              <p className="text-sm text-[#5E676E] mt-1">
                اضغط على أي حرف للاستماع إلى نطقه الصحيح في الهيراغانا والكاتاكانا.
              </p>
            </div>

            <div className="space-y-4">
              {DAKUTEN_GROUPS.map((group) => (
                <div
                  key={group.title}
                  className="bg-white border border-[#E4E1D8] rounded-2xl p-4 sm:p-5"
                >
                  <h3 className="text-base font-semibold text-[#1A2228]">
                    {group.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5E676E] mt-1 mb-4">
                    {group.description}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    {group.items.map((item) => (
                      <button
                        key={item.char}
                        type="button"
                        onClick={() => playSound(item.char)}
                        className={`flex flex-col items-center justify-center min-h-[92px] p-3 rounded-xl border transition-colors cursor-pointer ${
                          speakingText === item.char
                            ? 'bg-[#FDF3F1] border-[#C94A38]'
                            : 'bg-[#FAF9F5] border-[#E8E4DA] hover:border-[#1A2228]'
                        }`}
                      >
                        <div className="flex items-baseline gap-2">
                          <span className="font-jp text-3xl font-semibold text-[#1A2228]">
                            {item.char}
                          </span>
                          {item.katakanaChar && (
                            <span className="font-jp text-xl text-[#5E676E]">
                              {item.katakanaChar}
                            </span>
                          )}
                        </div>
                        <div className="mt-2 flex items-center gap-1.5 text-xs">
                          <span className="font-semibold text-[#C94A38]">
                            {item.arabicApprox}
                          </span>
                          <span className="text-[#B8B4A8]" aria-hidden="true">·</span>
                          <span className="font-mono-num text-[#5E676E]">
                            {item.romaji}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Combined Sounds (Yoon) */}
          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-[#1A2228]">
                ثانياً: الأصوات المركّبة (اليوؤون — きゃ، しゃ، チャ)
              </h2>
              <p className="text-sm text-[#5E676E] mt-1">
                تُكوَّن بدمج حرف من عمود (i) مع حرف صغير من (ゃ، ゅ، ょ) لتنطق كمقطع واحد سريع.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {YOON_GROUPS.map((group) => (
                <div
                  key={group.title}
                  className="bg-white border border-[#E4E1D8] rounded-2xl p-4 sm:p-5"
                >
                  <h3 className="text-sm font-semibold text-[#1A2228] mb-3">
                    {group.title}
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {group.items.map((item) => (
                      <button
                        key={item.char}
                        type="button"
                        onClick={() => playSound(item.char)}
                        className={`flex flex-col items-center justify-center min-h-[82px] p-2.5 rounded-xl border transition-colors cursor-pointer ${
                          speakingText === item.char
                            ? 'bg-[#FDF3F1] border-[#C94A38]'
                            : 'bg-[#FAF9F5] border-[#E8E4DA] hover:border-[#1A2228]'
                        }`}
                      >
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-jp text-2xl font-semibold text-[#1A2228]">
                            {item.char}
                          </span>
                          {item.katakanaChar && (
                            <span className="font-jp text-sm text-[#5E676E]">
                              {item.katakanaChar}
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 text-xs">
                          <span className="font-semibold text-[#C94A38]">
                            {item.arabicApprox}
                          </span>
                          <span className="mx-1 text-[#B8B4A8]">·</span>
                          <span className="font-mono-num text-[#5E676E]">
                            {item.romaji}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Long Vowels, Small Tsu, and Common Pronunciation Differences */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-[#1A2228]">
              ثالثاً: المدّ والتشديد وفروقات النطق
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {EXTENDED_RULES.map((rule) => (
                <article
                  key={rule.id}
                  className="bg-white border border-[#E4E1D8] rounded-2xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <h3 className="text-base font-bold text-[#1A2228]">
                      {rule.title}
                    </h3>
                    <p className="text-sm text-[#4A535A] mt-2 leading-relaxed">
                      {rule.summary}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#ECE9E0] space-y-2.5">
                    {rule.examples.map((ex) => (
                      <div
                        key={ex.jp}
                        className="flex items-center justify-between gap-2 bg-[#FAF9F5] rounded-xl px-3 py-2"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-jp text-lg font-semibold text-[#1A2228]">
                              {ex.jp}
                            </span>
                            <span className="font-mono-num text-xs text-[#5E676E]">
                              {ex.romaji}
                            </span>
                          </div>
                          <div className="text-xs text-[#5E676E] mt-0.5">
                            <span className="font-medium text-[#C94A38]">
                              {ex.arabicApprox}
                            </span>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span>{ex.meaning}</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => playSound(ex.jp.replace(/ · /g, '، '))}
                          aria-label={`استمع لنطق ${ex.jp}`}
                          className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-lg border border-[#DFDCD2] bg-white text-[#1A2228] hover:border-[#C94A38] hover:text-[#C94A38] transition-colors shrink-0 cursor-pointer"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
