import { DEFAULT_ORDER } from "./sections";
import type { CustomFont, FontRole, Sizes } from "./theme";
// ─────────────────────────────────────────────────────────────
//  ALL INVITATION CONTENT LIVES HERE — edit this file per client.
// ─────────────────────────────────────────────────────────────

export const defaultWedding = {
  // The couple's lettering reads "Pipo and Fendi": the site shows the groom first.
  groom: "Pipo",
  bride: "Fendi",
  groomFull: "Edward Philip I. Villanueva",
  brideFull: "Fendi EJ R. Bautista",
  monogram: ["F", "P"] as [string, string],
  monogramImage: "/monogram/monogram-web.png", // the FP monogram (burgundy F, moss-green P, pink blossom sprig); used as a CSS mask, or as is
  // the couple's names as lettering (loader, envelope card, hero); "" = typed names instead
  nameImage: "/monogram/couple-name.webp",
  // white lettering for the dark loading screen and the hero photo; "" = nameImage
  nameImageLight: "/monogram/couple-name-light.webp",
  hashtag: "#PipoFinallyFendiOne", // the couple's wedding hashtag ("" hides it)

  // ISO date with Philippine timezone offset (+08:00) — ceremony at 3:30 PM, reception from 6:00 PM, same venue
  dateISO: "2027-02-21T15:30:00+08:00",
  dateLabel: "February 21, 2027",
  endISO: "2027-02-21T22:00:00+08:00", // end of the reception (for search engines' event listing)

  meta: {
    title: "Pipo & Fendi · February 21, 2027 · Wedding Invitation",
    description: "Together with their families, Pipo & Fendi joyfully invite you to celebrate their wedding on Sunday, February 21, 2027 — ceremony at 3:30 PM and reception to follow at Sefriya Farm and Orchard (Grand Pavilion and Garden), Alitagtag, Batangas. Open your invitation and kindly RSVP.",
    // link preview shown in Messenger, Viber, WhatsApp, iMessage… (og/LinkPreview.png)
    image: "/og/LinkPreview.png",
    imageWidth: 1733, // the real size of the picture above, sent with the preview so apps can lay it out before loading it
    imageHeight: 907,
  },

  // Background music (loops after the envelope opens)
  music: "/audio/Two%20Words%20-%20Lea%20Salonga%20(inst).mp3",

  // Ceremony and reception at the same venue: components/Venues.tsx shows one "Ceremony & Reception" card with the
  // photos of both (drone views of Sefriya's pavilion, gazebo and gardens).
  ceremony: {
    label: "Ceremony",
    name: "Sefriya Farm and Orchard",
    address: "Grand Pavilion and Garden · Alitagtag, Batangas",
    time: "3:30 PM",
    image: "ceremony",
    images: ["/images/details/venue-1.webp", "/images/details/venue-2.webp", "/images/details/venue-3.webp", "/images/details/venue-4.webp"] as string[],
    mapUrl: "https://maps.app.goo.gl/E41WNSn7ELBDwD3x5",
  },
  reception: {
    label: "Reception",
    name: "Sefriya Farm and Orchard",
    address: "Grand Pavilion and Garden · Alitagtag, Batangas",
    time: "6:00 PM",
    image: "reception",
    images: [] as string[],
    mapUrl: "https://maps.app.goo.gl/E41WNSn7ELBDwD3x5",
  },

  // Save the Date film (YouTube), shown right after the calendar. Paste any YouTube link in the dashboard.
  // thumbnail: picture shown before playing (empty = YouTube's own thumbnail)
  video: {
    url: "", // "" hides the section — paste the couple's film link in the dashboard
    thumbnail: "/images/landscape/couples%20(7).webp",
    eyebrow: "A little film for you",
    title: "Save the Date",
  },

  // Love story timeline (after the video). Each chapter: when, title, text and a photo. Edit in the dashboard.
  loveStory: {
    eyebrow: "Our love story",
    title: "Two Hearts, One Story",
    intro: "“Love is patient, love is kind… It always protects, always trusts, always hopes, always perseveres.” — 1 Corinthians 13:4, 7",
    chapters: [
      { when: "The beginning", title: "Two Paths", image: "/images/portrait/couples%20(5).webp",
        text: "Two busy lives, two ordinary paths — each one quietly leading toward the other long before either of them knew it." },
      { when: "Getting to know you", title: "Endless Conversations", image: "/images/portrait/couples%20(7).webp",
        text: "Long talks over good food, laughter that made the hours disappear, and the comfort of finding someone who simply understands. Somewhere between the stories and the smiles, a friendship became something more." },
      { when: "Growing together", title: "Through Every Season", image: "/images/portrait/couples%20(10).webp",
        text: "Through busy days and quiet ones, they learned to pray together, to listen, and to choose each other again and again — building on a foundation that lasts." },
      { when: "The question", title: "Forever Starts with Yes", image: "/images/portrait/couples%20(4).webp",
        text: "One unforgettable moment, one ring and one heartfelt question. Pipo asked Fendi to spend the rest of her life with him — and she said yes." },
      { when: "February 21, 2027", title: "Pipo, Finally Fendi One", image: "/images/portrait/couples%20(2).webp",
        text: "“So they are no longer two, but one.” — Matthew 19:6. On February 21, 2027, before God, our families and our dearest friends, we will say “I do” in the gardens of Sefriya Farm and Orchard — and we would love for you to be there." },
    ] as StoryChapter[],
  },

  // Order of the day (edit times in the dashboard)
  schedule: [
    { time: "3:30 PM", label: "Ceremony", place: "Sefriya Farm and Orchard · Garden", note: "The processional starts promptly at 3:30 PM — kindly arrive early" },
    { time: "5:00 PM", label: "Cocktails", place: "Sefriya Farm and Orchard" },
    { time: "6:00 PM", label: "Dinner", place: "Grand Pavilion" },
    { time: "9:00 PM", label: "Afterparty", place: "Grand Pavilion", icon: "dance" },
  ] as { time: string; label: string; place?: string; note?: string; icon?: string }[], // place = location; icon: picked from the label (lib/timeline.ts), or name one

  // Where to Stay: recommended hotels for out-of-town guests (the section hides itself when the list is empty)
  accommodation: {
    eyebrow: "For Our Out-of-Town Guests",
    title: "Where to Stay",
    intro:
      "Travelling from afar to celebrate with us? We are so grateful — and we want you to rest well. Here are a few places in nearby Lipa City, about 30–40 minutes’ drive from Sefriya Farm in Alitagtag, that we happily recommend.",
    note: "Rooms may fill up around our wedding date, so we suggest booking early. Please allow for traffic on the drive to Alitagtag — the processional starts at exactly 3:30 PM. If you need any help planning your stay, don’t hesitate to message us.",
    // photos: the hotels' own listing photos (provided by the properties via Agoda), credited on each card (public/images/stay)
    hotels: [
      {
        name: "The Suites at Mount Malarayat",
        address: "Mount Malarayat Golf & Country Club, Brgy. Dagatan, Lipa City",
        mapUrl: "https://www.google.com/maps/search/?api=1&query=The+Suites+at+Mount+Malarayat+Lipa+City",
        note: "A quiet stay inside the golf and country club estate, with a large pool, tennis court and spa — lovely for families making a weekend of it.",
        images: ["/images/stay/malarayat.webp"],
        credit: "The Suites at Mount Malarayat via Agoda",
        creditUrl: "https://www.agoda.com/",
      },
      {
        name: "Solano Hotel & Resort at Casa Ysabel",
        address: "Casa Ysabel, G. A. Solis Street, Poblacion, Lipa City",
        mapUrl: "https://www.google.com/maps/search/?api=1&query=Solano+Hotel+and+Resort+Casa+Ysabel+Lipa+City",
        note: "Filipino-Spanish charm beside the Lipa Cathedral, in the heart of the city — with a garden courtyard, an outdoor pool and a coffee shop.",
        images: ["/images/stay/casa-ysabel.webp"],
        credit: "Solano Hotel & Resort at Casa Ysabel via Agoda",
        creditUrl: "https://www.agoda.com/",
      },
      {
        name: "Hotel 1925",
        address: "Lamar, Pilahan Street, Brgy. Sabang, Lipa City",
        mapUrl: "https://www.google.com/maps/search/?api=1&query=Hotel+1925+Lipa+City",
        note: "A boutique hotel in a restored warehouse, full of old-world character: machuca tiles, a grand staircase, 16 suites and two restaurants.",
        images: ["/images/stay/hotel-1925.webp"],
        credit: "Hotel 1925 via Agoda",
        creditUrl: "https://www.agoda.com/",
      },
      {
        name: "AMALFI718 Hotel",
        address: "Km 84, President Jose P. Laurel Highway, Brgy. Sabang, Lipa City",
        mapUrl: "https://www.google.com/maps/search/?api=1&query=AMALFI718+Hotel+Lipa+City",
        note: "A boutique hotel right across from SM City Lipa, with an outdoor pool, a restaurant and a lounge — easy for shopping and dining nearby.",
        images: ["/images/stay/amalfi718.webp"],
        credit: "AMALFI718 Hotel via Agoda",
        creditUrl: "https://www.agoda.com/",
      },
    ] as Hotel[],
  },

  // "Explore": sights near the venue, for guests staying a day or two.
  explore: {
    eyebrow: "While You’re in Town",
    title: "Explore Batangas",
    intro: "Staying a little longer? Here are a few places we love near Alitagtag.",
    spots: [] as Spot[],
  },

  // Guest attire color palette (ladies' gowns; gentlemen wear a beige or cream barong)
  motif: [
    { name: "Powder Blue", hex: "#A9C4E4" },
    { name: "Blush Pink", hex: "#E8AEB4" },
    { name: "Chamomile", hex: "#F2DC94" },
    { name: "Peach", hex: "#F2A47E" },
  ],

  dressCode: {
    subtitle: "Strictly Formal · A Garden Evening", // under the title (the motif's name); "" = none
    guideImage: "", // one attire illustration under the banner; "" = none (the looks below carry their own pictures)
    showGuide: true,
    kind: "Our Garden Palette", // heading above the color circles; "" = none
    showMotif: true, // the color circles
    // one item per line = a bulleted list; a line in CAPITALS = its heading. "" = none
    intro:
      "Come dressed for a formal evening among the flowers. We would love to see you in the soft, sunlit shades of our garden, so you bloom right along with it.",
    showGroups: true,
    layout: "cards" as "cards" | "accordion", // cards: every look shown at once; accordion: tap a title to open it
    groups: [
      {
        title: "For the Gentlemen",
        gentlemen: "A classic barong in beige or cream, paired with black trousers and polished dress shoes.",
        ladies: "",
        colors: ["#E3CDB2", "#F1E6D3", "#1C1C1C"],
        image: "/images/details/gentlemen.webp",
        hidden: false,
      },
      {
        title: "For the Ladies",
        gentlemen: "",
        ladies: "An evening gown or full-length formal dress in powder blue, blush pink, chamomile or peach.",
        colors: ["#A9C4E4", "#E8AEB4", "#F2DC94", "#F2A47E"],
        note: "A gentle request: kindly refrain from wearing white, cream or beige dresses.",
        image: "/images/details/ladies.webp",
        hidden: false,
      },
    ] as DressGroup[],
  },

  // Personal letter shown when the link has ?to=<slug> (slug = full name, lowercased, dashes).
  // See /invites for every guest's personal link. The Entourage section is built from the invites
  // (role → group) and shows only Approved people.
  letter: {
    lines: [
      "Yes, you read that right!",
      "As we count down the days to saying “I do,” we keep thinking about the people who have loved us, guided us and cheered us on — the ones we want closest to us when that moment comes.",
      "You are one of them.",
    ],
    // a short paragraph for each kind of role, shown just before the question ({nickname} works here too)
    notes: {
      sponsors: "Our day would not be complete without you walking down the aisle with us.",
      honor: "You have been there through every chapter of our story. There is no one we would rather have standing right beside us when we say “I do.”",
      squad: "You have filled our lives with laughter, support and so many memories. Our day would not be complete without you walking down the aisle with us.",
      little: "We have a very special job for you on our wedding day, and we can’t wait to see you walk down the aisle!",
      special: "You hold a special place in our hearts, and we would be honored to have you play a part in our ceremony.",
    },
    signoff: "With love,",
    // message the dashboard pre-fills when you share someone's link. {nickname} {name} {role} {couple} {link}
    shareMessage:
      "Hi {nickname}! 💌\n\n{couple} have a special question for you. Open your personal invitation here:\n{link}",
  },
  // Roles you add in the dashboard (Personal Invites → Roles), each with its own heading in the Entourage.
  // label = heading on the site, ask = the "Will you be …?" text. e.g. { label: "Candle Sponsors", ask: "our candle sponsor" }
  customRoles: [{ label: "Flower Boys", ask: "our flower boy" }] as CustomRole[],
  // the line under "The Entourage" heading: the two families' surnames ("" = none)
  entourageFamilies: "Villanueva & Bautista Families",
  // The approved Entourage. The "Invites" tab of the Google Sheet (lib/content.ts) wins as soon as it has anyone in it;
  // while it is empty, this list is shown. Principal Sponsors: one person per line, Ninong (gentlemen, left) and Ninang (ladies, right); a Ninong followed
  // by a Ninang share a row as a couple, anyone else sits alone on their own side. Order = the printed entourage.
  invites: [
    { name: "Dr. Jose Teodoro Villanueva", nickname: "", role: "Father of the Groom", status: "approved" },
    { name: "Dr. Maria Jessie Villanueva", nickname: "", role: "Mother of the Groom", status: "approved" },
    { name: "Engr. Eduardo Bautista", nickname: "", role: "Father of the Bride", status: "approved" },
    { name: "Dr. Susan Bautista", nickname: "", role: "Mother of the Bride", status: "approved" },
    { name: "Rinri Austria", nickname: "", role: "Ninong", status: "approved" },
    { name: "Abigail Austria", nickname: "", role: "Ninang", status: "approved" },
    { name: "Arnold Bautista", nickname: "", role: "Ninong", status: "approved" },
    { name: "Maricar Reyes", nickname: "", role: "Ninang", status: "approved" },
    { name: "Generoso Bautista", nickname: "", role: "Ninong", status: "approved" },
    { name: "Rosely Bautista", nickname: "", role: "Ninang", status: "approved" },
    { name: "Anthony Joseph Cole", nickname: "", role: "Ninong", status: "approved" },
    { name: "Janet Cole", nickname: "", role: "Ninang", status: "approved" },
    { name: "Conrado Ebreo", nickname: "", role: "Ninong", status: "approved" },
    { name: "Geraldine Ebreo", nickname: "", role: "Ninang", status: "approved" },
    { name: "Roy Reodica Gonzales", nickname: "", role: "Ninong", status: "approved" },
    { name: "Rina Redempta Rueca Del Rio", nickname: "", role: "Ninang", status: "approved" },
    { name: "Apolonio Javier Jr.", nickname: "", role: "Ninong", status: "approved" },
    { name: "Anne Marie Joyce Javier", nickname: "", role: "Ninang", status: "approved" },
    { name: "Rommel Lojo", nickname: "", role: "Ninong", status: "approved" },
    { name: "Annelee Lojo", nickname: "", role: "Ninang", status: "approved" },
    { name: "Robert Magsino", nickname: "", role: "Ninong", status: "approved" },
    { name: "Rowena Magsino", nickname: "", role: "Ninang", status: "approved" },
    { name: "Arturo Marquiño", nickname: "", role: "Ninong", status: "approved" },
    { name: "Ma. Glenda Marquiño", nickname: "", role: "Ninang", status: "approved" },
    { name: "Jose Myles Mercado", nickname: "", role: "Ninong", status: "approved" },
    { name: "Ma. Susan Mercado", nickname: "", role: "Ninang", status: "approved" },
    { name: "Patrick Gerard Moral", nickname: "", role: "Ninong", status: "approved" },
    { name: "Eileen Jane Palamos", nickname: "", role: "Ninang", status: "approved" },
    { name: "Edgar Polintan", nickname: "", role: "Ninong", status: "approved" },
    { name: "Theresa Polintan", nickname: "", role: "Ninang", status: "approved" },
    { name: "Tim Trinidad", nickname: "", role: "Ninong", status: "approved" },
    { name: "Fe Esperanza Leynes", nickname: "", role: "Ninang", status: "approved" },
    { name: "Alan Villanueva", nickname: "", role: "Ninong", status: "approved" },
    { name: "Gemma Villanueva", nickname: "", role: "Ninang", status: "approved" },
    { name: "Jose Vitan", nickname: "", role: "Ninong", status: "approved" },
    { name: "Macy Vitan", nickname: "", role: "Ninang", status: "approved" },
    { name: "Atty. Ivan Justin Indino", nickname: "", role: "Best Man", status: "approved" },
    { name: "Kricel Anne Ingco", nickname: "", role: "Best Man", status: "approved" },
    { name: "Dr. Jessica Margaux Sarmiento", nickname: "", role: "Matron of Honor", status: "approved" },
    { name: "Nicholo Andre Villanueva", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Dr. Louis Gabriel Villanueva", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Josef Marcelus Villanueva", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Engr. Lauren EJ Bautista", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Dr. Calvin EJ Bautista", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Dr. Michael Charles Tabora", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Dr. Maru Claridad", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Dr. Kevin Braynel Pural", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Dr. Richard Aaron Gacutan", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Mark Villamin", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Fitzgerald Gonzaga", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Jericho Bryan Pampliega", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Richard Macasaet", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Gerardo Igle", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Brian Igarta", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Dr. Nestor Liwanag", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Dr. Juan Vicente Goncero", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Dr. Alvin Harren Magtoto", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Dr. Terrence Jay Regala", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Dr. Janine Bianca Acoba", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Dr. Cherie Ann Calisin", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Dr. Miguel Enrico Dial", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Geralline Conrad Ebreo", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Dr. Grachella Jana Beatriz Erlano", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Karen Armada Igarta", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Dr. Iris Zara Uy", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Dr. Patricia Abigail Tanjutco", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Dr. Alyana Francesca Marquiño", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Patricia Angele Bautista", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Camille Solis", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Dr. Pamela Sogono", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Dr. Sheela Mae Tan", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Audrey Mara Villanueva", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Diane Erika Villanueva", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Dr. Niña Janelle Young", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Lian EJ Bautista", nickname: "", role: "Ring Bearer", status: "approved" },
    { name: "Olivia Mari Arsenal", nickname: "", role: "Flower Girl", status: "approved" },
    { name: "Elena Villanueva", nickname: "", role: "Flower Girl", status: "approved" },
    { name: "Elora Villanueva", nickname: "", role: "Flower Girl", status: "approved" },
    { name: "Santino Alexander Austria", nickname: "", role: "Flower Boy", status: "approved" },
    { name: "Rafael Angelo Palamos", nickname: "", role: "Flower Boy", status: "approved" },
    { name: "Conrad Ebreo", nickname: "", role: "Flower Boy", status: "approved" },
    { name: "Advent Johan Indino", nickname: "", role: "Flower Boy", status: "approved" },
  ] as Invite[],
  // Shown under the Entourage, each person with their part (not personal invites: some also have a role above).
  crew: [] as CrewGroup[],

  invitation:
    "We invite you to join us as we receive the blessing of God on our marriage and share the joy of this beautiful beginning of our life together.",

  rsvp: {
    deadline: "January 3, 2027",
    // "A note on guests"
    message:
      "Our wedding is strictly by invitation only, and our venue has limited capacity. Please refer to your invitation for the number of seats reserved for you — bringing a plus one is highly discouraged, and unregistered guests will not have a seat allocation. Kindly confirm your attendance through this website on or before January 3, 2027 (Sunday).",
    maxGuests: 1,
    // "input": guests type their own name. "search": guests find their name in the guest list
    // (lib/guests.ts, or the list saved in the dashboard) and confirm pax, phone number and message. The list never reaches the browser.
    mode: "search" as RsvpMode,
    guestList: [] as GuestEntry[], // empty here on purpose: lib/content.ts fills it in on the server from lib/guests.ts
    // false: Entourage members also find themselves in the RSVP search (they are on the guest list with their seats)
    entourageReplyByLink: false,
    // wishes wall below the RSVP: guests' messages, newest first
    showWishes: true,
    hiddenWishes: [] as string[], // submittedAt of messages hidden from the dashboard
  },

  // Reception seating, set in the dashboard (RSVP Responses). Guests look themselves up at /table
  // (the QR code at the venue door). Keyed by the guest's name, slugified, so a re-sent RSVP keeps its table.
  seating: {
    tables: {} as Record<string, string>,
    note: "Our ushers will be happy to help you find your seat.",
  },

  // "FAQs" (the reminders section): a row of small photos, then the questions as cards. Edit them in the dashboard (Reminders).
  reminders: {
    title: "Everything You Need to Know",
    intro: "A few answers and gentle reminders, so that all of us may simply be present and enjoy the day together.",
    photos: [
      "/images/portrait/couples%20(5).webp", "/images/portrait/couples%20(10).webp", "/images/portrait/couples%20(7).webp",
    ] as string[],
    items: [
      { title: "When is the wedding?", text: "Our wedding will be held on February 21, 2027 (Sunday)." },
      { title: "What time should I arrive for the ceremony?", text: "Our ceremony will begin promptly at 3:30 PM. We kindly ask guests to arrive on time, to allow our coordinators to organize and brief the entourage and guests. Please consider traffic and travel time, as roads around the area are busy." },
      { title: "Where will the ceremony and reception take place?", text: "Sefriya Farm and Orchard (Grand Pavilion and Garden), Alitagtag, Batangas." },
      { title: "How do I RSVP?", text: "Please RSVP using the guest list on this invitation: search for your name and confirm your attendance. Please respond by January 3, 2027 (Sunday). If you have questions, please contact our coordinator, Chalebrations Events, at 0917 524 3259." },
      { title: "Do we really need to RSVP? We already said “Yes” to the couple.", text: "Yes, please. We will be needing your formal RSVP to consolidate guest details and finalize the headcount for catering and seating purposes." },
      { title: "Can I sit anywhere at the reception?", text: "Please don’t. It took us a lot of effort and discussion to finish the seating arrangement, which is planned for everyone’s convenience and preference." },
      { title: "Can I bring a “Plus One” to the event?", text: "As much as we would love to accommodate all our friends and family, we have a limited number of guests. Please understand that this event is strictly by invitation only." },
      { title: "Can I bring my child to the event?", text: "We love children, but we kindly request an adult-only celebration, with the exception of children in our wedding entourage. To allow all guests an evening of fun and relaxation, we chose our wedding to be an adult-only affair." },
      { title: "I said “No” to the RSVP but I had a change of plans — I can attend now! What should I do?", text: "Please check with us first, as we have a strict guest list. If seats become available, we will let you know as soon as possible. Please do not attend unannounced, as we may not have any available seats for you." },
      { title: "What if I RSVP’d but cannot attend?", text: "We would love to have you at our wedding, but we understand that there are circumstances beyond our control. However, please let us know as soon as possible so we can reallocate your seat/s." },
      { title: "Is there parking available?", text: "Yes, parking is available at the venue on a first-come, first-served basis, and parking attendants, along with our coordinators, will assist you on the day." },
      { title: "What is the dress code?", text: "STRICTLY FORMAL. We kindly request our guests to dress in attire following our wedding palette. You can find outfit inspiration and palette details in the Dress Code section above." },
      { title: "Unplugged Ceremony", text: "PHONES AWAY. HEARTS PRESENT. For this moment, we ask that you set aside your phones and cameras and simply be here with us. Let our professional photographers capture the memories during the ceremony while you enjoy every moment, uninterrupted. The photos and videos will be shared with you after the celebration." },
      { title: "Can I take photos or videos during the reception?", text: "Yes! While our I DO’s will be unplugged, our reception will not be. As a couple who loves photos and memories, we would love for you to capture the fun moments throughout the evening — and share them with #PipoFinallyFendiOne." },
      { title: "When is the appropriate time to leave?", text: "We’ve put so much love into planning this special day, and we hope you enjoy every moment of it. We kindly invite you to stay until the program ends and celebrate with us to the fullest. Let’s laugh, take pictures, sing, dance, and make beautiful memories together!" },
      { title: "How can I help the couple have a great time during their wedding?", text: "Pray with us for favorable weather and the continuous blessings of our Lord as we enter this new chapter of our lives as husband and wife.\nRSVP as soon as your schedule is cleared.\nDress appropriately and follow our STRICTLY FORMAL dress code.\nBe on time.\nFollow the seating arrangement in the reception.\nStay until the end of the program.\nJoin the activities and enjoy!" },
      { title: "Gift Guide", text: "With all that we have, we’ve been truly blessed. Your presence and prayers are all that we request. If you desire to give nonetheless, a monetary gift is the one we suggest." },
    ] as { title: string; text: string }[],
  },

  thanks: {
    title: ["Thank You,", "from the bottom of our hearts."],
    body:
      "Thank you for being part of our special day and for celebrating this beautiful milestone with us. Your presence and love mean so much to us and are truly the greatest gifts we could ask for.",
  },

  gifts: {
    intro:
      "With all that we have, we’ve been truly blessed. Your presence and prayers are all that we request. If you desire to give nonetheless, a monetary gift is the one we suggest.",
    // accountNumber may be masked ("****7060"): it is then shown as is, without a "Copy number" button
    accounts: [] as { bank: string; accountName: string; accountNumber: string; qr: string }[], // account cards appear once one is added
  },

  // Wedding playlist: a few favourite songs (YouTube links). Playing one pauses the background song; pausing or
  // stopping the playlist lets the background song carry on. The section hides itself until a valid link is added.
  playlist: {
    intro: "A few of the love songs that carried us here. Press play — the background music will wait for you.",
    songs: [
      { title: "Perfect", artist: "Ed Sheeran", url: "https://www.youtube.com/watch?v=2Vv-BfVoq4g" },
      { title: "All of Me", artist: "John Legend", url: "https://www.youtube.com/watch?v=450p7goxZqg" },
      { title: "A Thousand Years", artist: "Christina Perri", url: "https://www.youtube.com/watch?v=rtOvBOTyX00" },
      { title: "Thinking Out Loud", artist: "Ed Sheeran", url: "https://www.youtube.com/watch?v=lp-EO5I60KA" },
      { title: "You Are the Reason", artist: "Calum Scott", url: "https://www.youtube.com/watch?v=ShZ978fBl6Y" },
      { title: "Can’t Help Falling in Love", artist: "Elvis Presley", url: "https://www.youtube.com/watch?v=vGJTaP6anOU" },
      { title: "Lucky", artist: "Jason Mraz & Colbie Caillat", url: "https://www.youtube.com/watch?v=acvIVA9-FMQ" },
      { title: "Marry You", artist: "Bruno Mars", url: "https://www.youtube.com/watch?v=dElRVQFqj-k" },
      { title: "Love Story", artist: "Taylor Swift", url: "https://www.youtube.com/watch?v=8xg3vE8Ie_E" },
    ] as { title: string; artist: string; url: string }[],
  },

  // Snap & Share: page QR, share buttons and guest photo uploads (saved privately to a "Guest Photos" Drive folder).
  // albumUrl (optional): a shared album link (Google Photos / Drive) shown as "Open the shared album".
  // Snap & Share section. Each part can be switched off in the dashboard (Photos & Video → Snap & Share).
  snap: {
    eyebrow: "Snap & Share",
    title: "Capture the Moments",
    intro: "Scan to open our invitation, share it with family and friends, and send us the photos you take on our day.",
    albumUrl: "",
    scan: true, // QR code + "Save QR"
    share: true, // share buttons, copy link, hashtag
    uploads: true, // guests send their photos
  },

  // "Shared Moments": photos guests sent from Snap & Share, shown on the site (dashboard → Snap & Share).
  // The section appears on its own as soon as there is a guest photo to show (and stays away while there is none).
  moments: {
    enabled: true, // false = never on the site
    approval: false, // true = only photos marked "Show" appear; false = every upload appears unless marked "Hide"
    eyebrow: "From our guests",
    title: "Shared Moments",
    intro: "Our day through your eyes — thank you for every photo you sent us.",
    count: "{n} photos shared", // the little badge under the intro ({n} = number of photos; empty = hidden)
    byLabel: "Shared by", // above the guest's name on each print (empty = just the name)
    cta: "Share your photos", // button under the wall, to Snap & Share's upload (empty = no button)
  },

  // Page layout: order of the sections between the hero and the footer, and which are switched off.
  layout: {
    order: [...DEFAULT_ORDER] as string[],
    hidden: ["explore"] as string[], // Explore: no places listed for this wedding
    // sections left out on personal invite links (?to=…). RSVP by default: their Yes/No on the letter is their reply.
    inviteHidden: ["rsvp"] as string[],
  },

  // Fonts & colours (dashboard → Fonts & Colors). Empty = the original design. See lib/theme.ts.
  theme: {
    fonts: { display: "", body: "", script: "" } as Partial<Record<FontRole, string>>,
    customFonts: [] as CustomFont[],
    colors: {} as Record<string, string>,
    sizes: {} as Sizes, // text sizes per part of the site, in % (Fonts & Colors → Text sizes)
  },

  // Opening screen (the envelope). Dashboard → Opening. Names, date, time and venue come from the other tabs.
  opening: {
    eyebrow: "Together with their families",
    hint: "Tap the seal to open your invitation",
    invited: "You are invited",
    to: "to the wedding of",
    showTime: true,
    showVenue: true,
    // lower part of the card (seen while it is drawn out, and when it pops up on "View Invitation")
    cardNote: "Ceremony & reception to follow", // same venue for both: the venue is named above it on the card
    showReception: false,
    cardClosing: "We can't wait to celebrate with you",
    showHashtag: true,
    button: "View Invitation",
    countdown: true,
    countText: "to go", // "48 days to go"
    todayText: "Today is the day",
    // handwritten captions on the 12 collage prints (only the polaroids — 1, 3, 5, 7, 8, 10, 12 — show one)
    captions: ["first chapter", "", "you & me", "", "forever", "", "us, always", "", "", "♡", "", "02 · 21 · 27"] as string[],
    bouquet: "/decoration/envelope-flower.webp", // transparent image over an envelope corner; "" = none (see BOUQUETS in lib/opening.ts)
    bouquetSide: "left" as "left" | "right",
    seal: "/monogram/seal.webp", // burgundy & gold FP wax seal (cracks in two on opening); "" = the drawn seal stamped with monogram-web.png
    dust: true, // floating golden specks
    colors: {} as Record<string, string>, // envelope / liner / seal colours, see lib/opening.ts ({} = original)
  },

  // Every photo on the site. Local defaults live in /public/images; dashboard uploads become /api/photo/<driveId>.
  // m = portrait crop for phones, d = landscape crop for desktop (either may be missing).
  photos: {
    slots: {
      hero: { m: "/images/hero-m.webp", d: "/images/hero-d.webp" },
      savedate: { m: "/images/savedate-m.webp", d: "/images/savedate-d.webp" },
      ceremony: { d: "/images/ceremony-d.webp" },
      reception: { d: "/images/reception-d.webp" },
      stay: { m: "/images/portrait/couples%20(6).webp", d: "/images/landscape/couples%20(3).webp" },
      dresscode: { m: "/images/dresscode-m.webp", d: "/images/dresscode-d.webp" },
      entourage: { m: "/images/entourage-m.webp", d: "/images/entourage-d.webp" },
      rsvp: { m: "/images/rsvp-m.webp", d: "/images/rsvp-d.webp" },
      thanks: { m: "/images/thanks-m.webp", d: "/images/thanks-d.webp" },
      card: { d: "/images/card-d.webp" },
      // photos fanned out of the envelope, either side of the card (opening screen)
      envLeft: { m: "/images/portrait/couples%20(6).webp" },
      envRight: { m: "/images/portrait/couples%20(9).webp" },
      envCenter: { m: "/images/portrait/couples%20(1).webp" },
    } as Record<PhotoSlotKey, PhotoSlot>,
    // Save the Date top photo on phones: crossfades through these portrait photos (empty = use the slot above)
    savedateSlides: [
      "/images/portrait/couples%20(3).webp",
      "/images/portrait/couples%20(9).webp",
      "/images/portrait/couples%20(1).webp",
    ] as string[],
    gallery: [
      "/images/g1-m.webp", "/images/g2-d.webp", "/images/g3-m.webp", "/images/g4-d.webp",
      "/images/g5-m.webp", "/images/g6-d.webp", "/images/g7-m.webp", "/images/g8-d.webp",
      "/images/g9-m.webp", "/images/g10-d.webp", "/images/g11-m.webp", "/images/g12-d.webp",
    ] as string[],
    // hero background slideshow (crossfades in a loop); phone = portrait, computer = landscape.
    // Photos used in Save the Date are skipped automatically (components/Hero.tsx).
    heroSlides: [
      { m: "/images/hero-m.webp", d: "/images/hero-d.webp" },
      { m: "/images/portrait/couples%20(8).webp", d: "/images/landscape/couples%20(8).webp" },
      { m: "/images/portrait/couples%20(2).webp", d: "/images/landscape/couples%20(1).webp" },
    ] as { m?: string; d?: string }[],
    // opening-screen collage: exactly 12 prints (positions are fixed in CSS .c1 … .c12)
    collage: Array.from({ length: 12 }, (_, i) => `/images/c${i + 1}.webp`) as string[],
  },
};

export type PhotoSlot = { m?: string; d?: string };
/** A recommended place to stay (Where to Stay section). credit/creditUrl: photo attribution, shown on the card. */
export type Hotel = { name: string; address: string; mapUrl: string; note?: string; images: string[]; credit?: string; creditUrl?: string; hidden?: boolean };
/** A place worth visiting near the venues (Explore section). credit/creditUrl: photo attribution, shown on the card. */
export type Spot = { name: string; kind?: string; distance?: string; address?: string; note?: string; images: string[]; mapUrl?: string; credit?: string; creditUrl?: string; hidden?: boolean };
/** One dropdown in the Dress Code section (Principal Sponsors, Guests, …). */
export type DressGroup = { title: string; gentlemen: string; ladies: string; colors: string[]; note?: string; image?: string; hidden?: boolean };
export type StoryChapter = { when: string; title: string; text: string; image: string; side?: "auto" | "left" | "right" };
/** Which side a chapter's photo sits on: alternating, unless the chapter sets it. */
export const photoSide = (c: StoryChapter, i: number): "left" | "right" =>
  c.side === "left" || c.side === "right" ? c.side : i % 2 ? "right" : "left";
export type RsvpMode = "input" | "search";
/** A name the couple encoded for the RSVP search, with the number of seats reserved for them. */
export type GuestEntry = { name: string; pax: number };
export type InviteStatus = "pending" | "approved" | "declined";
export type CustomRole = { label: string; ask: string };
/** People listed under the Entourage with their part (singers, musicians, coordinators). */
export type CrewGroup = { title: string; people: { name: string; part?: string }[] };
export type Invite = { name: string; nickname: string; role: string; status?: InviteStatus; respondedAt?: string };
export const photoSlotInfo = {
  hero: "Hero (top of the page)",
  savedate: "Save the Date background",
  ceremony: "Ceremony venue",
  reception: "Reception venue",
  stay: "Where to Stay banner",
  dresscode: "Dress Code banner",
  entourage: "Entourage banner",
  rsvp: "RSVP background",
  thanks: "Thank You background",
  card: "Invitation card (inside the envelope)",
  envLeft: "Envelope photo — left of the card",
  envRight: "Envelope photo — right of the card",
  envCenter: "Envelope photo — center, in front",
} as const;
export type PhotoSlotKey = keyof typeof photoSlotInfo;

export type Wedding = typeof defaultWedding;

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function findInvite(w: Wedding, slug: string | null) {
  if (!slug) return undefined;
  return w.invites.find((i) => slugify(i.name) === slugify(slug));
}

/** Content for the browser: the RSVP guest list stays on the server (guests search it through /api/rsvp). */
export const forClient = <T extends Wedding>(w: T): T => ({ ...w, rsvp: { ...w.rsvp, guestList: [] } });

// Saved content wins; objects merge key by key so fields added later still get their defaults.
export function mergeContent<T>(base: T, saved: unknown): T {
  if (Array.isArray(base)) return (Array.isArray(saved) ? saved : base) as T;
  if (base && typeof base === "object") {
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return base;
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const [k, v] of Object.entries(saved as Record<string, unknown>)) {
      out[k] = k in out ? mergeContent(out[k], v) : v;
    }
    return out as T;
  }
  return (saved === undefined || saved === null ? base : saved) as T;
}
