import foto1 from '../../assets/photos/foto1.jpeg';
import foto2 from '../../assets/photos/foto2.jpeg';
import foto3 from '../../assets/photos/foto3.jpeg';
import foto4 from '../../assets/photos/foto4.jpeg';
import foto5 from '../../assets/photos/foto5.jpeg';
import foto6 from '../../assets/photos/foto6.jpeg';
import foto7 from '../../assets/photos/foto7.jpeg';
import foto8 from '../../assets/photos/foto8.jpeg';
import foto9 from '../../assets/photos/foto9.jpeg';
import foto10 from '../../assets/photos/foto10.jpeg';

export interface Memory {
  id: number;
  photo: string;
  date: string;
  place: string;
  note: string;
}

export const memories: Memory[] = [
  {
    id: 1,
    photo: foto1,
    date: '17-07-2023',
    place: 'La uni',
    note: 'Poco a poco nos íbamos acercando, sin saber qué pasaría al final...',
  },
  {
    id: 2,
    photo: foto2,
    date: '18-08-2023',
    place: 'Heladolandia',
    note: 'Nuestra primera cita y el día de nuestro primero beso :3',
  },
  {
    id: 3,
    photo: foto3,
    date: '14-09-2023',
    place: 'Juntos y sonriendo',
    note: 'Empezando a sentir la felicidad de ser pareja, compartiendo y viviendo nuevas experiencias.',
  },
  {
    id: 4,
    photo: foto4,
    date: '05-11-2023',
    place: 'Flores Amarillas',
    note: 'Intentanto sacarte una sonrisa por cualquier medio posible',
  },
  {
    id: 5,
    photo: foto5,
    date: '04/01/2024',
    place: 'Juntos y felices',
    note: 'Sellando una nueva etapa en nuestras vidas',
  },
  {
    id: 6,
    photo: foto6,
    date: '13-02-2024',
    place: 'Juntos por siempre',
    note: 'Nuestro primer San Valentín Juntos <3',
  },
  {
    id: 7,
    photo: foto7,
    date: '10/11/2025',
    place: 'Nice Park',
    note: 'Marcando un antes y un después',
  },
  {
    id: 8,
    photo: foto8,
    date: '30-11-2025',
    place: 'Happylandia',
    note: 'Aprendiendo a hacer mejor las cosas y mirar hacia el futuro',
  },
    {
    id: 9,
    photo: foto9,
    date: '25-12-2025',
    place: 'Casa',
    note: 'Viviendo nuestra priemra navidad juntos y en familia',
  },
    {
    id: 10,
    photo: foto10,
    date: '14-02-2026',
    place: 'Nice restaurant',
    note: 'Un San Valentín nuevo, lleno de deseos y nuevas perspectivas',
  },
];
