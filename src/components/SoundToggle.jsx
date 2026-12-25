import { Volume2, VolumeX } from 'lucide-react';
import { useAudio } from '../hooks/useAudio.jsx';

export function SoundToggle() {
  const { isEnabled, toggleSound } = useAudio();

  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-label={isEnabled ? 'Mute ambient sound and cues' : 'Enable subtle ambient sound and cues'}
      aria-pressed={isEnabled}
      title={isEnabled ? 'Sound On — Click to Mute' : 'Sound Off — Click to Enable'}
      className={`fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border px-3.5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] backdrop-blur-md transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
        isEnabled
          ? 'border-gold bg-charcoal/95 text-gold-light shadow-gold'
          : 'border-charcoal/15 bg-ivory-warm/90 text-graphite shadow-card hover:border-gold hover:text-charcoal'
      }`}
    >
      {isEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
      <span className="hidden sm:inline">{isEnabled ? 'Sound On' : 'Sound Off'}</span>
    </button>
  );
}
