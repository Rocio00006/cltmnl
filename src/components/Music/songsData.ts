import song1 from '../../assets/songs/song1.mp3';
import song2 from '../../assets/songs/song2.mp3';
import song3 from '../../assets/songs/song3.mp3';
import song4 from '../../assets/songs/song4.mp3';

import cover1 from '../../assets/covers/cover1.png';
import cover2 from '../../assets/covers/cover2.png';
import cover3 from '../../assets/covers/cover3.png';
import cover4 from '../../assets/covers/cover4.jpeg';

export interface Song {
  id: number;
  title: string;
  artist: string;
  src: string;
  cover: string;
}

export const songs: Song[] = [
  { id: 1, title: 'Rush', artist: 'Troye Sivan', src: song1, cover: cover1 },
  { id: 2, title: 'Theres nothing holding me back', artist: 'Shaw Mendes', src: song2, cover: cover2 },
  { id: 3, title: 'Love me not', artist: 'ravyn lenae', src: song3, cover: cover3 },
  { id: 4, title: 'undressed', artist: 'sombr', src: song4, cover: cover4 },
];
