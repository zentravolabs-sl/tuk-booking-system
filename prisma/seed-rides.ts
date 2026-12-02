import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// [name, usd, lkr, km, minutes, category(tag), shortDescription]
const data: [string, number, number, number, number, string, string][] = [
  ["Little Adam's Peak", 10, 3000, 2.5, 10, "Most Popular", "A scenic hilltop offering beautiful panoramic views of Ella and the surrounding mountains."],
  ["Rawana Falls", 13, 4000, 6, 15, "Most Popular", "A spectacular roadside waterfall surrounded by lush green mountains and tropical scenery."],
  ["Ella Rock", 20, 6000, 4.5, 10, "Adventure Ride", "A famous hiking destination offering stunning panoramic views of Ella and the surrounding mountains."],
  ["Kithal Ella Falls", 10, 3000, 3.5, 10, "Nature & Waterfall", "A peaceful hidden waterfall surrounded by lush greenery near Ella."],
  ["Nine Arch Bridge", 12, 3500, 5, 15, "Most Popular", "An iconic colonial-era railway bridge surrounded by beautiful green hills and tea plantations."],
  ["Rawana Cave", 9, 2500, 6, 15, "Adventure Ride", "An ancient cave associated with the legendary King Ravana, located near Ella."],
  ["Halpe Tea Factory", 12, 3500, 7, 18, "Tea & Heritage", "Discover Sri Lanka's tea-making tradition with a tour of a working tea factory."],
  ["Kombukara Falls", 20, 6000, 13, 28, "Nature & Waterfall", "A beautiful natural waterfall surrounded by peaceful Sri Lankan countryside."],
  ["Visari Falls", 29, 9000, 18, 38, "Nature & Waterfall", "A scenic waterfall tucked away among lush forests and mountain landscapes."],
  ["Ella Wala", 33, 10000, 22, 43, "Nature & Waterfall", "A beautiful natural waterfall and swimming spot surrounded by tropical greenery."],
  ["Rakkhitha Kanda Viharaya", 29, 9000, 25, 48, "Tea & Heritage", "A peaceful Buddhist temple offering a glimpse into Sri Lanka's spiritual heritage."],
  ["Demodara Railway Station (Loop)", 9, 2500, 7, 15, "Most Popular", "A unique railway station famous for its remarkable railway track loop."],
  ["Demodara Black Bridge", 10, 3000, 8, 18, "Scenic Viewpoint", "A historic railway bridge offering scenic views of the surrounding countryside."],
  ["Demodara View Point", 12, 3500, 8, 18, "Scenic Viewpoint", "A scenic viewpoint overlooking the beautiful hills and valleys around Demodara."],
  ["Lipton's Seat", 45, 14000, 25, 55, "Sunrise Special", "A spectacular mountain viewpoint overlooking endless tea plantations and valleys."],
  ["Diyaluma Falls", 49, 15000, 39, 55, "Nature & Waterfall", "One of Sri Lanka's tallest waterfalls, famous for spectacular pools and mountain views."],
  ["World's End", 55, 17000, 50, 80, "Scenic Viewpoint", "A dramatic cliff at Horton Plains offering breathtaking views across the surrounding landscape."],
  ["Dunhida Falls", 27, 8000, 24, 40, "Nature & Waterfall", "A magnificent waterfall surrounded by dense forest and natural beauty near Badulla."],
  ["Buduruwagala", 39, 12000, 33, 50, "Tea & Heritage", "An ancient Buddhist rock-carving site featuring impressive statues carved into a massive rock face."],
  ["Nildiya Pokuna", 27, 8000, 25, 48, "Adventure Ride", "A mysterious natural underground water pool surrounded by a fascinating local landscape."],
  ["Amba Tea Factory", 33, 10000, 25, 48, "Tea & Heritage", "Experience organic tea production and enjoy beautiful views of Sri Lanka's tea country."],
  ["Asapuwa Temple", 17, 5000, 12, 25, "Tea & Heritage", "A tranquil Buddhist temple surrounded by greenery and peaceful countryside."],
  ["Dowa Temple", 12, 3500, 7, 18, "Tea & Heritage", "A historic Buddhist temple famous for its ancient rock cave and traditional artwork."],
  ["Bogoda Bridge", 29, 9000, 28, 50, "Tea & Heritage", "A historic wooden bridge and fascinating example of Sri Lanka's traditional architecture."],
  ["Organic Tea Garden", 20, 6000, 8, 20, "Tea & Heritage", "Explore a beautiful tea garden and experience the natural charm of Sri Lanka's tea country."],
  ["Porogala View Point", 17, 5000, 15, 30, "Scenic Viewpoint", "A scenic mountain viewpoint offering panoramic views across the surrounding valleys."],
  ["Pallewela Ella", 27, 8000, 20, 40, "Nature & Waterfall", "A peaceful waterfall destination surrounded by lush greenery and natural beauty."],
  ["Adisham Bungalow", 33, 10000, 25, 40, "Tea & Heritage", "A beautiful historic stone bungalow surrounded by gardens and misty hills."],
  ["Secret Falls", 23, 7000, 15, 30, "Nature & Waterfall", "A quiet hidden waterfall perfect for visitors looking for a peaceful natural escape."],
  ["Ranpuhulan Wala", 5, 1500, 10, 23, "Adventure Ride", "A beautiful natural destination surrounded by forests, streams and peaceful countryside."],
];

const slugify = (s: string) =>
  s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function main() {
  for (let i = 0; i < data.length; i++) {
    const [name, priceUsd, priceLkr, km, mins, tag, shortDescription] = data[i];
    const slug = slugify(name);
    const fields = {
      name, slug, priceUsd, priceLkr, tag, shortDescription,
      distance: `${km} km`, travelTime: `${mins} mins`,
      sortOrder: i + 1, active: true,
    };
    await prisma.ride.upsert({ where: { slug }, update: fields, create: fields });
  }
  console.log(`Seeded ${data.length} rides`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
