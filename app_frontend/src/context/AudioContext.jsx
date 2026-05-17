import React, { createContext, useState, useRef, useEffect } from 'react';

export const AudioContext = createContext();

export const AudioProvider = ({ children }) => {
    const [currentTrack, setCurrentTrack] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [queue, setQueue] = useState([]);
    const audioRef = useRef(new Audio());

    useEffect(() => {
        if (currentTrack) {
            audioRef.current.src = currentTrack.audio_file;
            if (isPlaying) {
                audioRef.current.play().catch(err => console.log("Autoplay blocked:", err));
            }
        }
    }, [currentTrack]);

    const togglePlay = () => {
        if (!currentTrack) return;
        if (isPlaying) {
            audioRef.current.pause();
            setIsPlaying(false);
        } else {
            audioRef.current.play();
            setIsPlaying(true);
        }
    };

    const playTrack = (track, newQueue = []) => {
        setQueue(newQueue);
        setCurrentTrack(track);
        setIsPlaying(true);
    };

    return (
        <AudioContext.Provider value={{ currentTrack, isPlaying, togglePlay, playTrack, audioRef, queue }}>
            {children}
        </AudioContext.Provider>
    );
};