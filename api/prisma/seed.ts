import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean existing data
  await prisma.booking.deleteMany({});
  await prisma.borrowRequest.deleteMany({});
  await prisma.space.deleteMany({});
  await prisma.book.deleteMany({});
  await prisma.genre.deleteMany({});
  await prisma.user.deleteMany({});

  const defaultPassword = await bcrypt.hash('Password123!', 10);

  // Seed Users
  await prisma.user.createMany({
    data: [
      {
        name: 'Admin Librarian',
        email: 'librarian@library.org',
        password: defaultPassword,
        role: Role.LIBRARIAN,
      },
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: defaultPassword,
        role: Role.PATRON,
      },
    ],
  });

  // Seed Genres
  const genres = await Promise.all([
    prisma.genre.create({ data: { name: 'Science Fiction' } }),
    prisma.genre.create({ data: { name: 'Fantasy' } }),
    prisma.genre.create({ data: { name: 'Mystery' } }),
    prisma.genre.create({ data: { name: 'Non-Fiction' } }),
  ]);

  const [sciFi, fantasy, mystery, nonFiction] = genres;

  // Seed 15+ Books distributed across genres
  const booksData = [
    // Science Fiction
    {
      title: 'Dune',
      author: 'Frank Herbert',
      isbn: '9780441172719',
      totalCopies: 5,
      publishedAt: new Date('1965-08-01'),
      genreId: sciFi.id,
    },
    {
      title: 'Neuromancer',
      author: 'William Gibson',
      isbn: '9780441569564',
      totalCopies: 4,
      publishedAt: new Date('1984-07-01'),
      genreId: sciFi.id,
    },
    {
      title: 'Foundation',
      author: 'Isaac Asimov',
      isbn: '9780553293357',
      totalCopies: 6,
      publishedAt: new Date('1951-06-01'),
      genreId: sciFi.id,
    },
    {
      title: 'Snow Crash',
      author: 'Neal Stephenson',
      isbn: '9780553380958',
      totalCopies: 3,
      publishedAt: new Date('1992-06-01'),
      genreId: sciFi.id,
    },

    // Fantasy
    {
      title: 'The Hobbit',
      author: 'J.R.R. Tolkien',
      isbn: '9780547928227',
      totalCopies: 8,
      publishedAt: new Date('1937-09-21'),
      genreId: fantasy.id,
    },
    {
      title: 'A Game of Thrones',
      author: 'George R.R. Martin',
      isbn: '9780553103540',
      totalCopies: 7,
      publishedAt: new Date('1996-08-01'),
      genreId: fantasy.id,
    },
    {
      title: 'The Name of the Wind',
      author: 'Patrick Rothfuss',
      isbn: '9780756404741',
      totalCopies: 4,
      publishedAt: new Date('2007-03-27'),
      genreId: fantasy.id,
    },
    {
      title: 'The Way of Kings',
      author: 'Brandon Sanderson',
      isbn: '9780765326355',
      totalCopies: 5,
      publishedAt: new Date('2010-08-31'),
      genreId: fantasy.id,
    },

    // Mystery
    {
      title: 'And Then There Were None',
      author: 'Agatha Christie',
      isbn: '9780062073488',
      totalCopies: 6,
      publishedAt: new Date('1939-11-06'),
      genreId: mystery.id,
    },
    {
      title: 'The Girl with the Dragon Tattoo',
      author: 'Stieg Larsson',
      isbn: '9780307269751',
      totalCopies: 4,
      publishedAt: new Date('2005-08-01'),
      genreId: mystery.id,
    },
    {
      title: 'The Da Vinci Code',
      author: 'Dan Brown',
      isbn: '9780307474278',
      totalCopies: 5,
      publishedAt: new Date('2003-03-18'),
      genreId: mystery.id,
    },
    {
      title: 'Gone Girl',
      author: 'Gillian Flynn',
      isbn: '9780307588371',
      totalCopies: 3,
      publishedAt: new Date('2012-06-05'),
      genreId: mystery.id,
    },

    // Non-Fiction
    {
      title: 'Sapiens: A Brief History of Humankind',
      author: 'Yuval Noah Harari',
      isbn: '9780062316097',
      totalCopies: 9,
      publishedAt: new Date('2014-09-04'),
      genreId: nonFiction.id,
    },
    {
      title: 'Educated',
      author: 'Tara Westover',
      isbn: '9780399590504',
      totalCopies: 4,
      publishedAt: new Date('2018-02-20'),
      genreId: nonFiction.id,
    },
    {
      title: 'Atomic Habits',
      author: 'James Clear',
      isbn: '9780735211292',
      totalCopies: 10,
      publishedAt: new Date('2018-10-16'),
      genreId: nonFiction.id,
    },
    {
      title: 'Becoming',
      author: 'Michelle Obama',
      isbn: '9781524763138',
      totalCopies: 6,
      publishedAt: new Date('2018-11-13'),
      genreId: nonFiction.id,
    },
  ];

  for (const book of booksData) {
    await prisma.book.create({ data: book });
  }

  // Seed Study Spaces
  const spacesData = [
    {
      name: 'Quiet Study Pod A',
      floor: '1st Floor',
      capacity: 1,
      amenities: 'Desk lamp, power outlet, acoustic booth',
    },
    {
      name: 'Reading Alcove 2F',
      floor: '2nd Floor',
      capacity: 2,
      amenities: 'Natural light, reading chairs, power outlets',
    },
    {
      name: 'Group Study Room B',
      floor: '2nd Floor',
      capacity: 6,
      amenities: 'Whiteboard, conference table, Wi-Fi',
    },
    {
      name: 'Media Collaboration Suite',
      floor: '3rd Floor',
      capacity: 8,
      amenities: '4K Display, HDMI/USB-C hub, whiteboard',
    },
    {
      name: 'Research & Archive Desk',
      floor: '3rd Floor',
      capacity: 1,
      amenities: 'Oversized reading table, reference access',
    },
  ];

  for (const space of spacesData) {
    await prisma.space.create({ data: space });
  }

  console.log('Seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
