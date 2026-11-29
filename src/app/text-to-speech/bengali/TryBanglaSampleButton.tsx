'use client';

import React from 'react';

/**
 * Loads the Bangla sample paragraph into the TTS workspace above and
 * switches the workspace to Bengali, so the sample is read by a Bengali
 * voice rather than whichever voice the visitor last used.
 *
 * Page-local bridge, not a workspace change: the workspace owns its own
 * state and exposes no sample-text prop, so this reaches it through the
 * stable DOM hooks the workspace already exposes — the #tts-text-input
 * textarea and the language buttons in the group labelled by
 * #tts-language-label. The text goes in first (native setter + input
 * event, so React's onChange picks it up); only then does the language
 * switch run. Switching first would let the workspace swap in its own
 * Bengali paragraph over an empty box, and switching after the text is
 * set is safe because the switch leaves user-typed text alone.
 *
 * If the workspace is in dialogue mode there is no #tts-text-input and
 * the text step is skipped; the language switch still runs.
 */
export function TryBanglaSampleButton({ sample }: { sample: string }) {
  const handleClick = () => {
    const box = document.getElementById('tts-text-input') as HTMLTextAreaElement | null;
    if (box) {
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype,
        'value',
      )?.set;
      setter?.call(box, sample);
      box.dispatchEvent(new Event('input', { bubbles: true }));
    }

    const group = document.querySelector('[aria-labelledby="tts-language-label"]');
    const bengali = Array.from(group?.querySelectorAll('button') ?? []).find(
      (button) => button.textContent?.trim() === 'Bengali',
    );
    if (bengali && bengali.getAttribute('aria-pressed') !== 'true') {
      bengali.click();
    }

    box?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    box?.focus({ preventScroll: true });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      এই লেখাটি চেষ্টা করুন
    </button>
  );
}
