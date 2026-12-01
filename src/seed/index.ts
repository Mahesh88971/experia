/**
 * Seeds JIGNASA EXPERIA with launch content.
 *
 *   npm run seed            → seeds an empty database
 *   SEED_FORCE=1 npm run seed → wipes content collections first (keeps users)
 *
 * Content rules followed here:
 *  - Only facts supplied in the project brief are entered as published content.
 *  - Booking URLs are left empty (none were supplied) — Book buttons stay disabled.
 *  - No guests, partners, press or practitioners are invented; those sections stay hidden until added.
 *  - All images are generated, clearly-labelled placeholders flagged `isPlaceholder`.
 */
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'
import config from '../payload.config'
import { placeholderImage } from './placeholders'

const ctx = { disableRevalidate: true }

async function run() {
  const payload = await getPayload({ config })
  const log = (m: string) => payload.logger.info(`[seed] ${m}`)

  // ── Admin user ───────────────────────────────────────────
  const users = await payload.count({ collection: 'users' })
  if (users.totalDocs === 0) {
    const email = process.env.SEED_ADMIN_EMAIL || 'admin@experia.local'
    const password = process.env.SEED_ADMIN_PASSWORD || crypto.randomBytes(12).toString('base64url')
    await payload.create({ collection: 'users', data: { email, password, name: 'Experia Admin', role: 'admin' }, context: ctx })
    if (!process.env.SEED_ADMIN_PASSWORD) {
      const file = path.resolve(process.cwd(), '.seed-credentials.local')
      fs.writeFileSync(file, `Experia Content Studio — first administrator\nURL: /admin\nEmail: ${email}\nPassword: ${password}\n\nChange this password after signing in, then delete this file.\n`)
      log(`Created admin ${email}. Generated password saved to .seed-credentials.local`)
    } else log(`Created admin ${email}`)
  }

  const existing = await payload.count({ collection: 'destinations', overrideAccess: true })
  if (existing.totalDocs > 0 && !process.env.SEED_FORCE) {
    log('Content already present — skipping. Run with SEED_FORCE=1 to reseed.')
    process.exit(0)
  }
  if (process.env.SEED_FORCE) {
    for (const c of ['experiences', 'destinations', 'faqs', 'faq-categories', 'moods', 'categories', 'media'] as const) {
      await payload.delete({ collection: c, where: { id: { exists: true } }, overrideAccess: true, context: ctx, trash: true } as never)
    }
    log('Cleared content collections')
  }

  // ── Placeholder media ────────────────────────────────────
  let n = 0
  const img = async (label: string, alt: string, motif: Parameters<typeof placeholderImage>[2] = 'orbits', w?: number, h?: number) => {
    const data = await placeholderImage(label, n++, motif, w, h)
    const doc = await payload.create({
      collection: 'media',
      data: { alt, isPlaceholder: true, caption: 'Placeholder — replace with an Experia photograph' },
      file: { data, mimetype: 'image/jpeg', name: `placeholder-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jpg`, size: data.length },
      context: ctx,
    })
    return doc.id
  }
  log('Generating placeholder artwork…')
  const M = {
    hero: await img('Performer mid-movement', 'A cultural performer in motion during a live performance', 'waves', 1600, 2000),
    helloA: await img('Artisan hands at work', 'Close-up of an artisan’s hands shaping a craft object', 'weave', 1400, 1700),
    helloB: await img('Visitor tries the craft', 'A visitor trying a traditional craft alongside an artisan', 'dots', 1200, 1200),
    moodRhythm: await img('Feel the rhythm', 'Dancers mid-step in a cultural performance', 'waves'),
    moodMake: await img('Make something', 'Hands painting a small wooden figure', 'dots'),
    moodStories: await img('Uncover stories', 'Ancient carved stone at a heritage site', 'arches'),
    moodTaste: await img('Taste the culture', 'A spread of regional vegetarian dishes', 'orbits'),
    moodMakers: await img('Meet the makers', 'An artisan explaining their work to visitors', 'weave'),
    moodExplore: await img('Explore somewhere new', 'A river landscape at golden hour', 'waves'),
    destAV: await img('Amaravati–Vijayawada', 'The Krishna River at Vijayawada', 'waves', 1800, 1200),
    destAVCard: await img('Amaravati–Vijayawada', 'Krishna riverfront with hills', 'arches', 1200, 1500),
    destTP: await img('Tirupati', 'Temple architecture in Tirupati', 'arches', 1800, 1200),
    destTPCard: await img('Tirupati', 'Carved temple gateway', 'arches', 1200, 1500),
    destVZ: await img('Visakhapatnam', 'The Visakhapatnam coastline', 'waves', 1800, 1200),
    destVZCard: await img('Visakhapatnam', 'Fishing boats on the Visakhapatnam shore', 'orbits', 1200, 1500),
    kHero: await img('Kondapalli toy makers', 'Brightly painted Kondapalli wooden toys on a workbench', 'dots', 2000, 1300),
    kCard: await img('Kondapalli toys', 'A row of hand-painted Kondapalli toy figures', 'dots', 1200, 1500),
    kA1: await img('Get to know the toys', 'A display of traditional Kondapalli toy characters', 'dots'),
    kA2: await img('A toy comes to life', 'An artisan carving and assembling a wooden toy', 'weave'),
    kA3: await img('The hands behind the craft', 'An artisan talking with visitors in a workshop', 'orbits'),
    kA4: await img('Your turn to paint', 'A participant painting a wooden toy with guidance', 'dots'),
    kG1: await img('Workshop corner', 'Tools and wood pieces in a Kondapalli workshop', 'weave'),
    kG2: await img('Painted details', 'Close-up of painted detail on a wooden toy', 'orbits'),
    kG3: await img('Finished pieces', 'Finished toys drying in the sun', 'dots'),
    pHero: await img('Pedana Kalamkari', 'Kalamkari block-printed fabric with carved wooden blocks', 'weave', 2000, 1300),
    pA1: await img('Carved blocks', 'Hand-carved wooden printing blocks', 'weave'),
    pA2: await img('Printing in progress', 'An artisan pressing a block onto fabric', 'dots'),
    vHero: await img('Vijayawada city trail', 'Rock-cut caves near Vijayawada', 'arches', 2000, 1300),
    vA1: await img('Rock-cut caves', 'Rock-cut cave architecture', 'arches'),
    vA2: await img('Island and river', 'Boat on the Krishna river near Bhavani Island', 'waves'),
    private: await img('Private group experience', 'A group of visitors gathered around an artisan', 'orbits', 1600, 1300),
    storyHero: await img('People and place', 'A local storyteller with visitors at a heritage site', 'arches', 1400, 1750),
    believe1: await img('Artisans', 'An artisan teaching a visitor', 'weave', 1200, 1500),
    believe2: await img('Performers', 'A performer inviting the audience to join', 'waves', 1200, 1500),
    believe3: await img('Heritage', 'Visitors exploring an ancient site', 'arches', 1200, 1500),
    roots: await img('JIGNASA Artverse', 'A JIGNASA cultural programme', 'dots', 1600, 1300),
  }

  // ── Taxonomy ─────────────────────────────────────────────
  const cat = async (name: string, order: number) => (await payload.create({ collection: 'categories', data: { name, slug: '', order } as never, context: ctx })).id
  const C = { crafts: await cat('Arts & Crafts', 1), heritage: await cat('Heritage & History', 2), city: await cat('City Discovery', 3) }

  const mood = async (tileTitle: string, prompt: string, blurb: string, image: number, accent: string, order: number) =>
    (await payload.create({ collection: 'moods', data: { tileTitle, prompt, blurb, image, accent, order, showOnHome: true, slug: '' } as never, context: ctx })).id
  const Mo = {
    rhythm: await mood('Feel the Rhythm', 'I want to feel the rhythm.', 'Music, movement and performance.', M.moodRhythm, 'coral', 1),
    make: await mood('Make Something', 'I want to create something.', 'Get your hands busy with a living craft.', M.moodMake, 'marigold', 2),
    stories: await mood('Uncover Stories', 'I want to hear a story.', 'Heritage, myths and the people who keep them.', M.moodStories, 'turquoise', 3),
    taste: await mood('Taste the Culture', 'I want to taste something local.', 'Regional food and the traditions around it.', M.moodTaste, 'coral', 4),
    makers: await mood('Meet the Makers', 'I want to meet the makers.', 'Time with artisans in their own workshops.', M.moodMakers, 'maroon', 5),
    explore: await mood('Explore Somewhere New', 'I want to discover a place.', 'Trails through cities, rivers and old stones.', M.moodExplore, 'turquoise', 6),
  }

  // ── Destinations ─────────────────────────────────────────
  const dest = async (data: Record<string, unknown>) =>
    (await payload.create({ collection: 'destinations', data: { ...data, _status: 'published' } as never, context: ctx })).id
  const D = {
    av: await dest({
      name: 'Amaravati–Vijayawada',
      shortName: 'Vijayawada',
      slug: 'amaravati-vijayawada',
      subtitle: 'The Cultural Heart of Andhra.',
      intro:
        'Explore ancient heritage, the Krishna River, living craft traditions, performing arts, and the people shaping the region’s cultural identity.',
      heroImage: M.destAV,
      cardImage: M.destAVCard,
      highlights: [
        { title: 'Living crafts', text: 'Workshops in Kondapalli and Pedana where traditional crafts are still made by hand.' },
        { title: 'The Krishna River', text: 'A river that has shaped the region’s life, trade and stories.' },
        { title: 'Rock-cut heritage', text: 'Cave temples and ancient sites within easy reach of the city.' },
      ],
      gettingHere: { airport: 'Vijayawada International Airport (Gannavaram)', railway: 'Vijayawada Junction' },
      order: 1,
    }),
    tp: await dest({
      name: 'Tirupati',
      slug: 'tirupati',
      subtitle: 'Where Spiritual Heritage Meets Living Tradition.',
      intro:
        'Explore temple architecture, sacred traditions, craftsmanship, and the cultural life of the region beyond conventional pilgrimage.',
      heroImage: M.destTP,
      cardImage: M.destTPCard,
      gettingHere: { airport: 'Tirupati International Airport (Renigunta)', railway: 'Tirupati Railway Station' },
      order: 2,
    }),
    vz: await dest({
      name: 'Visakhapatnam',
      shortName: 'Vizag',
      slug: 'visakhapatnam',
      subtitle: 'Where Coastlines Meet Culture.',
      intro: 'Discover coastal heritage, creative traditions, regional communities, landscapes, and cultural encounters.',
      heroImage: M.destVZ,
      cardImage: M.destVZCard,
      gettingHere: { airport: 'Visakhapatnam International Airport', railway: 'Visakhapatnam Junction' },
      order: 3,
    }),
  }

  // ── Experiences ──────────────────────────────────────────
  const items = (...xs: string[]) => xs.map((item) => ({ item }))
  const exp = async (data: Record<string, unknown>) =>
    (await payload.create({ collection: 'experiences', data: { ...data, _status: 'published' } as never, context: ctx })).id

  const kondapalli = await exp({
    title: 'Little Toys. Big Stories.',
    subtitle: 'Meet the makers. Discover the magic. Try your hand.',
    internalTitle: 'Kondapalli Toy Craft Experience',
    slug: 'kondapalli-toy-craft',
    destination: D.av,
    locationLabel: 'Kondapalli, NTR District, Andhra Pradesh',
    categories: [C.crafts],
    moods: [Mo.make, Mo.makers, Mo.stories],
    format: ['demonstration', 'hands-on'],
    featured: true,
    order: 1,
    teaser: 'Step into the workshops where simple pieces of wood become colourful characters — and, in the premium format, paint one yourself.',
    overview:
      'A guided visit to Kondapalli’s toy-making workshops: meet the artisans, see how the toys are shaped, assembled and painted, and hear the stories behind the characters.',
    heroIntro:
      'Ever wondered how a simple piece of wood becomes a colourful character with a story of its own? Come find out in Kondapalli, where generations of artisans have kept this delightful craft alive.',
    story:
      'Kondapalli’s wooden toys are small, bright and full of character — and every one of them starts as a plain piece of wood in an artisan’s hands.\n\nOn this experience you’ll meet the people who make them, see the shaping and painting techniques up close, and discover the cultural characters and stories the toys bring to life.\n\nIn the introductory format you observe and talk with the artisans. In the extended format you also get hands-on: with guidance, you try toy painting or a suitable carving activity yourself.',
    highlights: items('Visit traditional toy workshops', 'Watch artisans shape, assemble and paint', 'Talk to the makers about their craft', 'Try guided painting or carving (Create format)'),
    activities: [
      { title: 'Get to Know the Toys', description: 'Discover the characters, materials and stories behind Kondapalli toys.', image: M.kA1 },
      { title: 'See How a Toy Comes to Life', description: 'Watch artisans shape, assemble and paint their creations.', image: M.kA2 },
      { title: 'Meet the Hands Behind the Craft', description: 'Interact with artisans and learn about their skills and traditions.', image: M.kA3 },
      {
        title: 'Now, It’s Your Turn',
        description: 'Try a guided toy-painting or suitable carving activity. The exact activity depends on workshop arrangements and supervision on the day.',
        image: M.kA4,
        packageNote: 'Create with the Toy Makers only',
      },
    ],
    journeyIntro:
      'You’ll start with a guided introduction to the craft before heading into a traditional workshop. Artisans demonstrate how a toy takes shape, and there’s time to ask questions and talk with them. If you’ve chosen the Create format, the visit goes deeper with a masterclass and a guided hands-on session. Both formats end with recommendations for buying directly from the makers.',
    heroImage: M.kHero,
    cardImage: M.kCard,
    gallery: [
      { image: M.kG1, caption: 'Inside a Kondapalli workshop' },
      { image: M.kG2, caption: 'Painted details' },
      { image: M.kG3, caption: 'Finished pieces' },
      { image: M.kA2 },
      { image: M.kA4 },
    ],
    packages: [
      {
        name: 'Discover the Toy Makers',
        formatLabel: 'Micro Experience',
        description: 'An introductory visit: see the craft up close and meet the artisans. This format does not include hands-on toy making.',
        duration: '2 hours',
        price: 600,
        currency: 'INR',
        groupMin: 10,
        groupMax: 25,
        ageRequirement: '6+',
        inclusions: items('Guided introduction', 'Traditional workshop visit', 'Artisan demonstrations', 'Craft interpretation', 'Artisan interaction', 'Shopping recommendations'),
        exclusions: items('Hands-on toy making', 'Transportation'),
        status: 'available',
      },
      {
        name: 'Create with the Toy Makers',
        formatLabel: 'Premium Experience',
        description: 'A longer, smaller-group experience with a masterclass and a guided hands-on session.',
        duration: '3–3.5 hours',
        price: 2000,
        currency: 'INR',
        groupMin: 3,
        groupMax: 10,
        ageRequirement: '6+',
        inclusions: items(
          'Curated welcome',
          'Masterclass on Indian toy traditions and Kondapalli craft',
          'Extended artisan interaction',
          'Demonstrations',
          'Guided toy painting or suitable carving',
          'Workshop materials where applicable',
          'One curated souvenir',
          'Guided shopping',
        ),
        exclusions: items('Transportation'),
        notes: 'The exact hands-on activity depends on workshop arrangements and supervision.',
        status: 'available',
      },
    ],
    logistics: {
      operatingDays: 'Saturday and Sunday',
      sessionTimes: '9:00 AM and 2:00 PM',
      duration: '2 hours (Discover) · 3–3.5 hours (Create)',
      languages: 'Telugu, English, Hindi',
      minimumAge: '6+',
      meetingPoint: 'Kondapalli — exact meeting point on the map link',
      mapUrl: 'https://maps.app.goo.gl/pAdyGuBQ1BDB7kar7',
      transport: 'Transportation is not included. Transport can be arranged on request at extra cost.',
      customBookingNotes: 'Other days are available by customised booking.',
    },
    cancellationPolicy: items(
      'More than 48 hours before: full refund.',
      'Between 24 and 48 hours before: 50% refund.',
      'Within 24 hours, or no-show: non-refundable.',
      'Rescheduling requests made more than 24 hours before are subject to availability.',
      'If Experia cancels: full refund or a mutually agreed new date.',
      'Refunds are processed within 7–10 days, subject to the booking channel’s terms.',
    ),
    faqs: [
      { question: 'Will I make a toy in the Discover format?', answer: 'No — Discover the Toy Makers is an introductory visit with demonstrations and artisan interaction. Hands-on painting or carving is part of Create with the Toy Makers.' },
      { question: 'Is it suitable for children?', answer: 'Yes, for ages 6 and up.' },
      { question: 'Which languages are available?', answer: 'Telugu, English and Hindi.' },
      { question: 'Is transport included?', answer: 'No. Transport can be arranged on request at extra cost.' },
      { question: 'Can we come on a weekday?', answer: 'Regular sessions run on Saturdays and Sundays at 9:00 AM and 2:00 PM. Other days are possible by customised booking — contact us.' },
    ],
    seo: {
      title: 'Kondapalli Toy Craft Experience — Little Toys. Big Stories.',
      description: 'Meet Kondapalli’s toy makers near Vijayawada, watch the craft come alive and try your hand at painting. From ₹600 per person.',
    },
  })

  await exp({
    title: 'Pedana Kalamkari',
    subtitle: 'Block by block, colour by colour.',
    internalTitle: 'Pedana Kalamkari Experience',
    slug: 'pedana-kalamkari',
    destination: D.av,
    locationLabel: 'Pedana, Andhra Pradesh',
    categories: [C.crafts],
    moods: [Mo.make, Mo.makers],
    format: ['demonstration', 'hands-on'],
    featured: true,
    order: 2,
    teaser: 'Meet the artisans of Pedana and discover traditional Kalamkari block printing — with hands-on printing in the premium format.',
    heroIntro: 'Discover traditional Kalamkari block printing with the artisans who practise it, and — in the premium format — try printing yourself.',
    story:
      'Pedana is known for Kalamkari block printing, where hand-carved wooden blocks are used to print patterns onto fabric.\n\nThis experience introduces you to the craft and the artisans behind it. The premium format includes hands-on participation.',
    activities: [
      { title: 'Discover the blocks', description: 'See the carved wooden blocks used in traditional Kalamkari printing.', image: M.pA1 },
      { title: 'Meet the artisans', description: 'Interact with the artisans and learn about their craft.', image: M.pA2 },
      { title: 'Try block printing', description: 'Take part in a guided hands-on block-printing session.', packageNote: 'Premium format only' },
    ],
    heroImage: M.pHero,
    packages: [
      { name: 'Discover Kalamkari', formatLabel: 'Micro Experience', duration: '2–2.5 hours', price: 800, currency: 'INR', groupMin: 10, groupMax: 25, status: 'available' },
      { name: 'Print with the Artisans', formatLabel: 'Premium Experience', duration: '3.5–4 hours', price: 2500, currency: 'INR', groupMin: 3, groupMax: 10, inclusions: items('Hands-on participation'), status: 'available' },
    ],
    logistics: {
      operatingDays: 'Saturday and Sunday',
      sessionTimes: '10:00 AM and 2:00 PM',
      duration: '2–2.5 hours (Micro) · 3.5–4 hours (Premium)',
      meetingPoint: 'Pedana — exact meeting point on the map link',
      mapUrl: 'https://maps.app.goo.gl/ux5FH87BxkBT3u1s9',
    },
    seo: { description: 'Traditional Kalamkari block printing with the artisans of Pedana, Andhra Pradesh. From ₹800 per person.' },
  })

  await exp({
    title: 'Vijayawada City Trail',
    subtitle: 'Caves, river, island and city — in one day.',
    internalTitle: 'Vijayawada City Trail',
    slug: 'vijayawada-city-trail',
    destination: D.av,
    locationLabel: 'Vijayawada, Andhra Pradesh',
    categories: [C.heritage, C.city],
    moods: [Mo.explore, Mo.stories],
    format: ['trail', 'full-day'],
    featured: true,
    order: 3,
    teaser: 'A full-day guided journey through Vijayawada’s caves, museums, river and island — with transport, lunch and a boat ride included.',
    heroIntro: 'Spend a day discovering Vijayawada with a guide, a dedicated bus, a vegetarian lunch and a boat ride on the way.',
    story:
      'A full-day, guided heritage exploration of Vijayawada and its surroundings.\n\nPlanned stops include Undavalli Caves, Bapu Museum, Mogalrajpuram Caves, Bhavani Island, the AP COST Regional Science Centre, Prakasam Barrage and Gandhi Hill.',
    journeyIntro: 'The day begins at 9 AM and runs for about 8–9 hours. The itinerary below is indicative and subject to site access and operational conditions.',
    itinerary: [
      { title: 'Undavalli Caves' },
      { title: 'Bapu Museum' },
      { title: 'Mogalrajpuram Caves' },
      { title: 'Bhavani Island', description: 'Includes a boat ride.' },
      { title: 'AP COST Regional Science Centre' },
      { title: 'Prakasam Barrage' },
      { title: 'Gandhi Hill' },
    ],
    activities: [
      { title: 'Rock-cut heritage', description: 'Explore the cave sites of Undavalli and Mogalrajpuram with your guide.', image: M.vA1 },
      { title: 'River and island', description: 'Head out on the Krishna with a boat ride to Bhavani Island.', image: M.vA2 },
    ],
    heroImage: M.vHero,
    packages: [
      {
        name: 'City Trail — full day',
        duration: '8–9 hours (full day)',
        price: 1600,
        currency: 'INR',
        groupMin: 30,
        groupMax: 40,
        inclusions: items('Dedicated bus transport', 'Guided heritage exploration', 'Fixed vegetarian lunch', 'Boat ride'),
        notes: 'The itinerary is indicative and subject to site access and operational conditions.',
        status: 'available',
      },
    ],
    logistics: {
      operatingDays: 'Saturday and Sunday',
      sessionTimes: 'Departs 9:00 AM',
      duration: 'Approximately 8–9 hours',
      transport: 'Dedicated bus transport is included.',
      meals: 'A fixed vegetarian lunch is included.',
    },
    seo: { description: 'A full-day guided heritage trail through Vijayawada with transport, lunch and a boat ride. ₹1,600 per person.' },
  })
  log('Created 3 experiences')

  // ── FAQs ─────────────────────────────────────────────────
  const faqCat = async (name: string, order: number) => (await payload.create({ collection: 'faq-categories', data: { name, order, slug: '' } as never, context: ctx })).id
  const F = {
    start: await faqCat('Getting Started', 1),
    choose: await faqCat('Choosing an Experience', 2),
    book: await faqCat('Booking & Payments', 3),
    plan: await faqCat('Planning Your Visit', 4),
    private: await faqCat('Private & Group Experiences', 5),
    support: await faqCat('Changes, Cancellations & Support', 6),
  }
  const perExp = 'Details differ between experiences, so check the “Everything you need to know” section on the experience page.'
  const faqs: [number, string, string][] = [
    [F.start, 'What exactly is JIGNASA EXPERIA?', 'Experia is the experiential cultural tourism initiative of JIGNASA Artverse. We curate experiences that connect you with the artists, artisans, performers, storytellers, heritage and communities of Andhra Pradesh — so you take part in the culture rather than just look at it.'],
    [F.start, 'Where can I experience Experia?', 'We’re launching with three destinations: Amaravati–Vijayawada, Tirupati and Visakhapatnam. Browse the Destinations page to see what’s available in each.'],
    [F.start, 'Do I need special skills or knowledge?', 'Not at all. Everything is guided, and artisans and hosts explain as you go. Curiosity is the only requirement.'],
    [F.start, 'Are these guided tours or hands-on experiences?', 'Both, depending on the experience and format. Some are guided visits with demonstrations and conversation; premium formats often add hands-on participation. Each package lists exactly what’s included.'],
    [F.choose, 'How do I choose an experience?', 'Start with what you’re in the mood for — making something, hearing stories, exploring a place — or filter the Experiences page by destination, category, duration or price.'],
    [F.choose, 'What’s the difference between introductory and premium formats?', 'Introductory (micro) formats are shorter visits in larger groups, focused on seeing the craft and meeting the people. Premium formats are longer, in smaller groups, and usually include hands-on participation. Each package lists its inclusions.'],
    [F.choose, 'Are experiences suitable for children?', `Many are. Age suitability is listed on each experience — for example, the Kondapalli toy craft experience welcomes ages 6+. ${perExp}`],
    [F.choose, 'Can I join alone?', 'Yes — you can book an individual place, subject to the group size for that package.'],
    [F.choose, 'What languages are supported?', `This varies by experience. For example, the Kondapalli experience runs in Telugu, English and Hindi. ${perExp}`],
    [F.book, 'How do I book?', 'Open an experience, choose your package, and press “Book Experience”. You’ll continue to our secure booking partner’s page to choose your date and pay.'],
    [F.book, 'Do I need an account?', 'No account is needed on this website.'],
    [F.book, 'Can I book on the same day?', 'Availability depends on the experience and session. Please call us to check same-day options.'],
    [F.book, 'How will I know my booking is confirmed?', 'Your booking is confirmed only when you receive confirmation from the booking partner after payment. Clicking “Book Experience” on our site does not by itself confirm a booking.'],
    [F.book, 'Are prices per person?', 'Yes. Prices shown are per person unless stated otherwise.'],
    [F.book, 'Can I book multiple experiences?', 'Yes — book each experience separately, or contact us and we’ll help you plan a combination.'],
    [F.plan, 'Where should I arrive?', `Each experience lists its meeting point with a map link. ${perExp}`],
    [F.plan, 'Is transportation included?', 'It depends on the experience. The Vijayawada City Trail includes a dedicated bus; for the Kondapalli experience, transport isn’t included but can be arranged on request at extra cost.'],
    [F.plan, 'Are meals included?', `Only where stated. For example, the Vijayawada City Trail includes a fixed vegetarian lunch. ${perExp}`],
    [F.plan, 'What should I wear?', 'Comfortable clothes and footwear are a good idea, especially for hands-on sessions and heritage sites. Any specific requirements are listed on the experience page.'],
    [F.plan, 'Can I take photographs?', 'Usually, yes — but always ask the artisans and hosts before photographing people and their work, and follow any site rules.'],
    [F.plan, 'Are experiences accessible?', 'Accessibility varies by venue. Please contact us before booking so we can tell you what to expect and whether we can make arrangements.'],
    [F.plan, 'What happens if it rains?', 'If weather affects an experience, we’ll contact you about changes or rescheduling.'],
    [F.private, 'Can we arrange a private experience?', 'Yes. Use the “Make It Yours” enquiry form on the Experiences page or call us, and we’ll shape an experience around your group.'],
    [F.private, 'Can Experia curate a corporate or diplomatic cultural engagement?', 'Yes. We curate experiences for corporate teams, institutions and international delegations. Share your requirements through the enquiry form and our team will be in touch.'],
    [F.private, 'Are weekday bookings possible?', 'Many experiences run at weekends, with other days available by customised booking. Contact us with your preferred dates.'],
    [F.private, 'Can the programme be customised?', 'Yes — private experiences can be tailored to your group’s interests, timings and needs.'],
    [F.support, 'Can I cancel?', 'Cancellation terms are set for each experience and shown on its page. For example, the Kondapalli experience offers a full refund more than 48 hours before, 50% between 24 and 48 hours, and no refund within 24 hours or for no-shows.'],
    [F.support, 'Can I reschedule?', 'Rescheduling requests made more than 24 hours in advance are considered subject to availability, where the experience’s policy allows. Check the experience page for its terms.'],
    [F.support, 'What if Experia cancels?', 'If we cancel, you’ll receive a full refund or a mutually agreed new date.'],
    [F.support, 'How long do refunds take?', 'Refunds are typically processed within 7–10 days, subject to the booking channel’s terms.'],
    [F.support, 'How can I contact the team?', 'Call us on +91 88973 12800 or +91 97003 30899, or use the enquiry form on the Experiences page.'],
  ]
  let o = 1
  for (const [category, question, answer] of faqs) {
    await payload.create({ collection: 'faqs', data: { category, question, answer, order: o++, _status: 'published' } as never, context: ctx })
  }
  log(`Created ${faqs.length} FAQs`)

  // ── Globals ──────────────────────────────────────────────
  await payload.updateGlobal({
    slug: 'settings',
    context: ctx,
    data: {
      brandName: 'JIGNASA EXPERIA',
      tagline: 'Beyond Destinations. Into Experiences.',
      parentLine: 'JIGNASA creates the cultural possibilities. Experia brings them to life as experiences.',
      phones: [{ number: '+91 88973 12800' }, { number: '+91 97003 30899' }],
      experiaWay: [
        { step: 'Discover', line: 'Find something that sparks your curiosity.', detail: 'A craft, a story, a place — start with whatever pulls you in.' },
        { step: 'Understand', line: 'Learn what makes it meaningful.', detail: 'Hosts and practitioners share the context behind what you see.' },
        { step: 'Participate', line: 'Get involved, hands and all.', detail: 'Try it yourself — paint, print, move, explore.' },
        { step: 'Connect', line: 'Meet the people who keep it alive.', detail: 'Real conversations with artisans, performers and storytellers.' },
        { step: 'Remember', line: 'Take the story home with you.', detail: 'Something you made, a name you remember, a place you understand.' },
      ],
      footerStatement: 'Curated cultural experiences that connect you with the artists, artisans, performers and storytellers of Andhra Pradesh.',
      privacyPolicy:
        '## What we collect\n\nWhen you send an enquiry we collect the details you enter — such as your name, email, phone number, organisation and the information you share about your plans.\n\n## How we use it\n\nWe use these details only to respond to your enquiry and plan your experience. We do not sell your information.\n\n## Bookings and payments\n\nBookings and payments are handled by our external booking partner. Their privacy terms apply to the information you give them.\n\n## Your choices\n\nTo ask us to update or delete your information, contact us using the details on this website.',
      terms:
        '## About these terms\n\nThese terms cover your use of the JIGNASA EXPERIA website.\n\n## Experiences\n\nEach experience page describes what is included, its schedule and its policies. Itineraries marked as indicative may change because of site access or operating conditions.\n\n## Bookings\n\nBookings are completed through our external booking partner. A booking is confirmed only when you receive confirmation from that partner.',
      cancellationPolicy:
        'Cancellation and refund terms are set for each experience and shown on its page under “Cancellation & changes”. Where an experience page lists its own terms, those terms apply.\n\n## Example — Kondapalli toy craft experience\n\nMore than 48 hours before: full refund. Between 24 and 48 hours: 50% refund. Within 24 hours or no-show: non-refundable. Rescheduling requests more than 24 hours before are subject to availability. If Experia cancels: full refund or a mutually agreed new date. Refunds are processed within 7–10 days, subject to the booking channel’s terms.',
      legalReviewed: false,
      seo: {
        title: 'JIGNASA EXPERIA — Beyond Destinations. Into Experiences.',
        description: 'Discover Andhra Pradesh through its culture, heritage, arts and people. Curated, participatory cultural experiences by JIGNASA Artverse.',
      },
    } as never,
  })

  await payload.updateGlobal({
    slug: 'home',
    context: ctx,
    data: {
      _status: 'published',
      hero: {
        eyebrow: 'JIGNASA EXPERIA',
        headline: "Don't just visit. Be part of it.",
        tagline: 'Beyond Destinations. Into Experiences.',
        body: "Culture isn't just something you see. It's something you feel, make, learn and live.",
        image: M.hero,
        primaryCta: { label: 'Explore Experiences', href: '/experiences' },
        secondaryCta: { label: 'Discover Our Story', href: '/our-story' },
      },
      intro: {
        kicker: 'Hello, Experia',
        headline: "There's a story behind every place. We take you *inside* it.",
        body: 'Meet the people. Discover the traditions. Take part in the culture that makes every destination unique. Experia connects you with the artisans, performers and storytellers of Andhra Pradesh — and gives you a way in.',
        pullQuote: 'We don’t just show people Andhra Pradesh. We help them experience it.',
        image: M.helloA,
        secondaryImage: M.helloB,
      },
      curiosity: { headline: 'What are you in the *mood* for?', body: 'Pick a feeling and we’ll show you where it leads.' },
      featured: { headline: 'Experiences that *stay* with you.', body: 'Hand-picked encounters with the crafts, places and people of Andhra Pradesh.' },
      destinations: { headline: 'Every place has a *personality*.', body: 'Three destinations to begin with — each with its own stories to step into.' },
      way: { headline: 'Less watching. More *experiencing*.', body: 'Every Experia experience follows the same simple idea.' },
      private: {
        headline: "Bring your people. We'll bring the *experience*.",
        body: 'Curated cultural engagements for families, teams, institutions, and private groups.',
        audiences: items('Families & friends', 'Corporate teams', 'Schools & colleges', 'International delegations', 'Special-interest groups'),
        image: M.private,
        cta: { label: 'Explore Private Experiences', href: '/experiences#private' },
      },
      closing: { headline: 'Go somewhere. *Feel* everything.', body: 'Your next story is waiting.', cta: { label: 'Explore All Experiences', href: '/experiences' } },
      sections: ['hero', 'intro', 'curiosity', 'featured', 'destinations', 'way', 'private', 'closing'].map((section) => ({ section, visible: true })),
    } as never,
  })

  await payload.updateGlobal({
    slug: 'our-story',
    context: ctx,
    data: {
      _status: 'published',
      hero: {
        kicker: 'Our Story',
        headline: "There's more to a place than what you *see*.",
        tagline: 'Come experience it.',
        body: "A destination is made of more than monuments and landscapes. It's made of people, traditions, creativity, and stories that continue to unfold every day. We created Experia to bring you closer to all of it.",
        image: M.storyHero,
      },
      believe: {
        kicker: 'What we believe',
        headline: "Don't just look around. Get *involved*.",
        body: 'The best way to understand a culture is to take part in it. So instead of watching from a distance, our experiences put you in the room — with the people who make, perform and remember.',
        examples: [
          { title: 'Sit with an artisan', text: 'Watch a craft come together in the hands that know it best — then try it yourself.', image: M.believe1 },
          { title: 'Join the performance', text: 'Rhythm and movement make more sense when you feel them, not just see them.', image: M.believe2 },
          { title: 'Walk through heritage', text: 'Old stones tell better stories when someone shows you how to read them.', image: M.believe3 },
        ],
      },
      way: { kicker: 'The Experia Way', headline: 'Five steps from curious to connected.' },
      people: {
        kicker: 'The people behind the experience',
        headline: 'Every great experience begins with *people*.',
        body: 'Artisans, performers, cultural practitioners and local communities are at the heart of everything we do.',
      },
      roots: {
        kicker: 'Our roots',
        headline: 'Years of bringing culture and people together. Now, a new way to experience it.',
        body: 'Experia is an initiative of JIGNASA Artverse, which works across cultural education, youth engagement, festivals, institutional collaborations and creative programming. Experia brings that experience to visitors — as experiences you can step into.',
        quote: 'JIGNASA creates the cultural possibilities. Experia brings them to life.',
        image: M.roots,
        pillars: items('Cultural education', 'Youth engagement', 'Festivals', 'Institutional collaborations', 'Creative programming'),
      },
      company: { kicker: 'The company we’ve kept', headline: 'Selected engagements hosted or facilitated by JIGNASA.' },
      collaborations: { kicker: 'Trusted collaborations', headline: 'Chosen to Create. Trusted to Deliver.' },
      moments: { kicker: 'Moments from our journey', headline: 'A few moments along the way.', pressHeadline: 'In the news' },
      closing: {
        headline: "And now, we'd love you to be part of the *story*.",
        body: 'Everything JIGNASA has built — the relationships, the know-how, the love for culture — now opens up to you as experiences you can join.',
        cta: { label: 'Explore Experiences', href: '/experiences' },
      },
      sections: ['hero', 'believe', 'way', 'people', 'roots', 'company', 'collaborations', 'moments', 'closing'].map((section) => ({ section, visible: true })),
    } as never,
  })

  await payload.updateGlobal({
    slug: 'page-copy',
    context: ctx,
    data: {
      experiences: {
        headline: 'Find your next *story*.',
        body: 'From hands-on creative encounters to heritage discoveries, find something that sparks your curiosity.',
        moodHeadline: 'What do you feel like today?',
        privateHeadline: 'Make it *yours*.',
        privateBody: 'Private and customised cultural experiences, shaped around your group, your interests and your dates.',
        privateAudiences: [
          { title: 'Families and friends', text: 'Celebrations, reunions or simply a different kind of day out.' },
          { title: 'Corporate groups', text: 'Team experiences with real creative participation.' },
          { title: 'Educational institutions', text: 'Learning that happens with hands, eyes and conversation.' },
          { title: 'International visitors and delegations', text: 'Thoughtfully curated cultural engagements.' },
          { title: 'Special-interest groups', text: 'Go deeper into a craft, art form or heritage theme.' },
        ],
        privateImage: M.private,
        enquiryNote: 'Enquiries go straight to the Experia team. Sending one doesn’t confirm a booking — we’ll reply to plan it with you.',
      },
      destinations: { headline: 'Where to *next*?', body: 'Three destinations. Countless stories to step into.' },
      faq: {
        headline: 'Good to know *before* you go.',
        body: 'New experiences are exciting. Figuring out the details should be easy.',
        contactHeadline: 'Still curious? Talk to a human.',
        contactBody: 'Our team is happy to help you choose an experience, plan a group visit or answer anything else.',
      },
    } as never,
  })

  void kondapalli
  log('Seed complete ✔')
  process.exit(0)
}

await run().catch((err) => {
  console.error(err)
  process.exit(1)
})
