export const defaultTemplates = [
  {
    id: 'meridian',
    name: 'Meridian',
    category: 'Business',
    description:
      'A professional layout with formal typography and a deep navy and gold palette, perfect for corporate and consulting sites.',
    thumbnail:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=800',
    defaultStyles: {
      primaryColor: '#1a2744',
      secondaryColor: '#c9a84c',
      backgroundColor: '#ffffff',
      textColor: '#141413',
      headingFont: 'Playfair Display',
      bodyFont: 'DM Sans',
      borderRadius: 4,
      sectionPadding: 80
    },
    defaultSections: [
      { id: 's1', type: 'Header', visible: true, content: { logo: 'Meridian', link1: 'Services', link2: 'About', link3: 'Pricing', cta: 'Contact' } },
      { id: 's2', type: 'Hero', visible: true, content: { headline: 'Strategic Excellence for the Modern Enterprise', subtext: 'We provide world-class consulting services to help your business navigate complex global markets with confidence.', cta1: 'Our Services', cta2: 'Read the Report', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=1200' } },
      { id: 's3', type: 'Features', visible: true, content: { headline: 'Core Competencies', f1Title: 'Market Analysis', f1Text: 'Deep dives into emerging markets.', f2Title: 'Risk Management', f2Text: 'Mitigate risk effectively.', f3Title: 'Financial Strategy', f3Text: 'Optimize your capital structure.' } },
      { id: 's4', type: 'About', visible: true, content: { headline: 'Decades of Experience', text: 'Our partners have spent decades at top-tier firms, bringing unparalleled expertise to your boardroom.', image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=800' } },
      { id: 's5', type: 'Testimonials', visible: true, content: { headline: 'Trusted by Leaders', t1Text: 'Meridian helped us unlock a new growth engine in under 60 days.', t1Author: 'COO, Fintech Co.', t2Text: 'Crisp strategy, flawless execution. Our board was impressed.', t2Author: 'VP Strategy, Retail Group', t3Text: 'The most actionable market analysis we’ve ever commissioned.', t3Author: 'Director, Energy Firm' } },
      { id: 's6', type: 'Pricing', visible: true, content: { headline: 'Engagement Models', p1Name: 'Starter', p1Price: '$2,500', p2Name: 'Growth', p2Price: '$7,500', p3Name: 'Enterprise', p3Price: 'Custom' } },
      { id: 's7', type: 'CTA', visible: true, content: { headline: 'Ready to move faster?', subtext: 'Book a discovery call and get a concrete plan within 48 hours.', buttonText: 'Schedule a Call' } },
      { id: 's8', type: 'Contact', visible: true, content: { headline: 'Contact Meridian', subtext: 'Tell us what you’re building. We’ll respond within one business day.', buttonText: 'Send Message' } },
      { id: 's9', type: 'Footer', visible: true, content: { logo: 'Meridian', text: '© 2026 Meridian Consulting. All rights reserved.' } }
    ]
  },
  {
    id: 'canvas',
    name: 'Canvas',
    category: 'Portfolio',
    description:
      'A striking asymmetrical design with bold typography and a high-contrast palette for creatives.',
    thumbnail:
      'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&q=80&w=800',
    defaultStyles: {
      primaryColor: '#b5ff4d',
      secondaryColor: '#0d0d0d',
      backgroundColor: '#f8f7f3',
      textColor: '#0d0d0d',
      headingFont: 'Fraunces',
      bodyFont: 'Outfit',
      borderRadius: 0,
      sectionPadding: 120
    },
    defaultSections: [
      { id: 's1', type: 'Header', visible: true, content: { logo: 'Canvas.', link1: 'Work', link2: 'About', link3: 'Contact', cta: "Let's Talk" } },
      { id: 's2', type: 'Hero', visible: true, content: { headline: 'Visual poetry in digital form.', subtext: 'I create immersive digital experiences that blur the line between art and technology.', cta1: 'View Projects', cta2: 'About Me', image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200' } },
      { id: 's3', type: 'Gallery', visible: true, content: { headline: 'Selected Works', img1: 'https://images.unsplash.com/photo-1605721911519-3dfeb3be25e7?auto=format&fit=crop&q=80&w=800', img2: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=800', img3: 'https://images.unsplash.com/photo-1617791160505-6f00504e3519?auto=format&fit=crop&q=80&w=800' } },
      { id: 's4', type: 'About', visible: true, content: { headline: 'About the Studio', text: 'A small, independent practice focused on craft, clarity, and bold ideas.', image: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&q=80&w=800' } },
      { id: 's5', type: 'Testimonials', visible: true, content: { headline: 'Kind Words', t1Text: 'The final site felt like a gallery—clean, confident, and alive.', t1Author: 'Art Director', t2Text: 'Fast, collaborative, and wildly creative.', t2Author: 'Founder, Studio Co.', t3Text: 'A rare mix of taste and technical strength.', t3Author: 'Product Lead' } },
      { id: 's6', type: 'CTA', visible: true, content: { headline: 'Have a project?', subtext: 'Let’s build something memorable together.', buttonText: 'Start a Conversation' } },
      { id: 's7', type: 'Contact', visible: true, content: { headline: 'Contact', subtext: 'Share a few details and I’ll reply soon.', buttonText: 'Send Message' } },
      { id: 's8', type: 'Footer', visible: true, content: { logo: 'Canvas.', text: '© 2026 Canvas Studio.' } }
    ]
  },
  {
    id: 'chronicle',
    name: 'Chronicle',
    category: 'Blog',
    description: 'Magazine-style editorial layout with warm tones, optimized for long-form reading.',
    thumbnail:
      'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=800',
    defaultStyles: {
      primaryColor: '#b5451b',
      secondaryColor: '#2c1810',
      backgroundColor: '#fdf8f0',
      textColor: '#2c1810',
      headingFont: 'Lora',
      bodyFont: 'Source Serif Pro',
      borderRadius: 8,
      sectionPadding: 60
    },
    defaultSections: [
      { id: 's1', type: 'Header', visible: true, content: { logo: 'The Chronicle', link1: 'Essays', link2: 'About', link3: 'Archive', cta: 'Subscribe' } },
      { id: 's2', type: 'Hero', visible: true, content: { headline: 'The Art of Slow Living', subtext: 'Exploring mindfulness, design, and culture in a fast-paced world.', cta1: 'Read Latest', cta2: 'Browse Topics', image: 'https://images.unsplash.com/photo-1444464666168-49b19e88cb43?auto=format&fit=crop&q=80&w=1200' } },
      { id: 's3', type: 'Features', visible: true, content: { headline: 'Recent Essays', f1Title: 'On Architecture', f1Text: 'The quiet beauty of brutalism.', f2Title: 'Culinary Travels', f2Text: 'Finding authenticity in street food.', f3Title: 'Digital Minimalism', f3Text: 'Reclaiming your attention.' } },
      { id: 's4', type: 'About', visible: true, content: { headline: 'About The Chronicle', text: 'An editorial journal for long-form stories—slow, thoughtful, and beautifully designed.', image: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&q=80&w=800' } },
      { id: 's5', type: 'Testimonials', visible: true, content: { headline: 'Reader Notes', t1Text: 'I look forward to every issue. It’s a calm corner of the internet.', t1Author: 'Subscriber', t2Text: 'Thoughtful writing and gorgeous layouts—every time.', t2Author: 'Editor', t3Text: 'The perfect pace for deep reading.', t3Author: 'Designer' } },
      { id: 's6', type: 'CTA', visible: true, content: { headline: 'Get the next essay in your inbox', subtext: 'A short weekly digest. No spam, ever.', buttonText: 'Subscribe' } },
      { id: 's7', type: 'Contact', visible: true, content: { headline: 'Contact the Editorial Team', subtext: 'Pitches, collaborations, and questions welcome.', buttonText: 'Send Message' } },
      { id: 's8', type: 'Footer', visible: true, content: { logo: 'The Chronicle', text: '© 2026 The Chronicle.' } }
    ]
  },
  {
    id: 'shopfront',
    name: 'Shopfront',
    category: 'E-Commerce',
    description: 'Clean, conversion-focused e-commerce layout showcasing products beautifully.',
    thumbnail:
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=800',
    defaultStyles: {
      primaryColor: '#2d6a4f',
      secondaryColor: '#2d2d2d',
      backgroundColor: '#ffffff',
      textColor: '#2d2d2d',
      headingFont: 'DM Serif Display',
      bodyFont: 'Plus Jakarta Sans',
      borderRadius: 16,
      sectionPadding: 80
    },
    defaultSections: [
      { id: 's1', type: 'Header', visible: true, content: { logo: 'Shopfront', link1: 'Featured', link2: 'About', link3: 'Contact', cta: 'Cart (0)' } },
      { id: 's2', type: 'Hero', visible: true, content: { headline: 'The Spring Collection', subtext: 'Sustainable essentials for your everyday wardrobe.', cta1: 'Shop Now', cta2: 'Lookbook', image: 'https://images.unsplash.com/photo-1489987707023-afcb37ea16fd?auto=format&fit=crop&q=80&w=1200' } },
      { id: 's3', type: 'Gallery', visible: true, content: { headline: 'Trending Now', img1: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=800', img2: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&q=80&w=800', img3: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&q=80&w=800' } },
      { id: 's4', type: 'Features', visible: true, content: { headline: 'Why Shopfront', f1Title: 'Sustainable Materials', f1Text: 'Better fabrics, lower impact.', f2Title: 'Fast Shipping', f2Text: 'Tracked delivery worldwide.', f3Title: 'Easy Returns', f3Text: '30-day hassle-free returns.' } },
      { id: 's5', type: 'About', visible: true, content: { headline: 'Made to last', text: 'We design timeless staples with careful sourcing and responsible manufacturing.', image: 'https://images.unsplash.com/photo-1520975682038-bc2e635f9f4c?auto=format&fit=crop&q=80&w=800' } },
      { id: 's6', type: 'Testimonials', visible: true, content: { headline: 'Customers Love It', t1Text: 'Everything fits perfectly and feels premium.', t1Author: 'Verified Buyer', t2Text: 'Shipping was fast and the quality is incredible.', t2Author: 'Verified Buyer', t3Text: 'My new everyday essentials.', t3Author: 'Verified Buyer' } },
      { id: 's7', type: 'CTA', visible: true, content: { headline: 'Get 10% off your first order', subtext: 'Join our list for early access drops and special offers.', buttonText: 'Get the Discount' } },
      { id: 's8', type: 'Contact', visible: true, content: { headline: 'Need help?', subtext: 'Questions about sizing, shipping, or returns? We’re here.', buttonText: 'Send Message' } },
      { id: 's9', type: 'Footer', visible: true, content: { logo: 'Shopfront', text: '© 2026 Shopfront Goods.' } }
    ]
  },
  {
    id: 'saveur',
    name: 'Saveur',
    category: 'Restaurant',
    description: 'Dark, luxurious theme for fine dining establishments with full-screen imagery.',
    thumbnail:
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&q=80&w=800',
    defaultStyles: {
      primaryColor: '#d4a853',
      secondaryColor: '#0a0a0a',
      backgroundColor: '#0a0a0a',
      textColor: '#faf5e4',
      headingFont: 'Cormorant Garamond',
      bodyFont: 'Nunito',
      borderRadius: 0,
      sectionPadding: 100
    },
    defaultSections: [
      { id: 's1', type: 'Header', visible: true, content: { logo: 'Saveur', link1: 'Highlights', link2: 'About', link3: 'Contact', cta: 'Reservations' } },
      { id: 's2', type: 'Hero', visible: true, content: { headline: 'A Culinary Journey', subtext: 'Experience modern gastronomy rooted in traditional techniques.', cta1: 'Book a Table', cta2: 'View Menu', image: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&q=80&w=1200' } },
      { id: 's3', type: 'Features', visible: true, content: { headline: 'Signature Highlights', f1Title: 'Seasonal Tasting', f1Text: 'A rotating chef’s menu.', f2Title: 'Wine Pairings', f2Text: 'Curated by our sommelier.', f3Title: 'Private Dining', f3Text: 'Intimate events, elevated.' } },
      { id: 's4', type: 'About', visible: true, content: { headline: 'The Chef', text: 'Our executive chef brings 20 years of Michelin-starred experience to create dishes that challenge expectations.', image: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&q=80&w=800' } },
      { id: 's5', type: 'Gallery', visible: true, content: { headline: 'Plates & Atmosphere', img1: 'https://images.unsplash.com/photo-1541544181074-e81d1c4b2b7d?auto=format&fit=crop&q=80&w=800', img2: 'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&q=80&w=800', img3: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&q=80&w=800' } },
      { id: 's6', type: 'Testimonials', visible: true, content: { headline: 'Guests Say', t1Text: 'Every course was a surprise—in the best way.', t1Author: 'Guest', t2Text: 'Impeccable service and an unforgettable meal.', t2Author: 'Guest', t3Text: 'The wine pairing is a must.', t3Author: 'Guest' } },
      { id: 's7', type: 'CTA', visible: true, content: { headline: 'Reserve your table', subtext: 'Limited seatings available this week.', buttonText: 'Book Now' } },
      { id: 's8', type: 'Contact', visible: true, content: { headline: 'Contact Saveur', subtext: 'Questions about reservations or events? Reach out anytime.', buttonText: 'Send Message' } },
      { id: 's9', type: 'Footer', visible: true, content: { logo: 'Saveur', text: '© 2026 Saveur Dining.' } }
    ]
  },
  {
    id: 'launchpad',
    name: 'Launchpad',
    category: 'Landing Page',
    description: 'High-converting SaaS layout with energetic colors and clear feature showcases.',
    thumbnail:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800',
    defaultStyles: {
      primaryColor: '#7c3aed',
      secondaryColor: '#1e1b4b',
      backgroundColor: '#ffffff',
      textColor: '#1e1b4b',
      headingFont: 'Sora',
      bodyFont: 'Sora',
      borderRadius: 12,
      sectionPadding: 80
    },
    defaultSections: [
      { id: 's1', type: 'Header', visible: true, content: { logo: 'Launchpad', link1: 'Features', link2: 'Pricing', link3: 'Contact', cta: 'Start Free Trial' } },
      { id: 's2', type: 'Hero', visible: true, content: { headline: 'Build Faster, Scale Better', subtext: 'The all-in-one platform for modern development teams.', cta1: 'Get Started', cta2: 'Watch Demo', image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1200' } },
      { id: 's3', type: 'Features', visible: true, content: { headline: 'Everything you need', f1Title: 'Deploy in Minutes', f1Text: 'Ship with confidence.', f2Title: 'Observability Built-in', f2Text: 'Know what’s happening.', f3Title: 'Team Workflows', f3Text: 'Scale without chaos.' } },
      { id: 's4', type: 'Testimonials', visible: true, content: { headline: 'Teams ship more', t1Text: 'We reduced cycle time by 40% in the first month.', t1Author: 'Engineering Manager', t2Text: 'The best developer experience we’ve used.', t2Author: 'CTO', t3Text: 'Launchpad paid for itself in a week.', t3Author: 'Founder' } },
      { id: 's5', type: 'Pricing', visible: true, content: { headline: 'Simple Pricing', p1Name: 'Starter', p1Price: '$29/mo', p2Name: 'Pro', p2Price: '$99/mo', p3Name: 'Enterprise', p3Price: 'Custom' } },
      { id: 's6', type: 'CTA', visible: true, content: { headline: 'Start building today', subtext: 'No credit card required. Cancel anytime.', buttonText: 'Start Free Trial' } },
      { id: 's7', type: 'Contact', visible: true, content: { headline: 'Talk to Sales', subtext: 'Want a custom plan? Send a message and we’ll reply soon.', buttonText: 'Send Message' } },
      { id: 's8', type: 'Footer', visible: true, content: { logo: 'Launchpad', text: '© 2026 Launchpad Inc.' } }
    ]
  },
  {
    id: 'studio',
    name: 'Studio',
    category: 'Agency',
    description: 'Brutalist-leaning layout with bold typography, perfect for design and ad agencies.',
    thumbnail:
      'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80&w=800',
    defaultStyles: {
      primaryColor: '#c96442',
      secondaryColor: '#111111',
      backgroundColor: '#f5f5f0',
      textColor: '#111111',
      headingFont: 'DM Sans',
      bodyFont: 'DM Sans',
      borderRadius: 0,
      sectionPadding: 120
    },
    defaultSections: [
      { id: 's1', type: 'Header', visible: true, content: { logo: 'STUDIO', link1: 'Work', link2: 'About', link3: 'Contact', cta: 'Start a Project' } },
      { id: 's2', type: 'Hero', visible: true, content: { headline: 'We Make Things Happen.', subtext: 'A digital agency for brands that want to stand out.', cta1: 'Our Work', cta2: 'Our Team', image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=1200' } },
      { id: 's3', type: 'Gallery', visible: true, content: { headline: 'Case Studies', img1: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80&w=800', img2: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=800', img3: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=800' } },
      { id: 's4', type: 'Features', visible: true, content: { headline: 'What we do', f1Title: 'Brand Systems', f1Text: 'Identity, voice, and design systems.', f2Title: 'Web Experiences', f2Text: 'Fast, modern, accessible sites.', f3Title: 'Campaign Creative', f3Text: 'Launches that get attention.' } },
      { id: 's5', type: 'About', visible: true, content: { headline: 'A small team, big output', text: 'We’re senior makers who care about details and outcomes.', image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=800' } },
      { id: 's6', type: 'Testimonials', visible: true, content: { headline: 'Client feedback', t1Text: 'They nailed the brief and elevated the brand.', t1Author: 'Marketing Director', t2Text: 'A joy to work with—clear, fast, and thoughtful.', t2Author: 'Founder', t3Text: 'The site converted better from day one.', t3Author: 'Growth Lead' } },
      { id: 's7', type: 'CTA', visible: true, content: { headline: 'Let’s build your next launch', subtext: 'Tell us your timeline and goals—then we’ll propose the best path.', buttonText: 'Start a Project' } },
      { id: 's8', type: 'Contact', visible: true, content: { headline: 'Contact Studio', subtext: 'Share the basics and we’ll get back quickly.', buttonText: 'Send Message' } },
      { id: 's9', type: 'Footer', visible: true, content: { logo: 'STUDIO', text: '© 2026 Studio Agency.' } }
    ]
  },
  {
    id: 'summit',
    name: 'Summit',
    category: 'Event',
    description: 'High-energy template for conferences and summits, featuring electric colors.',
    thumbnail:
      'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&q=80&w=800',
    defaultStyles: {
      primaryColor: '#0038ff',
      secondaryColor: '#000000',
      backgroundColor: '#ffffff',
      textColor: '#000000',
      headingFont: 'Barlow Condensed',
      bodyFont: 'DM Sans',
      borderRadius: 8,
      sectionPadding: 80
    },
    defaultSections: [
      { id: 's1', type: 'Header', visible: true, content: { logo: 'SUMMIT 26', link1: 'Speakers', link2: 'About', link3: 'Tickets', cta: 'Buy Tickets' } },
      { id: 's2', type: 'Hero', visible: true, content: { headline: 'The Future of Tech is Here', subtext: 'Join 5,000+ attendees for 3 days of inspiration and networking.', cta1: 'Get Passes', cta2: 'View Schedule', image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=1200' } },
      { id: 's3', type: 'Features', visible: true, content: { headline: 'Keynote Speakers', f1Title: 'Jane Doe', f1Text: 'AI Researcher', f2Title: 'John Smith', f2Text: 'Design Lead', f3Title: 'Alice Johnson', f3Text: 'CEO, TechCorp' } },
      { id: 's4', type: 'About', visible: true, content: { headline: 'What is Summit?', text: 'A high-energy conference for builders, designers, and leaders shaping what’s next.', image: 'https://images.unsplash.com/photo-1515165562835-c3b8c3d2c9f9?auto=format&fit=crop&q=80&w=800' } },
      { id: 's5', type: 'Testimonials', visible: true, content: { headline: 'Past attendee quotes', t1Text: 'The best networking I’ve had all year.', t1Author: 'Founder', t2Text: 'Incredible speakers and practical sessions.', t2Author: 'Engineer', t3Text: 'Left with ideas I could apply immediately.', t3Author: 'Product Manager' } },
      { id: 's6', type: 'Pricing', visible: true, content: { headline: 'Tickets', p1Name: 'Early Bird', p1Price: '$199', p2Name: 'General', p2Price: '$299', p3Name: 'VIP', p3Price: '$499' } },
      { id: 's7', type: 'CTA', visible: true, content: { headline: 'See you at Summit', subtext: 'Secure your pass before prices increase.', buttonText: 'Buy Tickets' } },
      { id: 's8', type: 'Contact', visible: true, content: { headline: 'Contact the Summit Team', subtext: 'Sponsorships, press, and support questions welcome.', buttonText: 'Send Message' } },
      { id: 's9', type: 'Footer', visible: true, content: { logo: 'SUMMIT 26', text: '© 2026 Summit Conference.' } }
    ]
  },
  {
    id: 'folio',
    name: 'Folio',
    category: 'Resume',
    description: 'A soft, approachable personal site template for freelancers and consultants.',
    thumbnail:
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&q=80&w=800',
    defaultStyles: {
      primaryColor: '#d97706',
      secondaryColor: '#1c2b1e',
      backgroundColor: '#f0f4f0',
      textColor: '#1c2b1e',
      headingFont: 'Playfair Display',
      bodyFont: 'Work Sans',
      borderRadius: 24,
      sectionPadding: 100
    },
    defaultSections: [
      { id: 's1', type: 'Header', visible: true, content: { logo: 'Alex Doe', link1: 'Experience', link2: 'Projects', link3: 'Contact', cta: 'Hire Me' } },
      { id: 's2', type: 'Hero', visible: true, content: { headline: 'Crafting digital experiences with care.', subtext: 'Independent UX/UI Designer based in New York.', cta1: 'View Resume', cta2: 'Get in Touch', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=1200' } },
      { id: 's3', type: 'About', visible: true, content: { headline: 'My Approach', text: 'I believe in human-centered design that solves real business problems while delighting users.', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=800' } },
      { id: 's4', type: 'Features', visible: true, content: { headline: 'What I bring', f1Title: 'UX Strategy', f1Text: 'Clarity from research to flows.', f2Title: 'UI Systems', f2Text: 'Scalable components and design tokens.', f3Title: 'Prototyping', f3Text: 'Fast iterations to validate ideas.' } },
      { id: 's5', type: 'Gallery', visible: true, content: { headline: 'Selected Projects', img1: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=800', img2: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=800', img3: 'https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&q=80&w=800' } },
      { id: 's6', type: 'Testimonials', visible: true, content: { headline: 'Client notes', t1Text: 'Alex turned ambiguity into a crisp product direction.', t1Author: 'Founder', t2Text: 'The UI system made our team faster overnight.', t2Author: 'Engineering Lead', t3Text: 'Thoughtful, dependable, and high quality.', t3Author: 'PM' } },
      { id: 's7', type: 'CTA', visible: true, content: { headline: 'Let’s work together', subtext: 'Available for select freelance engagements.', buttonText: 'Get in Touch' } },
      { id: 's8', type: 'Contact', visible: true, content: { headline: 'Contact Alex', subtext: 'Send a message with timeline + scope and I’ll reply soon.', buttonText: 'Send Message' } },
      { id: 's9', type: 'Footer', visible: true, content: { logo: 'Alex Doe', text: '© 2026 Alex Doe.' } }
    ]
  }
  ,
  {
    id: 'resume-builder',
    name: 'Resume Builder',
    category: 'Resume',
    description: 'A printable one-page resume template (A4) designed for ATS readability and professional applications.',
    thumbnail:
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=800',
    defaultStyles: {
      primaryColor: '#0f172a',
      secondaryColor: '#334155',
      backgroundColor: '#f3f4f6',
      textColor: '#0f172a',
      headingFont: 'Inter',
      bodyFont: 'Inter',
      borderRadius: 0,
      sectionPadding: 24
    },
    defaultSections: [
      {
        id: 's1',
        type: 'ResumeDocument',
        visible: true,
        content: {
          name: 'Your Name',
          role: 'Senior Frontend Engineer',
          contact: 'you@email.com | +91-00000-00000 | linkedin.com/in/you | github.com/you',
          summary:
            'Results-focused engineer with 6+ years building production web apps. Strong in React, TypeScript, performance optimization, and design systems.',
          skills:
            'React, TypeScript, JavaScript, Next.js, Node.js, REST APIs, SQL, Tailwind, Testing Library, Cypress, Git, CI/CD',
          experience:
            'Senior Frontend Engineer | Acme Technologies | 2022 - Present\n- Led redesign of customer dashboard, improving task completion by 28%.\n- Built shared component library used by 5 product teams.\n- Reduced web bundle size by 34% through code-splitting and performance audits.\n\nFrontend Engineer | Nova Labs | 2019 - 2022\n- Delivered onboarding flows that increased activation by 19%.\n- Implemented analytics instrumentation and A/B testing framework.',
          projects:
            'Templateify (Side Project)\n- Built no-code template builder with export and customization tools.\n- Added AI-assisted editing with user-provided API support.\n\nDesign System Migration\n- Migrated 120+ screens to unified tokens and reusable components.',
          education:
            'B.Tech in Computer Science | XYZ University | 2015 - 2019',
          certifications:
            'Google UX Design Certificate | AWS Cloud Practitioner'
        }
      }
    ]
  }
];
