import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';

const makeId = () => `s${Date.now()}${Math.floor(Math.random() * 1000)}`;

const PRESETS = [
  {
    group: 'Core',
    items: [
      {
        type: 'Hero',
        title: 'Hero',
        description: 'Big headline, subtext, and CTA buttons.',
        build: () => ({
          id: makeId(),
          type: 'Hero',
          visible: true,
          content: {
            headline: 'A headline that clearly explains value.',
            subtext: 'A short supporting line that adds context and credibility.',
            cta1: 'Get Started',
            cta2: 'Learn More',
            image: ''
          }
        })
      },
      {
        type: 'Features',
        title: 'Features',
        description: 'Three feature cards with titles and text.',
        build: () => ({
          id: makeId(),
          type: 'Features',
          visible: true,
          content: {
            headline: 'Why choose us',
            f1Title: 'Fast Setup',
            f1Text: 'Get started in minutes with a simple workflow.',
            f2Title: 'Modern Design',
            f2Text: 'Clean layouts that look great on every device.',
            f3Title: 'Reliable Support',
            f3Text: 'We help you ship and keep improving.'
          }
        })
      },
      {
        type: 'About',
        title: 'About',
        description: 'Two-column section with text and image.',
        build: () => ({
          id: makeId(),
          type: 'About',
          visible: true,
          content: {
            headline: 'About us',
            text: 'Write a short story about your brand, mission, and what makes you different.',
            image: ''
          }
        })
      },
      {
        type: 'Gallery',
        title: 'Gallery',
        description: 'Three image grid to showcase work/products.',
        build: () => ({
          id: makeId(),
          type: 'Gallery',
          visible: true,
          content: {
            headline: 'Gallery',
            img1: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=800',
            img2: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=800',
            img3: 'https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&q=80&w=800'
          }
        })
      }
    ]
  },
  {
    group: 'Social proof & conversion',
    items: [
      {
        type: 'Testimonials',
        title: 'Testimonials',
        description: 'Three quotes with authors.',
        build: () => ({
          id: makeId(),
          type: 'Testimonials',
          visible: true,
          content: {
            headline: 'What customers say',
            t1Text: '“This made our workflow so much faster.”',
            t1Author: 'Customer A',
            t2Text: '“Beautiful results with minimal effort.”',
            t2Author: 'Customer B',
            t3Text: '“Highly recommend it to anyone.”',
            t3Author: 'Customer C'
          }
        })
      },
      {
        type: 'Pricing',
        title: 'Pricing',
        description: 'Three pricing cards.',
        build: () => ({
          id: makeId(),
          type: 'Pricing',
          visible: true,
          content: {
            headline: 'Pricing',
            p1Name: 'Starter',
            p1Price: '$19/mo',
            p2Name: 'Pro',
            p2Price: '$49/mo',
            p3Name: 'Business',
            p3Price: '$99/mo'
          }
        })
      },
      {
        type: 'CTA',
        title: 'Call to Action',
        description: 'High-contrast CTA band.',
        build: () => ({
          id: makeId(),
          type: 'CTA',
          visible: true,
          content: {
            headline: 'Ready to get started?',
            subtext: 'Join today and build something great.',
            buttonText: 'Start Now'
          }
        })
      },
      {
        type: 'Contact',
        title: 'Contact',
        description: 'Simple contact form section.',
        build: () => ({
          id: makeId(),
          type: 'Contact',
          visible: true,
          content: {
            headline: 'Contact',
            subtext: 'Send a message and we’ll reply soon.',
            buttonText: 'Send Message'
          }
        })
      }
    ]
  },
  {
    group: 'More sections',
    items: [
      {
        type: 'FAQ',
        title: 'FAQ',
        description: 'Common questions & answers.',
        build: () => ({
          id: makeId(),
          type: 'FAQ',
          visible: true,
          content: {
            headline: 'Frequently Asked Questions',
            q1: 'What do I get?',
            a1: 'A production-ready exported website you can deploy.',
            q2: 'Can I customize it?',
            a2: 'Yes—edit content, styles, and custom code.',
            q3: 'Is it mobile friendly?',
            a3: 'Yes—templates are responsive by default.'
          }
        })
      },
      {
        type: 'Stats',
        title: 'Stats',
        description: '3–4 key metrics.',
        build: () => ({
          id: makeId(),
          type: 'Stats',
          visible: true,
          content: {
            headline: 'By the numbers',
            s1Value: '120K+',
            s1Label: 'Users',
            s2Value: '4.9/5',
            s2Label: 'Rating',
            s3Value: '2x',
            s3Label: 'Faster',
            s4Value: '24/7',
            s4Label: 'Support'
          }
        })
      },
      {
        type: 'Team',
        title: 'Team',
        description: 'Show team members.',
        build: () => ({
          id: makeId(),
          type: 'Team',
          visible: true,
          content: {
            headline: 'Meet the team',
            m1Name: 'Alex',
            m1Role: 'Founder',
            m1Img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400',
            m2Name: 'Sam',
            m2Role: 'Design',
            m2Img: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=400',
            m3Name: 'Taylor',
            m3Role: 'Engineering',
            m3Img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400'
          }
        })
      },
      {
        type: 'Blog',
        title: 'Blog',
        description: '3 post cards.',
        build: () => ({
          id: makeId(),
          type: 'Blog',
          visible: true,
          content: {
            headline: 'Latest posts',
            p1Title: 'How we built it',
            p1Text: 'A short write-up about the process and decisions.',
            p2Title: 'Design principles',
            p2Text: 'The thinking behind a clean, readable layout.',
            p3Title: 'Launch checklist',
            p3Text: 'Everything you need before you go live.'
          }
        })
      }
    ]
  }
];

