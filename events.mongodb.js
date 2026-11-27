(async () => {
  let isNode = typeof db === 'undefined' && typeof process !== 'undefined';
  let targetDb;
  let client;
  const printFn = typeof print === 'function' ? print : console.log;

  try {
    printFn('\n============================================================');
    printFn('  EVENTPASS – INITIAL EVENT IMPORT SCRIPT');
    printFn('============================================================\n');

    if (isNode) {
      // Running under Node.js runtime
      const path = require('path');
      const fs = require('fs');

      // Load mongodb from backend/node_modules or global
      let MongoClient;
      try {
        MongoClient = require(path.join(__dirname, 'backend', 'node_modules', 'mongodb')).MongoClient;
      } catch (e) {
        MongoClient = require('mongodb').MongoClient;
      }

      const connectionUri = process.argv[2] || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/eventpass_db';
      printFn(`[Node Runner] Connecting to: ${connectionUri}`);
      client = new MongoClient(connectionUri);
      await client.connect();
      targetDb = client.db('eventpass_db');
    } else {
      // Running under mongosh
      targetDb = db.getName() === 'eventpass_db' ? db : db.getSiblingDB('eventpass_db');
    }

    printFn(`[Info] Connected to target database: ${isNode ? targetDb.databaseName : targetDb.getName()}`);

    // Resolve or establish a valid organiser account for referencing
    let organiser = await (targetDb.collection ? targetDb.collection('users') : targetDb.users).findOne({
      role: { $in: ['organiser', 'admin'] }
    });

    if (!organiser) {
      printFn('[Info] No existing organiser or admin found. Creating verified platform organiser...');
      const defaultOrganiser = {
        name: 'EventPass Official Events',
        email: 'events@eventpass.com',
        // Pre-hashed bcrypt string for 'Organiser@2026'
        password: '$2b$10$w6D9t.R6/5hL8O2v0wQ1x.c6z8mE2yK.G5iB0gD5vT3q8pQ8uL4xK',
        role: 'organiser',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const usersColl = targetDb.collection ? targetDb.collection('users') : targetDb.users;
      const insertResult = await usersColl.insertOne(defaultOrganiser);
      organiser = {
        _id: insertResult.insertedId,
        name: defaultOrganiser.name,
        email: defaultOrganiser.email
      };
      printFn(`[Success] Created verified organiser: ${organiser.email} (ID: ${organiser._id})`);
    } else {
      printFn(`[Info] Using existing organiser: ${organiser.name} <${organiser.email}> (ID: ${organiser._id})`);
    }

    const organiserId = organiser._id;

    // Initial 16 high-quality Indian events covering all required categories & cities
    const initialEvents = [
      {
        title: 'Bengaluru AI & Deep Tech Summit 2026',
        description: 'India’s premier artificial intelligence conference featuring keynote sessions on LLMs, autonomous systems, quantum computing, and AI hardware innovation with industry pioneers.',
        category: 'Technology',
        poster: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80',
        organiser: organiserId,
        date: new Date('2026-12-10T09:30:00Z'),
        startTime: '09:30 AM',
        endTime: '06:00 PM',
        venue: 'Whitefield Convention Centre, ITPL Main Road',
        location: 'Bengaluru',
        ticketCategories: [
          { categoryId: 'CAT-AI-01', name: 'General Delegate', price: 1499, totalCapacity: 350, availableSeats: 350, soldTickets: 0 },
          { categoryId: 'CAT-AI-02', name: 'VIP Executive Pass', price: 3499, totalCapacity: 100, availableSeats: 100, soldTickets: 0 },
          { categoryId: 'CAT-AI-03', name: 'Student Innovator', price: 699, totalCapacity: 150, availableSeats: 150, soldTickets: 0 }
        ],
        status: 'published'
      },
      {
        title: 'Sunburn Arena Mumbai: Electronic Symphony',
        description: 'Experience an electrifying night of progressive house, trance, and live synthesizers featuring top international DJs and Indian electronic producers.',
        category: 'Music',
        poster: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80',
        organiser: organiserId,
        date: new Date('2026-12-18T18:00:00Z'),
        startTime: '06:00 PM',
        endTime: '11:45 PM',
        venue: 'Jio World Garden, BKC',
        location: 'Mumbai',
        ticketCategories: [
          { categoryId: 'CAT-SB-01', name: 'General Access', price: 1999, totalCapacity: 500, availableSeats: 500, soldTickets: 0 },
          { categoryId: 'CAT-SB-02', name: 'VIP Fan Pit', price: 4499, totalCapacity: 200, availableSeats: 200, soldTickets: 0 }
        ],
        status: 'published'
      },
      {
        title: 'Startup Growth Conclave Hyderabad',
        description: 'Connect with top angel investors, venture capitalists, and founders from across the country. Key themes include fundraising, product-market fit, and scaling tech companies.',
        category: 'Business',
        poster: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&auto=format&fit=crop&q=80',
        organiser: organiserId,
        date: new Date('2026-12-22T10:00:00Z'),
        startTime: '10:00 AM',
        endTime: '05:30 PM',
        venue: 'HITEX Exhibition Center, Hitec City',
        location: 'Hyderabad',
        ticketCategories: [
          { categoryId: 'CAT-SGC-01', name: 'Standard Pass', price: 1299, totalCapacity: 300, availableSeats: 300, soldTickets: 0 },
          { categoryId: 'CAT-SGC-02', name: 'Founder & Investor Access', price: 2999, totalCapacity: 120, availableSeats: 120, soldTickets: 0 }
        ],
        status: 'published'
      },
      {
        title: 'India Cloud Native & DevOps Con Gurugram',
        description: 'A deep-dive technical symposium exploring Kubernetes, Microservices architecture, GitOps pipelines, and scalable cloud-native architectures.',
        category: 'Technology',
        poster: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&auto=format&fit=crop&q=80',
        organiser: organiserId,
        date: new Date('2027-01-08T09:00:00Z'),
        startTime: '09:00 AM',
        endTime: '05:00 PM',
        venue: 'Cyber City Hub Auditorium, DLF Phase 2',
        location: 'Gurugram',
        ticketCategories: [
          { categoryId: 'CAT-DEV-01', name: 'Developer Pass', price: 999, totalCapacity: 250, availableSeats: 250, soldTickets: 0 },
          { categoryId: 'CAT-DEV-02', name: 'Tech Lead All-Access', price: 1899, totalCapacity: 80, availableSeats: 80, soldTickets: 0 }
        ],
        status: 'published'
      },
      {
        title: 'Classical Sitar & Sufi Confluence Delhi',
        description: 'An evening of enchanting Indian classical music, mesmerizing sitar recitals, and soul-stirring Sufi poetry at the prestigious cultural hub of New Delhi.',
        category: 'Cultural',
        poster: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80',
        organiser: organiserId,
        date: new Date('2027-01-12T18:30:00Z'),
        startTime: '06:30 PM',
        endTime: '09:45 PM',
        venue: 'Kamani Auditorium, Copernicus Marg, Mandi House',
        location: 'Delhi',
        ticketCategories: [
          { categoryId: 'CAT-SIT-01', name: 'Balcony Seating', price: 499, totalCapacity: 200, availableSeats: 200, soldTickets: 0 },
          { categoryId: 'CAT-SIT-02', name: 'Front Auditorium', price: 1199, totalCapacity: 150, availableSeats: 150, soldTickets: 0 }
        ],
        status: 'published'
      },
      {
        title: 'Zakir Khan Live: Stand-Up Special Chandigarh',
        description: 'India’s most beloved storyteller and comic Zakir Khan returns with his brand-new hilarious hour of relatable observations, emotional anecdotes, and pure laughter.',
        category: 'Comedy',
        poster: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=800&auto=format&fit=crop&q=80',
        organiser: organiserId,
        date: new Date('2027-01-17T19:00:00Z'),
        startTime: '07:00 PM',
        endTime: '09:00 PM',
        venue: 'Tagore Theatre, Sector 18',
        location: 'Chandigarh',
        ticketCategories: [
          { categoryId: 'CAT-COM-01', name: 'Silver Tier', price: 799, totalCapacity: 220, availableSeats: 220, soldTickets: 0 },
          { categoryId: 'CAT-COM-02', name: 'Gold Tier', price: 1499, totalCapacity: 180, availableSeats: 180, soldTickets: 0 },
          { categoryId: 'CAT-COM-03', name: 'Platinum Front Row', price: 2499, totalCapacity: 60, availableSeats: 60, soldTickets: 0 }
        ],
        status: 'published'
      },
      {
        title: 'Panipat Heritage & Sufi Mahotsav',
        description: 'A grand celebration of the historical legacy, traditional handicrafts, folk arts, and historic textile heritage of Panipat with food trails and musical performances.',
        category: 'Cultural',
        poster: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&auto=format&fit=crop&q=80',
        organiser: organiserId,
        date: new Date('2027-01-23T16:00:00Z'),
        startTime: '04:00 PM',
        endTime: '10:00 PM',
        venue: 'Kala Amb Memorial Ground, Grand Trunk Road',
        location: 'Panipat',
        ticketCategories: [
          { categoryId: 'CAT-PAN-01', name: 'General Entry', price: 299, totalCapacity: 400, availableSeats: 400, soldTickets: 0 },
          { categoryId: 'CAT-PAN-02', name: 'Family Pass (4 Members)', price: 999, totalCapacity: 100, availableSeats: 100, soldTickets: 0 }
        ],
        status: 'published'
      },
      {
        title: 'Rajasthan Folk & Art Biennale Jaipur',
        description: 'Immerse yourself in Rajasthani royal history, miniature paintings, blue pottery workshops, and live Kathak and Ghoomar performances in the Pink City.',
        category: 'Art',
        poster: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=800&auto=format&fit=crop&q=80',
        organiser: organiserId,
        date: new Date('2027-01-29T11:00:00Z'),
        startTime: '11:00 AM',
        endTime: '08:00 PM',
        venue: 'Jawahar Kala Kendra, Jhalana Doongri',
        location: 'Jaipur',
        ticketCategories: [
          { categoryId: 'CAT-ART-01', name: 'Exhibition Pass', price: 499, totalCapacity: 250, availableSeats: 250, soldTickets: 0 },
          { categoryId: 'CAT-ART-02', name: 'Masterclass + Exhibition', price: 1299, totalCapacity: 75, availableSeats: 75, soldTickets: 0 }
        ],
        status: 'published'
      },
      {
        title: 'Delhi Half Marathon & Fitness Carnival 2027',
        description: 'Join thousands of runners and fitness enthusiasts on the scenic Rajpath route with certified timing chips, medical hydration stations, and post-run music bash.',
        category: 'Sports',
        poster: 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?w=800&auto=format&fit=crop&q=80',
        organiser: organiserId,
        date: new Date('2027-02-07T05:30:00Z'),
        startTime: '05:30 AM',
        endTime: '11:00 AM',
        venue: 'Jawaharlal Nehru Stadium, Lodhi Road',
        location: 'Delhi',
        ticketCategories: [
          { categoryId: 'CAT-MAR-01', name: '10K Challenge', price: 899, totalCapacity: 600, availableSeats: 600, soldTickets: 0 },
          { categoryId: 'CAT-MAR-02', name: '21.1K Half Marathon', price: 1299, totalCapacity: 400, availableSeats: 400, soldTickets: 0 }
        ],
        status: 'published'
      },
      {
        title: 'Full-Stack Modern Web Architecture Workshop',
        description: 'An intensive, hands-on masterclass building production-grade microservices with Node.js, distributed caching, WebSockets, and React design patterns.',
        category: 'Workshops',
        poster: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&auto=format&fit=crop&q=80',
        organiser: organiserId,
        date: new Date('2027-02-13T10:00:00Z'),
        startTime: '10:00 AM',
        endTime: '04:30 PM',
        venue: '91springboard, Koramangala',
        location: 'Bengaluru',
        ticketCategories: [
          { categoryId: 'CAT-WRK-01', name: 'Full Workshop Pass', price: 1199, totalCapacity: 90, availableSeats: 90, soldTickets: 0 }
        ],
        status: 'published'
      },
      {
        title: 'Global Education & Career Summit Gurugram',
        description: 'Meet admissions deans from top universities across US, UK, Canada and Europe. Get 1-on-1 counseling, scholarship guidance, and visa application roadmaps.',
        category: 'Education',
        poster: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=80',
        organiser: organiserId,
        date: new Date('2027-02-20T10:00:00Z'),
        startTime: '10:00 AM',
        endTime: '05:00 PM',
        venue: 'The Leela Ambience Convention Hotel, Ambience Island',
        location: 'Gurugram',
        ticketCategories: [
          { categoryId: 'CAT-EDU-01', name: 'Free Student Registration', price: 0, totalCapacity: 500, availableSeats: 500, soldTickets: 0 },
          { categoryId: 'CAT-EDU-02', name: 'Fast-Track Priority Pass', price: 399, totalCapacity: 150, availableSeats: 150, soldTickets: 0 }
        ],
        status: 'published'
      },
      {
        title: 'Bollywood Magic: Live Musical Extravaganza',
        description: 'A grand orchestral tribute to the golden and contemporary eras of Bollywood music with 40-piece live symphony orchestra, dancers, and visual effects.',
        category: 'Entertainment',
        poster: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=800&auto=format&fit=crop&q=80',
        organiser: organiserId,
        date: new Date('2027-02-27T19:00:00Z'),
        startTime: '07:00 PM',
        endTime: '10:30 PM',
        venue: 'Shanmukhananda Hall, Sion',
        location: 'Mumbai',
        ticketCategories: [
          { categoryId: 'CAT-BOL-01', name: 'Silver Seats', price: 999, totalCapacity: 350, availableSeats: 350, soldTickets: 0 },
          { categoryId: 'CAT-BOL-02', name: 'Gold Orchestra', price: 1899, totalCapacity: 200, availableSeats: 200, soldTickets: 0 },
          { categoryId: 'CAT-BOL-03', name: 'Royal Box', price: 3499, totalCapacity: 50, availableSeats: 50, soldTickets: 0 }
        ],
        status: 'published'
      },
      {
        title: 'Hyderabad Indie Game & VR Showcase',
        description: 'Experience playable demos of upcoming Indian indie games, immersive virtual reality adventures, motion simulators, and meet game developers.',
        category: 'Entertainment',
        poster: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&auto=format&fit=crop&q=80',
        organiser: organiserId,
        date: new Date('2027-03-06T11:00:00Z'),
        startTime: '11:00 AM',
        endTime: '07:00 PM',
        venue: 'T-Hub 2.0 Innovation Complex, Madhapur',
        location: 'Hyderabad',
        ticketCategories: [
          { categoryId: 'CAT-VR-01', name: 'Gamer Day Pass', price: 499, totalCapacity: 400, availableSeats: 400, soldTickets: 0 },
          { categoryId: 'CAT-VR-02', name: 'VR Experience Bundle', price: 1199, totalCapacity: 120, availableSeats: 120, soldTickets: 0 }
        ],
        status: 'published'
      },
      {
        title: 'Jaipur Literature & Creative Writing Retreat',
        description: 'Three days of poetry, creative writing masterclasses, interactive literary panels, and storytelling workshops inside the heritage gardens of Jaipur.',
        category: 'Education',
        poster: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800&auto=format&fit=crop&q=80',
        organiser: organiserId,
        date: new Date('2027-03-12T10:00:00Z'),
        startTime: '10:00 AM',
        endTime: '06:00 PM',
        venue: 'Diggi Palace Heritage Resort',
        location: 'Jaipur',
        ticketCategories: [
          { categoryId: 'CAT-LIT-01', name: 'Day Pass', price: 699, totalCapacity: 200, availableSeats: 200, soldTickets: 0 },
          { categoryId: 'CAT-LIT-02', name: 'All-Session Delegate', price: 1599, totalCapacity: 100, availableSeats: 100, soldTickets: 0 }
        ],
        status: 'published'
      },
      {
        title: 'Chandigarh Corporate Badminton Championship',
        description: 'The region’s premier corporate sports league featuring men’s and women’s singles and doubles tournaments with cash prizes and live commentary.',
        category: 'Sports',
        poster: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&auto=format&fit=crop&q=80',
        organiser: organiserId,
        date: new Date('2027-03-20T08:30:00Z'),
        startTime: '08:30 AM',
        endTime: '06:30 PM',
        venue: 'Sector 42 Sports Complex Indoor Stadium',
        location: 'Chandigarh',
        ticketCategories: [
          { categoryId: 'CAT-BAD-01', name: 'Spectator Pass', price: 199, totalCapacity: 300, availableSeats: 300, soldTickets: 0 },
          { categoryId: 'CAT-BAD-02', name: 'Player Entry (Singles)', price: 799, totalCapacity: 64, availableSeats: 64, soldTickets: 0 }
        ],
        status: 'published'
      },
      {
        title: 'Modern UI/UX Design & Figma Sprint Delhi',
        description: 'Learn modern design systems, micro-interactions, responsive auto-layout, and AI-assisted prototyping from lead product designers.',
        category: 'Workshops',
        poster: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=800&auto=format&fit=crop&q=80',
        organiser: organiserId,
        date: new Date('2027-03-27T10:30:00Z'),
        startTime: '10:30 AM',
        endTime: '04:30 PM',
        venue: 'Innov8 Coworking, Connaught Place',
        location: 'Delhi',
        ticketCategories: [
          { categoryId: 'CAT-UI-01', name: 'Designer Pass', price: 899, totalCapacity: 80, availableSeats: 80, soldTickets: 0 }
        ],
        status: 'published'
      }
    ];

    let insertedCount = 0;
    let existingCount = 0;
    const eventsColl = targetDb.collection ? targetDb.collection('events') : targetDb.events;

    for (const ev of initialEvents) {
      const existing = await eventsColl.findOne({ title: ev.title });
      if (!existing) {
        ev.createdAt = new Date();
        ev.updatedAt = new Date();
        await eventsColl.insertOne(ev);
        insertedCount++;
        printFn(`  + Inserted: "${ev.title}" [${ev.category} - ${ev.location}]`);
      } else {
        existingCount++;
        printFn(`  ~ Exists:   "${ev.title}" (Skipped to prevent duplicate)`);
      }
    }

    printFn('\n============================================================');
    printFn(`  IMPORT SUMMARY:`);
    printFn(`  Total Events Processed: ${initialEvents.length}`);
    printFn(`  New Events Inserted:    ${insertedCount}`);
    printFn(`  Already Existing:       ${existingCount}`);
    printFn(`  Target Database:        ${isNode ? targetDb.databaseName : targetDb.getName()}`);
    printFn('============================================================\n');

    if (client) {
      await client.close();
      printFn('[Info] Closed database connection.');
    }
  } catch (error) {
    printFn(`\n[FATAL ERROR during import]: ${error.message}\n`);
    if (client) {
      await client.close();
    }
    if (isNode) {
      process.exit(1);
    }
  }
})();
