import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AudioContext } from '../context/AudioContext';

const SongList = () => {
    const [songs, setSongs] = useState([]);
    const { playTrack } = useContext(AudioContext);

    useEffect(() => {
        axios.get('http://localhost:8000/api/songs/')
            .then(res => setSongs(res.data))
            .catch(err => console.error("Error loading songs:", err));
    }, []);

    return (
        <div style={{ padding: '20px', color: 'white' }}>
            <h2>Η Βιβλιοθήκη μου</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {songs.map(song => (
                    <div key={song.id} onClick={() => playTrack(song, songs)} style={{
                        padding: '12px', background: '#282828', borderRadius: '6px',
                        cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                    }}>
                        <div>
                            <span style={{ fontWeight: 'bold' }}>{song.title}</span>
                            <span style={{ fontSize: '12px', color: '#b3b3b3', marginLeft: '10px' }}>
                                {song.artists?.map(a => `${a.firstname} ${a.lastname}`).join(', ')}
                            </span>
                        </div>
                        <span style={{ color: '#b3b3b3', fontSize: '14px' }}>{song.album?.title || 'Single'}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SongList;