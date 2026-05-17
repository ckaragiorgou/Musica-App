import React, { useEffect, useRef, useState } from "react";
import "./App.css";

export default function App() {
  const [songs, setSongs] = useState([]);
  const [currentSong, setCurrentSong] = useState(null);
  const [tab, setTab] = useState("home");
  const [search, setSearch] = useState("");
  const [favorites, setFavorites] = useState([]);
  
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [selectedArtist, setSelectedArtist] = useState(null);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const [volume, setVolume] = useState(0.7);

  const [user, setUser] = useState(null); 
  const [isRegister, setIsRegister] = useState(false);
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  
  // Register States
  const [regUsername, setRegUsername] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regMessage, setRegMessage] = useState("");

  const audioRef = useRef();

  useEffect(() => {
    if (user) {
      fetch("http://127.0.0.1:8000/songs/", { credentials: "include" })
        .then((r) => r.json())
        .then((d) => setSongs(Array.isArray(d) ? d : []));
    }
  }, [user]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume, currentSong]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError("");
    setRegMessage("");

    try {
      const response = await fetch("http://127.0.0.1:8000/login/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ username: loginUsername, password: loginPassword }),
      });

      const data = await response.json();

      if (response.ok) {
        setUser(data.user); 
      } else {
        setLoginError(data.error || "Λανθασμένα στοιχεία σύνδεσης");
      }
    } catch (err) {
      setLoginError("Αποτυχία σύνδεσης με τον διακομιστή");
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoginError("");
    setRegMessage("");

    try {
      const response = await fetch("http://127.0.0.1:8000/register/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: regUsername || regEmail,
          email: regEmail,
          password: regPassword,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setRegMessage("Η εγγραφή ολοκληρώθηκε! Τώρα μπορείτε να συνδεθείτε.");
        setRegUsername("");
        setRegEmail("");
        setRegPassword("");
        setTimeout(() => setIsRegister(false), 2000);
      } else {
        setLoginError(data.error || "Αποτυχία εγγραφής");
      }
    } catch (err) {
      setLoginError("Αποτυχία σύνδεσης με τον διακομιστή");
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("http://127.0.0.1:8000/logout/", { 
        method: "POST",
        credentials: "include" 
       });
    } catch (err) {
      console.log("Σφάλμα κατά την αποσύνδεση");
    }
   
    setUser(null);
    setCurrentSong(null);
    setSongs([]);
    setFavorites([]);
    setTab("home");
    setLoginUsername("");
    setLoginPassword("");
  };

  const getArtistObject = (s) => {
    if (s?.artists && Array.isArray(s.artists) && s.artists.length > 0) {
      return s.artists[0];
    }
    if (s?.artist_details) {
      return s.artist_details;
    }
    if (s?.artist_name || s?.artist) {
      return { id: s.artist || "unknown", firstname: s.artist_name || s.artist, bio: "" };
    }
    return null;
  };

  const getArtistName = (s) => {
    const artist = getArtistObject(s);
    if (!artist) return "Άγνωστος Καλλιτέχνης";
    
    if (artist.firstname || artist.lastname) {
      return `${artist.firstname || ""} ${artist.lastname || ""}`.trim();
    }
    return artist.name || "Άγνωστος Καλλιτέχνης";
  };

  const getAlbumTitle = (s) => {
    if (s?.album && typeof s.album === "object" && s.album.title) {
      return s.album.title;
    }
    if (s?.album && typeof s.album === "object" && s.album.name) {
      return s.album.name;
    }
    if (s?.album_details?.title) return s.album_details.title;
    if (s?.album_name) return s.album_name;
    if (typeof s?.album === "string") return s.album;
    
    return "Άγνωστο Άλμπουμ";
  };

  const playSong = (song) => {
    setCurrentSong(song);
    setCurrentTime(0);
    setDuration(0);
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.play().catch((err) => console.log("Σφάλμα αναπαραγωγής:", err));
      }
    }, 100);
  };

  const toggleFav = (id) => {
    setFavorites((p) =>
      p.includes(id) ? p.filter((x) => x !== id) : [...p, id]
    );
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (e) => {
    const targetTime = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = targetTime;
      setCurrentTime(targetTime);
    }
  };

  const handleVolumeChange = (e) => {
    const val = Number(e.target.value);
    setVolume(val);
  };

  const formatTime = (time) => {
    if (isNaN(time) || time === Infinity) return "0:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const getImageUrl = (path) => {
    if (!path) return null;
    return path.startsWith('http') ? path : `http://127.0.0.1:8000${path}`;
  };

  const filtered = songs.filter((s) =>
    `${s.title} ${getArtistName(s)}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const albums = songs.reduce((acc, s) => {
    let key = "unknown-album";

    if (s?.album && typeof s.album === "object" && s.album.id) {
      key = `album-${s.album.id}`;
    } else if (s?.album_details?.id) {
      key = `album-${s.album_details.id}`;
    } else if (s?.album && (typeof s.album === "number" || typeof s.album === "string")) {
      key = `album-${s.album}`;
    } else {
      key = `no-album-${s.id}`;
    }

    if (!acc[key]) {
      acc[key] = {
        id: key,
        title: getAlbumTitle(s),
        artist: getArtistName(s),
        image: s?.album_details?.image || s?.album?.image || null,
        songs: [],
      };
    }

    acc[key].songs.push(s);
    return acc;
  }, {});

  const openArtistProfile = (song) => {
    const artist = getArtistObject(song);
    if (!artist) return;

    const artistName = getArtistName(song);
    const artistSongs = songs.filter((s) => {
      const currentArtist = getArtistObject(s);
      return currentArtist && currentArtist.id === artist.id;
    });

    setTab("artist-profile");
    setSelectedArtist({
      id: artist.id,
      name: artistName,
      bio: artist.bio || "Δεν υπάρχει διαθέσιμο βιογραφικό.",
      image: artist.image || null,
      songs: artistSongs
    });
  };

  const changeTab = (newTab) => {
    setTab(newTab);
    setSelectedAlbum(null); 
    setSelectedArtist(null);
  };

  if (!user) {
    return (
      <div className="login-screen">
        <div className="login-card">
          <h1>Musica</h1>
          
          {!isRegister ? (
            <>
              <h2>Σύνδεση Χρήστη</h2>
              {loginError && <div className="login-error">{loginError}</div>}
              {regMessage && <div style={{color: '#1db954', marginBottom: '15px', textAlign: 'center'}}>{regMessage}</div>}
              
              <form onSubmit={handleLoginSubmit}>
                <div className="form-group">
                  <label>Email ή Username</label>
                  <input 
                    type="text" 
                    value={loginUsername} 
                    onChange={(e) => setLoginUsername(e.target.value)} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <input 
                    type="password" 
                    value={loginPassword} 
                    onChange={(e) => setLoginPassword(e.target.value)} 
                    required 
                  />
                </div>
                <button type="submit" className="login-btn">
                  Είσοδος
                </button>
              </form>
              <p className="switch-auth" onClick={() => { setIsRegister(true); setLoginError(""); setRegMessage(""); }}>
                Δεν έχετε λογαριασμό; <span>Εγγραφή εδώ</span>
              </p>
            </>
          ) : (
            <>
              <h2>Δημιουργία Λογαριασμού</h2>
              {loginError && <div className="login-error">{loginError}</div>}
              
              <form onSubmit={handleRegisterSubmit}>
                <div className="form-group">
                  <label>Όνομα Χρήστη (Προαιρετικό)</label>
                  <input 
                    type="text" 
                    value={regUsername} 
                    onChange={(e) => setRegUsername(e.target.value)} 
                  />
                </div>
                <div className="form-group">
                  <label>Email (Απαραίτητο)</label>
                  <input 
                    type="email" 
                    value={regEmail} 
                    onChange={(e) => setRegEmail(e.target.value)} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Κωδικός Πρόσβασης</label>
                  <input 
                    type="password" 
                    value={regPassword} 
                    onChange={(e) => setRegPassword(e.target.value)} 
                    required 
                  />
                </div>
                <button type="submit" className="login-btn" style={{backgroundColor: '#1db954'}}>
                  Εγγραφή
                </button>
              </form>
              <p className="switch-auth" onClick={() => { setIsRegister(false); setLoginError(""); }}>
                Έχετε ήδη λογαριασμό; <span>Σύνδεση εδώ</span>
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="sidebar">
        <div>
          <div className="logo">Musica</div>
          <button className={tab === "home" ? "active" : ""} onClick={() => changeTab("home")}>🏠 Αρχική</button>
          <button className={tab === "search" ? "active" : ""} onClick={() => changeTab("search")}>🔍 Αναζήτηση</button>
          <button className={tab === "albums" ? "active" : ""} onClick={() => changeTab("albums")}>💿 Άλμπουμ</button>
          <button className={tab === "favorites" ? "active" : ""} onClick={() => changeTab("favorites")}>❤️ Αγαπημένα</button>
        </div>
        
        <div style={{ padding: "10px 0" }}>
          <button className="logout-btn" onClick={handleLogout}>
            🚪 Αποσύνδεση
          </button>
        </div>
      </div>

      <div className="main">
        <div className="topbar">
          <h2>
            {tab === "home" && `Καλή Ακρόαση, ${user.username || user.email}!`}
            {tab === "search" && "Αναζήτηση"}
            {tab === "albums" && (selectedAlbum ? `💿 ${selectedAlbum.title}` : "Τα Άλμπουμ σας")}
            {tab === "favorites" && "Αγαπημένα Τραγούδια"}
            {tab === "artist-profile" && `🎤 Προφίλ Καλλιτέχνη`}
          </h2>

          {tab === "search" && (
            <input
              className="search"
              placeholder="Αναζήτηση τραγουδιών..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          )}
        </div>

        {tab === "home" && (
          <div className="grid">
            {songs.map((s) => (
              <div className="card" key={s.id} onClick={() => playSong(s)}>
                <div className="cover">
                  {s.image ? <img src={getImageUrl(s.image)} alt={s.title} className="cover-img" /> : "🎵"}
                </div>
                <button
                  className="heart"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFav(s.id);
                  }}
                >
                  {favorites.includes(s.id) ? "❤️" : "🤍"}
                </button>
                <div className="title">{s.title}</div>
                <div className="artist clickable-artist" onClick={(e) => { e.stopPropagation(); openArtistProfile(s); }}>
                  {getArtistName(s)}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "search" && (
          <div className="grid">
            {filtered.map((s) => (
              <div className="card" key={s.id} onClick={() => playSong(s)}>
                <div className="cover">
                  {s.image ? <img src={getImageUrl(s.image)} alt={s.title} className="cover-img" /> : "🔍"}
                </div>
                <button
                  className="heart"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFav(s.id);
                  }}
                >
                  {favorites.includes(s.id) ? "❤️" : "🤍"}
                </button>
                <div className="title">{s.title}</div>
                <div className="artist clickable-artist" onClick={(e) => { e.stopPropagation(); openArtistProfile(s); }}>
                  {getArtistName(s)}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "albums" && (
          <div>
            {selectedAlbum ? (
              <div>
                <button className="back-btn" onClick={() => setSelectedAlbum(null)}>⬅️ Πίσω στα Άλμπουμ</button>
                <div className="grid" style={{ marginTop: "20px" }}>
                  {selectedAlbum.songs.map((s) => (
                    <div className="card" key={s.id} onClick={() => playSong(s)}>
                      <div className="cover">
                        {s.image ? <img src={getImageUrl(s.image)} alt={s.title} className="cover-img" /> : "🎵"}
                      </div>
                      <button
                        className="heart"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFav(s.id);
                        }}
                      >
                        {favorites.includes(s.id) ? "❤️" : "🤍"}
                      </button>
                      <div className="title">{s.title}</div>
                      <div className="artist clickable-artist" onClick={(e) => { e.stopPropagation(); openArtistProfile(s); }}>
                        {getArtistName(s)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid">
                {Object.values(albums).map((a) => (
                  <div key={a.id} className="card album-card" onClick={() => setSelectedAlbum(a)}>
                    <div className="cover">
                      {a.image || a.songs[0]?.album_details?.image ? (
                        <img src={getImageUrl(a.image || a.songs[0]?.album_details?.image)} alt={a.title} className="cover-img" />
                      ) : "💿"}
                    </div>
                    <div className="title">{a.title}</div>
                    <div className="artist">{a.artist} • {a.songs.length} τραγούδια</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "favorites" && (
          <div className="grid">
            {songs
              .filter((s) => favorites.includes(s.id))
              .map((s) => (
                <div className="card" key={s.id} onClick={() => playSong(s)}>
                  <div className="cover">
                    {s.image ? <img src={getImageUrl(s.image)} alt={s.title} className="cover-img" /> : "❤️"}
                  </div>
                  <button
                    className="heart"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFav(s.id);
                    }}
                  >
                    ❤️
                  </button>
                  <div className="title">{s.title}</div>
                  <div className="artist clickable-artist" onClick={(e) => { e.stopPropagation(); openArtistProfile(s); }}>
                    {getArtistName(s)}
                  </div>
                </div>
              ))}
            {songs.filter((s) => favorites.includes(s.id)).length === 0 && (
              <div className="no-favorites">Δεν έχετε προσθέσει ακόμα αγαπημένα τραγούδια.</div>
            )}
          </div>
        )}

        {tab === "artist-profile" && selectedArtist && (
          <div className="artist-profile-container">
            <button className="back-btn" onClick={() => changeTab("home")}>🏠 Επιστροφή στην Αρχική</button>
            
            <div className="artist-header">
              <div className="artist-avatar">
                {selectedArtist.image ? (
                  <img src={getImageUrl(selectedArtist.image)} alt={selectedArtist.name} className="avatar-img" />
                ) : "🎤"}
              </div>
              <div>
                <h1 className="artist-main-title">{selectedArtist.name}</h1>
                <p className="artist-bio-text">{selectedArtist.bio}</p>
              </div>
            </div>

            <h3 style={{ margin: "30px 0 15px 0", color: "white" }}>Τραγούδια του Καλλιτέχνη</h3>
            <div className="grid">
              {selectedArtist.songs.map((s) => (
                <div className="card" key={s.id} onClick={() => playSong(s)}>
                  <div className="cover">
                    {s.image ? <img src={getImageUrl(s.image)} alt={s.title} className="cover-img" /> : "🎵"}
                  </div>
                  <button
                    className="heart"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFav(s.id);
                    }}
                  >
                    {favorites.includes(s.id) ? "❤️" : "🤍"}
                  </button>
                  <div className="title">{s.title}</div>
                  <div className="artist">{getArtistName(s)}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {currentSong && (
        <div className="player-container">
          <div className="player">
            <div className="player-left">
              <div className="mini">
                {currentSong.image ? <img src={getImageUrl(currentSong.image)} alt={currentSong.title} /> : "🎵"}
              </div>
              <div className="player-info">
                <div className="p-title">{currentSong.title}</div>
                <div className="p-artist clickable-artist" onClick={() => openArtistProfile(currentSong)}>
                  {getArtistName(currentSong)}
                </div>
              </div>
              <button className="player-heart" onClick={() => toggleFav(currentSong.id)}>
                {favorites.includes(currentSong.id) ? "❤️" : "🤍"}
              </button>
            </div>

            <div className="player-center">
              <div className="controls">
                <button onClick={() => audioRef.current?.play()}>▶</button>
                <button onClick={() => audioRef.current?.pause()}>⏸</button>
              </div>
            </div>

            <div className="player-right">
              <div className="volume-container">
                <span className="volume-icon">🔊</span>
                <input 
                  type="range" 
                  className="volume-bar" 
                  min="0" 
                  max="1" 
                  step="0.01" 
                  value={volume} 
                  onChange={handleVolumeChange} 
                />
                <span className="volume-text">{Math.round(volume * 100)}%</span>
              </div>
            </div>

            <audio 
              ref={audioRef} 
              src={currentSong.audio_file.startsWith('http') ? currentSong.audio_file : `http://127.0.0.1:8000${currentSong.audio_file}`} 
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
            />
          </div>

          <div className="player-timeline">
            <span className="time-text">{formatTime(currentTime)}</span>
            <input type="range" className="seekbar" min="0" max={duration || 0} value={currentTime} onChange={handleSeek} />
            <span className="time-text">{formatTime(duration)}</span>
          </div>
        </div>
      )}
    </div>
  );
}