export default function SectionLibraryModal({ isOpen, onClose, onAddSection }) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRESETS;
    return PRESETS.map((g) => ({
      ...g,
      items: g.items.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          i.type.toLowerCase().includes(q)
      )
    })).filter((g) => g.items.length > 0);
  }, [query]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(20,20,19,0.55)',
        backdropFilter: 'blur(6px)',
        zIndex: 2000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          width: 'min(820px, 100%)',
          maxHeight: 'min(80vh, 720px)',
          overflow: 'hidden',
          background: 'var(--ivory)',
          border: '1px solid var(--border-cream)',
          borderRadius: 16,
          boxShadow: 'var(--shadow-card)',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <div
          style={{
            padding: 16,
            borderBottom: '1px solid var(--border-cream)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 16, color: 'var(--near-black)' }}>
              Add a section
            </div>
            <div style={{ fontSize: 12, color: 'var(--olive-gray)' }}>
              Pick a section preset and we’ll add it to your page.
            </div>
          </div>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: 8 }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: 16, borderBottom: '1px solid var(--border-cream)' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: 10, color: 'var(--olive-gray)' }} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sections..."
              style={{
                width: '100%',
                padding: '10px 12px 10px 36px',
                border: '1px solid var(--border-warm)',
                borderRadius: 12,
                background: 'var(--ivory)',
                fontFamily: 'var(--font-sans)',
                fontSize: 13
              }}
            />
          </div>
        </div>

        <div style={{ padding: 16, overflowY: 'auto' }}>
          {filtered.map((group) => (
            <div key={group.group} style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: 'var(--stone-gray)', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 10 }}>
                {group.group}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
                {group.items.map((item) => (
                  <button
                    key={item.title}
                    onClick={() => {
                      onAddSection(item.build());
                      onClose();
                    }}
                    style={{
                      textAlign: 'left',
                      padding: 14,
                      borderRadius: 14,
                      background: 'var(--parchment)',
                      border: '1px solid var(--border-cream)',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--near-black)', marginBottom: 6 }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--olive-gray)', lineHeight: 1.4 }}>
                      {item.description}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', color: 'var(--olive-gray)', padding: 24 }}>
              No sections found.
            </div>
          )}
        </div>

        <div style={{ padding: 16, borderTop: '1px solid var(--border-cream)', display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

