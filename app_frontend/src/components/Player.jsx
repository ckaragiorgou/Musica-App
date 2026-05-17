import React, { useContext } from 'react';
import { AudioContext } from '../context/AudioContext';

const Player = () => {
    const { currentTrack, isPlaying, togglePlay } = useContext(AudioContext);

    if (!currentTrack) return null;

    return (
        <div style={{
            position: 'fixed', bottom: 0, left: 0, right: 0,
            background: '#181818', color: 'white', padding: '15px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            borderTop: '2px solid #1db954', zIndex: 1000
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                {currentTrack.album?.cover_image && (
                    <img src={currentTrack.album.cover_image} alt="Cover" style={{ width: '50px', height: '50px', borderRadius: '4px' }} />
                )}
                <div>
                    <h4 style={{ margin: 0 }}>{currentTrack.title}</h4>
                    <p style={{ margin: 0, fontSize: '12px', color: '#b3b3b3' }}>
                        {currentTrack.artists?.map(a => `${a.firstname} ${a.lastname}`).join(', ')}
                    </p>
                </div>
            </div>
            <div>
                <button onClick={togglePlay} style={{
                    background: '#1db954', border: 'none', borderRadius: '50%',
                    width: '45px', height: '45px', color: 'black', cursor: 'pointer', fontSize: '18px'
                }}>
                    {isPlaying ? '⏸' : '▶'}
                </button>
            </div>
            <div style={{ color: '#b3b3b3', fontSize: '14px' }}>
                {Math.floor(currentTrack.duration / 60)}:{(currentTrack.duration % 60).toString().padStart(2, '0')}
            </div>
        </div>
    );
};

export default Player;