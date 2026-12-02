import { PrismaClient, AdminRole, PriceType, DiscountType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("kavithadmin@1157", 10);
  await prisma.user.upsert({
    where: { email: "kavithsasalanka@gmail.com" },
    update: { name: "Kavith Sasalanka", passwordHash, role: AdminRole.SUPER_ADMIN, active: true },
    create: { email: "kavithsasalanka@gmail.com", name: "Kavith Sasalanka", passwordHash, role: AdminRole.SUPER_ADMIN, active: true }
  });

  const cats = [
    { name: "Iconic Landmarks", slug: "iconic-landmarks", description: "World-famous colonial bridges, railway loops, and heritage architecture.", icon: "Landmark", sortOrder: 1 },
    { name: "Mountain Peaks & Hikes", slug: "mountain-peaks-hikes", description: "Panoramic viewpoints, sunrise treks, and misty highland ridges.", icon: "Mountain", sortOrder: 2 },
    { name: "Waterfalls & Nature", slug: "waterfalls-nature", description: "Cascading jungle waterfalls, natural infinity pools, and lush valleys.", icon: "Waves", sortOrder: 3 }
  ];
  const ids: Record<string, string> = {};
  for (const c of cats) {
    ids[c.slug] = (await prisma.destinationCategory.upsert({ where: { slug: c.slug }, update: c, create: c })).id;
  }

  const rides = [
    {
      name: "Nine Arch Bridge", slug: "nine-arch-bridge", categoryId: ids["iconic-landmarks"],
      shortDescription: "Marvel at Sri Lanka's world-famous colonial viaduct tucked deep inside a lush emerald tea valley as the blue mountain train glides across.",
      description: "Known locally as 'Ahas Namaye Palama' (The Bridge of Nine Skies), the Nine Arch Bridge in Demodara is a masterpiece of British-Ceylonese railway engineering. Our Tuk Tuk takes you through a forest ridge road straight to the upper viewpoint, timed with the iconic blue train crossing.",
      coverImage: "/images/rides/nine-arch.jpg", price: 15, currency: "USD", priceType: PriceType.PER_TRIP,
      discountType: DiscountType.PERCENTAGE, discountValue: 20, finalPrice: 12,
      distance: "3.5 km from Ella Town", travelTime: "15 mins", entranceFee: "Free Entry",
      location: "Gotuwala, Ella - Demodara Railway Line", googleMapsUrl: "https://maps.google.com/?q=Nine+Arch+Bridge+Ella",
      bestTimeToVisit: "6:30 AM - 9:30 AM & 3:00 PM - 5:30 PM (Train Schedule)",
      highlights: ["Direct drop-off at the upper tea plantation viewpoint", "Timed arrival for the Blue Mountain Train crossing", "90 minutes for walking & photography"],
      includedServices: ["Hotel Pickup & Drop-off in Ella", "Train Schedule Timing Guidance", "90 Minutes Waiting Time Included", "English-Speaking Local Driver"],
      popular: true, featured: true, active: true,
      seoTitle: "Nine Arch Bridge Tuk Tuk Ride | Ella", seoDescription: "Book a private Tuk Tuk to Nine Arch Bridge in Ella with hotel pickup included.",
      gallery: ["/images/rides/nine-arch.jpg"]
    },
    {
      name: "Little Adam's Peak", slug: "little-adams-peak", categoryId: ids["mountain-peaks-hikes"],
      shortDescription: "Experience a breathtaking 360-degree sunrise or sunset panorama over Ella Gap from an easy, family-friendly ridge trail.",
      description: "Little Adam's Peak rises 1,141 meters above sea level and offers the most rewarding short hike in Sri Lanka. Our Tuk Tuk drops you at the trailhead so you can stroll through fragrant tea estates to the summit ridges.",
      coverImage: "/images/rides/little-adams-peak.jpg", price: 14, currency: "USD", priceType: PriceType.PER_TRIP,
      discountType: DiscountType.FIXED, discountValue: 2, finalPrice: 12,
      distance: "2.8 km from Ella Town", travelTime: "10 mins drive + 30 mins hike", entranceFee: "Free Entry",
      location: "Passara Road, Ella", googleMapsUrl: "https://maps.google.com/?q=Little+Adams+Peak+Ella",
      bestTimeToVisit: "5:30 AM (Sunrise) or 4:00 PM (Sunset)",
      highlights: ["360° views of Ella Rock and Ella Gap", "Easy 30-minute walk through tea bushes", "Golden hour photography guidance"],
      includedServices: ["Round-trip Tuk Tuk Transfer to Trailhead", "2 Hours Waiting Time Included", "Complimentary Bottled Water", "Early Morning Sunrise Pickup Available"],
      popular: true, featured: true, active: true,
      seoTitle: "Little Adam's Peak Tuk Tuk Ride | Ella", seoDescription: "Ride to the Little Adam's Peak trailhead in Ella with waiting time and hotel transfer included.",
      gallery: ["/images/rides/little-adams-peak.jpg"]
    },
    {
      name: "Ravana Falls", slug: "ravana-falls", categoryId: ids["waterfalls-nature"],
      shortDescription: "Feel the cool mist of one of Sri Lanka's widest cascading waterfalls steeped in the ancient legend of King Ravana.",
      description: "Plunging 25 meters down tiered granite ledges, Ravana Falls is a roaring spectacle along the Ella-Wellawaya mountain pass. Enjoy a breezy Tuk Tuk descent through Ella Gap with panoramic valley views.",
      coverImage: "/images/rides/ravana-falls.jpg", price: 15, currency: "USD", priceType: PriceType.PER_TRIP,
      discountType: DiscountType.NONE, discountValue: 0, finalPrice: 15,
      distance: "6.2 km from Ella Town", travelTime: "15 mins", entranceFee: "Free Entry",
      location: "Ella-Wellawaya Highway (A23)", googleMapsUrl: "https://maps.google.com/?q=Ravana+Falls+Ella",
      bestTimeToVisit: "8:00 AM - 5:00 PM",
      highlights: ["Scenic descent down the Ella Gap pass", "Waterfall viewing deck and rock pools", "Fresh king coconut stalls by the bridge"],
      includedServices: ["Private Tuk Tuk Return Ride", "Scenic Viewpoint Stops", "60 Minutes Waiting Time", "Hotel Pickup & Drop-off"],
      popular: true, featured: false, active: true,
      seoTitle: "Ravana Falls Tuk Tuk Excursion | Ella", seoDescription: "Visit Ravana Falls with an experienced local Tuk Tuk driver.",
      gallery: ["/images/rides/ravana-falls.jpg"]
    }
  ];

  for (const r of rides) {
    const { gallery, ...fields } = r;
    const saved = await prisma.destination.upsert({ where: { slug: r.slug }, update: fields, create: fields });
    await prisma.destinationImage.deleteMany({ where: { destinationId: saved.id } });
    for (let i = 0; i < gallery.length; i++) {
      await prisma.destinationImage.create({
        data: { destinationId: saved.id, url: gallery[i], altText: `${r.name} view ${i + 1}`, caption: r.name, sortOrder: i + 1 }
      });
    }
  }
  console.log("Seeded super admin + 3 rides");
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());

