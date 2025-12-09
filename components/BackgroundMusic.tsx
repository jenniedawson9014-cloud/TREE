import React, { useEffect, useRef } from 'react';

interface Props {
  playing: boolean;
}

const BackgroundMusic: React.FC<Props> = ({ playing }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Using a reliable public domain or creative commons Christmas track
    // "Jingle Bells" by Kevin MacLeod
    const audio = new Audio("https://actions.google.com/sounds/v1/holidays/jingle_bells_jazz.ogg");
    audio.loop = true;
    audio.volume = 0.4;
    audioRef.current = audio;

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      if (playing) {
        audioRef.current.play().catch(e => console.warn("Audio autoplay blocked", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [playing]);

  return null;
};

export default BackgroundMusic;
