import React from 'react';

export interface MicrophoneIconProps extends React.SVGProps<SVGSVGElement> {
  muted?: boolean;
}

export const MicrophoneIcon: React.FC<MicrophoneIconProps> = ({ muted = false, ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    role="img"
    aria-label={muted ? 'Microphone off' : 'Microphone on'}
    {...props}
  >
    <title>{muted ? 'Microphone off' : 'Microphone on'}</title>

    {/* microphone body (same for on/off) */}
    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
    <line x1="12" y1="19" x2="12" y2="23" />

    {/* when muted, draw a clear slash to indicate "mic off" */}
    {muted && (
      <line
        x1="18"
        y1="6"
        x2="6"
        y2="18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
  </svg>
);
