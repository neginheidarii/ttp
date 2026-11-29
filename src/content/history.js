// The Events page gallery: the growth timeline and one "room" per past event.
// A milestone with a roomId links to that room. Photos need width and height so frames keep their shape;
// layout lists the photo indexes hung on each row of a room's wall.
export const milestones = [
  { date: 'Jan 2023', label: 'Founded' },
  { date: 'Apr 2023', label: '1st Fundraising Soirée', roomId: 'soiree-2023' },
  { date: 'Jun 2024', label: '2nd Fundraising Soirée', roomId: 'soiree-2024' },
  { date: 'Oct 2024', label: 'Registered as a non\u2011profit' },
  { date: 'May 2025', label: 'The TEACH Project Experience', roomId: 'experience-2025' },
];

export const rooms = [
  {
    id: 'soiree-2023',
    number: '01',
    kicker: 'Our 1st',
    title: 'Fundraising Soirée',
    date: '2 April 2023',
    city: 'Toronto, ON',
    layout: [
      [0, 1],
      [2, 3],
    ],
    intro:
      'Our inaugural fundraiser turned the venue into a vibrant art gallery of paintings and essays by Arfak students, with live performances for 300 guests.',
    story: [
      "At The TEACH Project Foundation's inaugural fundraising event, we transformed our venue into a vibrant art gallery, showcasing paintings and essays by Arfak students. This event not only highlighted the talents of these young artists but also demonstrated the power of community involvement in advancing educational access. The atmosphere was further enlivened by live performances, deeply engaging the 300 attendees who participated enthusiastically.",
      "This event was more than just a celebration of art and culture; it was a major step forward in our mission to build a community and provide educational opportunities to children who need them most. By coming together, we've set a strong foundation for future projects and reaffirmed our commitment to making education accessible to all.",
    ],
    stats: [
      { value: 300, suffix: '+', label: 'tickets sold' },
      { value: 250, label: 'student artworks auctioned' },
      { value: 100, suffix: '%', label: 'of art sales to students' },
    ],
    highlights: [
      {
        title: 'Art sales',
        text: 'The auction of 250 paintings and art pieces created by Arfak students was a testament to the direct impact of our supporters. All proceeds from the artwork sales benefited the students directly.',
      },
      {
        title: 'Ticket sales',
        text: 'The sale of over 300 tickets underscored the strong community support and interest in our cause, helping us double the impact from our previous efforts.',
      },
    ],
    photos: [
      {
        src: '/media/events/soiree-crowd.jpg',
        w: 1024,
        h: 749,
        alt: 'Guests gathered beneath clouds of pink balloons',
        caption: 'A full house under the balloon clouds',
      },
      {
        src: '/media/events/soiree-art.jpg',
        w: 1024,
        h: 525,
        alt: "A guest looking up at children's drawings on a gallery wall",
        caption: "Arfak students' work on the walls",
      },
      {
        src: '/media/events/soiree-band.jpg',
        w: 1024,
        h: 505,
        alt: 'A band playing on a Persian rug surrounded by lamps',
        caption: 'Live music through the night',
      },
      {
        src: '/media/events/soiree-hanging.jpg',
        w: 1024,
        h: 360,
        alt: "Volunteers hanging children's drawings before the doors opened",
        caption: 'Hanging the show',
      },
    ],
  },
  {
    id: 'soiree-2024',
    number: '02',
    kicker: 'Our 2nd',
    title: 'Fundraising Soirée',
    date: '8 June 2024',
    city: 'Toronto, ON',
    layout: [
      [0, 1],
      [2, 5],
      [3, 4],
    ],
    intro:
      'Our second gallery showcase featured photography by Arfak students, a window into their everyday lives, and launched Brick by Brick to help build a new school in Tehran.',
    story: [
      "Riding the wave of our first event's success, The TEACH Project Foundation welcomed the community to our second art gallery showcase. This time, we featured a collection of compelling photography by students from Arfak, offering a window into their everyday lives and unique perspectives. We also kicked off a new initiative, selling symbolic bricks to build a new school in Tehran, blending art with actionable change.",
      "Thanks to the overwhelming support and energy at our second event, we've taken significant steps toward making education accessible and free for all children. The community's active participation and generous donations are driving us forward, helping to dismantle educational barriers and create opportunities for those who need them most. Every interaction, every brick purchased, is another step toward empowering children with the education they deserve.",
    ],
    stats: [{ value: 400, suffix: '+', label: 'attendees' }],
    highlights: [
      {
        title: 'Art and engagement',
        text: "The gallery was alive with energy as we displayed student photography alongside vibrant art performances, drawing 400+ attendees. This fantastic turnout highlighted the community's deepening support and enthusiasm for our mission.",
      },
      {
        title: 'Brick by Brick',
        text: 'With the introduction of symbolic brick sales, attendees had a direct hand in laying the foundation for a new school. This initiative provided a meaningful way for everyone to contribute to lasting educational infrastructure in Tehran.',
      },
    ],
    photos: [
      {
        src: '/media/events/gala2-stage.jpg',
        w: 1024,
        h: 750,
        alt: 'A crowd facing musicians beneath draped fabric in a wooden hall',
        caption: 'The main hall',
      },
      {
        src: '/media/events/gala2-crowd.jpg',
        w: 1024,
        h: 507,
        alt: 'Guests singing with their hands in the air',
        caption: 'The room sang along',
      },
      {
        src: '/media/events/brick-wall.jpg',
        w: 528,
        h: 538,
        alt: 'A guest placing a symbolic brick on a drawn school wall',
        caption: 'Brick by Brick',
      },
      {
        src: '/media/events/brick.jpg',
        w: 306,
        h: 258,
        alt: 'A clay brick engraved with Persian lettering in a display case',
        caption: 'An engraved brick',
      },
      {
        src: '/media/events/gala2-drawings.jpg',
        w: 1024,
        h: 282,
        alt: "Two rows of framed children's drawings",
        caption: 'Framed student work',
      },
      {
        src: '/media/events/gala2-gallery.jpg',
        w: 1024,
        h: 352,
        alt: 'Framed student photographs lining a white gallery wall',
        caption: 'Student photography',
      },
    ],
  },
  {
    id: 'experience-2025',
    number: '03',
    kicker: 'Immersive exhibition',
    title: 'The TEACH Project Experience',
    tagline: 'A journey to see, to feel, to understand',
    date: '3–4 May 2025',
    city: 'Toronto, ON',
    intro:
      "A two-day immersive exhibition for Mehr Bani Mikhahad, Arfak's initiative to build eight sustainable schools in underserved regions of Iran. Designed not as a fundraiser, but as a space for awareness, empathy and connection.",
    story: [
      'The TEACH Project Foundation proudly hosted The TEACH Project Experience, a two-day immersive and transformative exhibition in support of Mehr Bani Mikhahad, an initiative led by our collaborator, Arfak, to build eight sustainable schools in underserved regions of Iran.',
      'This experience was designed not as a traditional fundraiser, but as a space for awareness, empathy, and meaningful community connection.',
      'The public exhibition took place on May 3rd and the morning of May 4th, welcoming over 350 guests into a powerful multimedia journey across underdeveloped regions.',
      'In collaboration with Iranian photographers, filmmakers, and designers, the space featured documentary footage, soundscapes, photography, and symbolic installations that invited attendees to connect deeply with the lived realities of children deprived of safe, accessible education.',
    ],
    stats: [
      { value: 350, suffix: '+', label: 'guests' },
      { value: 2, label: 'days' },
      { value: 8, label: 'schools planned' },
    ],
    exhibits: [
      {
        name: 'Infinity Room',
        short: 'Floor-to-ceiling footage from remote villages. No sound, no photos, no talking.',
        story: [
          'The Infinity Room was the emotional entry point of the exhibition: an immersive, meditative space designed to strip away distraction and invite presence.',
          'Floor-to-ceiling projections displayed a continuous loop of raw footage from remote Iranian villages, filmed during journeys through regions like Kohgiluyeh and Boyer-Ahmad.',
          'There was no sound other than a low ambient pulse, no photography allowed, and no talking permitted. This intentional silence transformed the room into a space of stillness and empathy, allowing guests to internalize the scale and weight of educational deprivation not through explanation, but through visceral experience.',
        ],
        photos: [
          {
            src: '/media/events/infinity.jpg',
            w: 746,
            h: 472,
            alt: 'Glowing cubes in a room wrapped in projected village footage',
          },
          {
            src: '/media/events/infinity-guests.jpg',
            w: 378,
            h: 560,
            alt: 'Two guests standing among projections beside a lit cube',
          },
        ],
      },
      {
        name: 'Skill Bidding Wall',
        short: 'Instead of money, guests pledged their time, knowledge and talents.',
        story: [
          'The Skill Bidding Wall challenged the traditional model of charity by redefining what it means to contribute. Instead of asking for monetary donations, the wall invited attendees to pledge their time, knowledge, or creative talents in support of the movement.',
          'A curated collection of documentary photographs from Sistan and Baluchestan and Kohgiluyeh and Boyer-Ahmad was displayed across the wall.',
          'Guests were invited to "bid" by writing down a skill or resource they wished to offer, from graphic design and legal support to teaching experience, tech skills, or simple availability. This action became a living testament to collective responsibility and solidarity, showing how many different forms of contribution can come together in service of justice-driven education.',
        ],
        photos: [
          {
            src: '/media/events/skill-wall.jpg',
            w: 1024,
            h: 560,
            alt: 'Guests talking in front of a wall of framed documentary photographs',
          },
        ],
      },
      {
        name: 'Solidarity Garden',
        short: 'Guests found hidden flower pots and carried them to a shared garden.',
        story: [
          'The Solidarity Garden was a collective art installation designed to foster reflection on the power of small, individual actions within a larger movement.',
          'Throughout the gallery, flower pots were intentionally placed in different locations, and guests were invited to find one and bring it to a central platform marked as "the garden."',
          'This simple act (searching, carrying, and contributing) became a symbolic gesture of participation, reinforcing the message: you are part of something bigger. As more guests added their pots, the garden grew into a vibrant display of unity, care, and co-creation. It served as a visual reminder that even the smallest act, when done together, contributes to a larger transformation.',
        ],
        photos: [
          {
            src: '/media/events/garden.jpg',
            w: 732,
            h: 495,
            alt: 'Potted flowers above a chalkboard covered in "Together we grow"',
          },
          { src: '/media/events/garden-shelf.jpg', w: 280, h: 495, alt: 'A guest finding a flower pot on a bookshelf' },
        ],
      },
      {
        name: 'Mehr Schools Showcase',
        subtitle: 'and educational approach',
        short: 'Eight proposed schools designed by Arfak, and the teaching approach behind them.',
        story: [
          'Our gallery space offered a vision of hope: eight proposed schools designed by Arfak, each rooted in the cultural, environmental, and social realities of their respective communities.',
          'Through architectural renderings, site photographs, and narrative descriptions, guests were introduced to the Mehr Bani Mikhahad campaign, an initiative committed to building community-owned, sustainable schools in rural Iran.',
          "This section also introduced Arfak's innovative educational approach, inspired by grassroots learning methods and tailored to the lived experiences of marginalized children. Rather than imposing top-down models, this pedagogy prioritizes flexibility, emotional safety, creativity, and local knowledge. It views education not only as content delivery, but as relationship-building and liberation.",
          'This space reminded visitors that change is already underway, and that they, too, could be part of building something that lasts.',
        ],
        photos: [
          {
            src: '/media/events/mehr-1.jpg',
            w: 573,
            h: 507,
            alt: 'Visitors among hanging panels about the Mehr schools',
          },
          { src: '/media/events/mehr-2.jpg', w: 441, h: 507, alt: 'Visitors beside a model of a proposed school' },
        ],
      },
      {
        name: 'Private Gathering',
        short: 'An intimate evening with philanthropists, cultural leaders and allies.',
        story: [
          'To conclude the weekend, a private gathering was held on the evening of May 4th, welcoming a group of high-profile, carefully selected guests, philanthropists, cultural leaders, and potential long-term allies. Set within the transformed gallery space, the evening provided an intimate atmosphere for deeper connection and dialogue.',
          'The TEACH Project team formally presented the vision, impact, and future goals of the Mehr Bani Mikhahad campaign. Guests were invited to watch a short documentary highlighting the realities on the ground and the stories behind the schools we aim to build.',
          'This gathering was not only a presentation but an invitation, asking attendees to join us on this journey and support the movement through mentorship, advocacy, funding, or strategic collaboration. It marked a meaningful step toward growing a powerful, trust-based network around justice-driven education work in Iran and beyond.',
        ],
        photos: [
          {
            src: '/media/events/gathering.jpg',
            w: 718,
            h: 574,
            alt: 'Guests seated at long candlelit tables in the gallery',
          },
          {
            src: '/media/events/gathering-table.jpg',
            w: 312,
            h: 580,
            alt: 'A long table set with candles, glasses and orange gerberas',
          },
        ],
      },
    ],
  },
];
