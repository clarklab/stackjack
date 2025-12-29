import { useRef, useCallback, useState, useEffect } from 'react';

// Sound cache to avoid loading the same audio multiple times
const audioCache = new Map<string, HTMLAudioElement>();

// Global background music state to persist across page reloads
declare global {
  interface Window {
    __globalBackgroundMusic?: HTMLAudioElement;
  }
}

// Global mute state management
const MUTE_STORAGE_KEY = 'stackjack_muted';

export function useSound() {
  // Keep track of audio instances to manage playback
  const audioInstancesRef = useRef<HTMLAudioElement[]>([]);
  
  // Mute state from localStorage
  const [isMuted, setIsMuted] = useState(() => {
    const stored = localStorage.getItem(MUTE_STORAGE_KEY);
    return stored === 'true';
  });

  // Sync mute state across tabs/windows
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === MUTE_STORAGE_KEY) {
        setIsMuted(e.newValue === 'true');
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const playSound = useCallback((soundFile: string, volume = 0.7) => {
    // Don't play if muted
    if (isMuted) return null;
    
    try {
      let audio: HTMLAudioElement;

      // Check if audio is already cached
      if (audioCache.has(soundFile)) {
        // Clone the cached audio to allow overlapping sounds
        const cachedAudio = audioCache.get(soundFile)!;
        audio = cachedAudio.cloneNode() as HTMLAudioElement;
      } else {
        // Create new audio instance and cache it
        audio = new Audio(soundFile);
        audioCache.set(soundFile, audio);
        
        // Handle loading errors gracefully
        audio.addEventListener('error', () => {
          console.warn(`Failed to load audio: ${soundFile}`);
        });
      }

      // Configure audio settings
      audio.volume = Math.min(Math.max(volume, 0), 1); // Clamp between 0 and 1
      audio.currentTime = 0; // Reset to beginning

      // Play the sound
      const playPromise = audio.play();
      
      if (playPromise !== undefined) {
        playPromise.catch((error) => {
          // Handle play errors silently (e.g., user hasn't interacted with page yet)
          console.warn(`Failed to play audio: ${soundFile}`, error);
        });
      }

      // Track audio instance for cleanup
      audioInstancesRef.current.push(audio);

      // Clean up audio instance after it finishes playing
      audio.addEventListener('ended', () => {
        const index = audioInstancesRef.current.indexOf(audio);
        if (index > -1) {
          audioInstancesRef.current.splice(index, 1);
        }
      });

      return audio;
    } catch (error) {
      // Fail silently on any errors
      console.warn(`Error playing sound: ${soundFile}`, error);
      return null;
    }
  }, [isMuted]);

  // Function to play background music on loop
  const playBackgroundMusic = useCallback((soundFile: string, volume = 0.5) => {
    // Don't play if muted
    if (isMuted) {
      // If already playing, stop it
      if (window.__globalBackgroundMusic) {
        window.__globalBackgroundMusic.pause();
      }
      return () => {};
    }
    
    try {
      // Check if global background music is already playing
      if (window.__globalBackgroundMusic) {
        const globalAudio = window.__globalBackgroundMusic;
        const filename = soundFile.split('/').pop() || '';
        if (globalAudio.src.includes(filename) && 
            !globalAudio.paused && 
            globalAudio.currentTime > 0 && 
            !globalAudio.ended) {
          console.log(`Background music already playing globally: ${soundFile}`);
          return () => {
            try {
              globalAudio.pause();
              globalAudio.currentTime = 0;
              window.__globalBackgroundMusic = undefined;
            } catch (error) {
              console.warn(`Error stopping background music: ${soundFile}`, error);
            }
          };
        }
      }

      // Also check if any audio element with this source is already playing in DOM
      const existingAudios = Array.from(document.querySelectorAll('audio'));
      for (const existingAudio of existingAudios) {
        const filename = soundFile.split('/').pop() || '';
        if (existingAudio.src.includes(filename) && 
            !existingAudio.paused && 
            existingAudio.currentTime > 0 && 
            !existingAudio.ended) {
          console.log(`Background music already playing in DOM: ${soundFile}`);
          // Store reference in global window object
          window.__globalBackgroundMusic = existingAudio;
          return () => {
            try {
              existingAudio.pause();
              existingAudio.currentTime = 0;
              window.__globalBackgroundMusic = undefined;
            } catch (error) {
              console.warn(`Error stopping background music: ${soundFile}`, error);
            }
          };
        }
      }

      let audio: HTMLAudioElement;

      // Check if audio is already cached
      if (audioCache.has(soundFile)) {
        audio = audioCache.get(soundFile)!;
        // Check if music is already playing
        if (!audio.paused && audio.currentTime > 0 && !audio.ended) {
          console.log(`Background music already playing: ${soundFile}`);
          return () => {
            try {
              audio.pause();
              audio.currentTime = 0;
            } catch (error) {
              console.warn(`Error stopping background music: ${soundFile}`, error);
            }
          };
        }
      } else {
        // Create new audio instance and cache it
        audio = new Audio(soundFile);
        audioCache.set(soundFile, audio);
        // Store in global window object for persistence across page reloads
        window.__globalBackgroundMusic = audio;
        
        // Handle loading errors gracefully
        audio.addEventListener('error', () => {
          console.warn(`Failed to load background music: ${soundFile}`);
        });
      }

      // Configure audio settings for background music
      audio.volume = Math.min(Math.max(volume, 0), 1); // Clamp between 0 and 1
      audio.loop = true; // Enable looping
      audio.currentTime = 0; // Reset to beginning

      // Track interaction cleanup
      let interactionCleanup: (() => void) | null = null;

      // Play the background music with aggressive mobile support
      console.log(`Attempting to play background music: ${soundFile} at volume ${volume}`);
      const playPromise = audio.play();
      
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            console.log(`Background music started successfully: ${soundFile}`);
          })
          .catch((error) => {
            // Handle play errors (e.g., user hasn't interacted with page yet)
            console.warn(`Failed to play background music due to autoplay policy: ${soundFile}. User interaction required.`, error);
            
            // More aggressive unlock pattern for mobile browsers
            const startMusicOnInteraction = () => {
              console.log("User interaction detected, attempting to start background music");
              
              // First try to resume audio context if suspended (for Web Audio API support)
              const audioContext = (window as any).webkitAudioContext || (window as any).AudioContext;
              if (audioContext) {
                const ctx = new audioContext();
                if (ctx.state === 'suspended') {
                  ctx.resume();
                }
              }
              
              // Try to play the audio with more robust error handling
              audio.play()
                .then(() => {
                  console.log(`Background music started after user interaction: ${soundFile}`);
                  // Once it plays, ensure it continues looping
                  audio.loop = true;
                })
                .catch(err => {
                  console.warn("Still failed to play background music after interaction, trying alternative method:", err);
                  // Alternative approach: create a new audio element as a fallback
                  const fallbackAudio = new Audio(soundFile);
                  fallbackAudio.volume = volume;
                  fallbackAudio.loop = true;
                  fallbackAudio.play().catch(e => console.warn("Fallback audio also failed:", e));
                });
            };
            
            // Add multiple event listeners for better mobile coverage
            const interactionEvents = ['touchstart', 'touchend', 'click', 'pointerdown'];
            
            const handleInteraction = () => {
              startMusicOnInteraction();
              // Remove all listeners after first interaction
              interactionEvents.forEach(event => {
                document.removeEventListener(event, handleInteraction);
              });
            };
            
            // Add listeners for all interaction types
            interactionEvents.forEach(event => {
              document.addEventListener(event, handleInteraction, { once: true, passive: true });
            });
            
            // Set up cleanup for all interaction listeners
            interactionCleanup = () => {
              interactionEvents.forEach(event => {
                document.removeEventListener(event, handleInteraction);
              });
            };
          });
      }

      // Return function to stop the background music and clean up listeners
      return () => {
        try {
          audio.pause();
          audio.currentTime = 0;
          // Clear global reference if this is the global audio
          if (window.__globalBackgroundMusic === audio) {
            window.__globalBackgroundMusic = undefined;
          }
          // Clean up any pending interaction listeners
          if (interactionCleanup) {
            interactionCleanup();
            interactionCleanup = null;
          }
        } catch (error) {
          console.warn(`Error stopping background music: ${soundFile}`, error);
        }
      };
    } catch (error) {
      // Fail silently on any errors
      console.warn(`Error playing background music: ${soundFile}`, error);
      return () => {}; // Return no-op function
    }
  }, [isMuted]);

  // Function to stop all currently playing sounds (useful for cleanup)
  const stopAllSounds = useCallback(() => {
    audioInstancesRef.current.forEach(audio => {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch (error) {
        // Ignore errors during cleanup
      }
    });
    audioInstancesRef.current = [];
  }, []);

  // Toggle mute state
  const toggleMute = useCallback(() => {
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);
    localStorage.setItem(MUTE_STORAGE_KEY, String(newMutedState));
    
    // If muting, pause background music
    if (newMutedState && window.__globalBackgroundMusic) {
      window.__globalBackgroundMusic.pause();
    } else if (!newMutedState && window.__globalBackgroundMusic) {
      // If unmuting, try to resume the existing music
      const music = window.__globalBackgroundMusic;
      if (music.paused) {
        music.play().catch(err => {
          console.warn("Failed to resume background music after unmute:", err);
          // If resume fails, clear reference so App can restart it
          window.__globalBackgroundMusic = undefined;
        });
      }
    }
  }, [isMuted]);

  return {
    playSound,
    playBackgroundMusic,
    stopAllSounds,
    isMuted,
    toggleMute
  };
}