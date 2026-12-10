export type FaqItem = {
  question: string;
  answer: string;
};

export const HOME_FAQ_ITEMS: FaqItem[] = [
  {
    question: "How can I book a Tuk Tuk in Ella?",
    answer:
      "Booking a Tuk Tuk with Ella Tuk by Kavith is easy! Browse our available rides, choose your preferred destination and submit your booking directly through our website. You can also contact us through WhatsApp for quick assistance."
  },
  {
    question: "What are the most popular places to visit in Ella?",
    answer:
      "Some of the most popular attractions include Nine Arch Bridge, Little Adam's Peak, Ravana Falls, Ella Rock and Demodara Railway Station. We also offer rides to beautiful waterfalls, tea plantations and scenic viewpoints around Ella."
  },
  {
    question: "How much does a Tuk Tuk ride cost in Ella?",
    answer:
      "Our Tuk Tuk ride prices depend on your selected destination. We provide transparent pricing in both US Dollars (USD) and Sri Lankan Rupees (LKR), so you can check the price before booking."
  },
  {
    question: "Do you offer full-day Tuk Tuk tours in Ella?",
    answer:
      "Yes! Our full-day Tuk Tuk tour allows you to explore five selected attractions around Ella. The tour runs from 8:30 AM to 4:30 PM, costs LKR 15,000 per day and accommodates up to two guests, including a local guide."
  },
  {
    question: "Can I visit Nine Arch Bridge by Tuk Tuk?",
    answer:
      "Absolutely! Nine Arch Bridge is one of the most popular attractions in Ella. We provide convenient Tuk Tuk rides to this iconic railway bridge, where you can enjoy the beautiful surroundings and take memorable photographs."
  },
  {
    question: "Can I visit Ravana Falls by Tuk Tuk?",
    answer:
      "Yes! Ravana Falls is a beautiful waterfall located near Ella. You can book a direct Tuk Tuk ride with us and enjoy one of the area's most famous natural attractions."
  },
  {
    question: "Do you offer motorbike rentals in Ella?",
    answer:
      "Yes! We also offer motorbike rentals for travellers who prefer exploring Ella independently. Our advertised rental price is LKR 3,000 per day."
  },
  {
    question: "Why should I choose Ella Tuk by Kavith?",
    answer:
      "At Ella Tuk by Kavith, we focus on friendly local service, comfortable rides and convenient bookings. We help travellers explore Ella's beautiful attractions while enjoying an authentic local experience."
  },
  {
    question: "How can I contact Ella Tuk by Kavith?",
    answer:
      "You can contact us directly by phone or WhatsApp at +94 78 508 9432. You can also email us at kavithsasalanka@gmail.com or submit a booking request through our website."
  },
  {
    question: "Which destinations can I explore with Ella Tuk by Kavith?",
    answer:
      "You can explore many beautiful destinations around Ella, including Nine Arch Bridge, Little Adam's Peak, Ravana Falls, Kithal Ella Falls, Diyaluma Falls, Lipton's Seat, Demodara and scenic viewpoints around the Ella region."
  }
];

export function buildFaqJsonLd(items: FaqItem[] = HOME_FAQ_ITEMS) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer
      }
    }))
  };
}

