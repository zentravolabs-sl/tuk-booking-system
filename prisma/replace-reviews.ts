import { PrismaClient, ReviewStatus } from "@prisma/client";

const prisma = new PrismaClient();

const reviews = [
  { slug: "nine-arch-bridge", tourTitle: "Nine Arches Bridge", customerName: "James Anderson", country: "United Kingdom",
    comment: "Our driver was really helpful and showed us the best place to see the Nine Arches Bridge. The ride through the small roads and tea fields was a great experience. Would definitely recommend." },
  { slug: "ravana-falls", tourTitle: "Ravana Falls", customerName: "Sophie Martin", country: "France",
    comment: "Very easy and comfortable trip to Ravana Falls. Our driver was friendly and waited for us while we explored. Much easier than trying to arrange transport ourselves." },
  { slug: "little-adams-peak", tourTitle: "Little Adam’s Peak", customerName: "Michael Chen", country: "Singapore",
    comment: "We booked a tuk-tuk to Little Adam’s Peak and had a great experience. The driver arrived on time and gave us some useful tips about the walk. The views from the top were amazing." },
  { slug: "diyaluma-falls", tourTitle: "Diyaluma Falls", customerName: "Anna Müller", country: "Germany",
    comment: "Diyaluma Falls was one of our favourite places in Sri Lanka. The tuk-tuk journey was fun and our driver knew the route well. He also helped us find the right place to start the walk." },
  { slug: "liptons-seat", tourTitle: "Lipton’s Seat", customerName: "Daniel Cooper", country: "Australia",
    comment: "The trip to Lipton’s Seat was beautiful from beginning to end. Driving through the tea plantations in a tuk-tuk was such a Sri Lankan experience. The view at the top was absolutely worth the early start." },
];

async function main() {
  const del = await prisma.customerReview.deleteMany({});
  console.log("Deleted", del.count);
  for (const r of reviews) {
    const dest = await prisma.destination.findFirst({ where: { slug: r.slug } });
    if (!dest) console.warn("No destination for", r.slug);
    await prisma.customerReview.create({
      data: {
        customerName: r.customerName,
        country: r.country,
        rating: 5,
        comment: r.comment,
        tourTitle: r.tourTitle,
        destinationId: dest?.id,
        status: ReviewStatus.APPROVED,
        featured: true,
      },
    });
  }
  console.log("Created", reviews.length);
}

main().finally(() => prisma.$disconnect());

