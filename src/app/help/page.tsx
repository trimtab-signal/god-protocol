'use client';

import Link from 'next/link';

const sections = [
  {
    title: 'Getting Started',
    items: [
      { q: 'What is this app?', a: 'A private, peer-to-peer way for up to 4 people to share missions and stay in sync—no cloud, no accounts.' },
      { q: 'How do I connect?', a: 'Use a Totem (device), scan a QR, or enter a code manually. Once connected, everything stays in sync locally.' },
      { q: 'What are missions?', a: 'Shared tasks. Anyone can create them. Completing missions earns Hz for everyone.' },
      { q: 'What is Hz?', a: 'Hz is your crew’s shared energy score. Complete missions to earn more.' },
    ],
  },
  {
    title: 'Features Guide',
    items: [
      { q: 'Creating missions', a: 'Open Mission Control, hit “Create”, name it, set a reward, and save.' },
      { q: 'Completing missions', a: 'Click a mission and mark it done. Everyone sees the update and earns Hz.' },
      { q: 'Syncing with crew', a: 'Generate a QR, share it, or use Totem/Manual entry. K₄ limit keeps it fast.' },
    ],
  },
  {
    title: 'Concepts',
    items: [
      { q: 'K₄ Topology', a: 'Maximum of 4 peers. Keeps bandwidth low and sync conflict-free.' },
      { q: 'Privacy & Security', a: 'No cloud. Local sync. QR codes expire. Totem/TLS for transport.' },
      { q: 'Offline mode', a: 'Work offline; changes merge automatically when you reconnect.' },
    ],
  },
  {
    title: 'Troubleshooting',
    items: [
      { q: 'Sync not working', a: 'Ensure same LAN, valid QR (expires), and no 5th peer trying to join (K₄ limit).' },
      { q: 'QR expired', a: 'Regenerate after 5 minutes. Share a fresh QR.' },
      { q: 'Can’t connect 5th person', a: 'Design choice: K₄ only. Remove a peer first.' },
    ],
  },
  {
    title: 'FAQ',
    items: [
      { q: 'Is this free?', a: 'Yes.' },
      { q: 'Do I need an account?', a: 'No accounts. Everything is local.' },
      { q: 'Can I use this solo?', a: 'Yes. Missions and Hz still work locally.' },
      { q: 'Where is my data?', a: 'On your device. Sync merges with peers—no central server.' },
    ],
  },
];

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-void text-text-main p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-text-muted">Help Center</p>
            <h1 className="text-3xl font-black">Need help? Start here.</h1>
            <p className="text-sm text-text-muted max-w-2xl">
              Plain-English answers for the essentials. No accounts, no cloud, no tracking.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="px-4 py-2 rounded-lg bg-primary/20 border border-primary/50 text-primary text-sm font-bold hover:bg-primary/30 transition"
          >
            Back to app
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sections.map((section) => (
            <div key={section.title} className="p-4 rounded-xl border border-border-base bg-surface/70 backdrop-blur-md space-y-2">
              <h2 className="text-lg font-bold">{section.title}</h2>
              <div className="space-y-3">
                {section.items.map((item) => (
                  <div key={item.q} className="space-y-1">
                    <p className="text-sm font-semibold">{item.q}</p>
                    <p className="text-xs text-text-muted leading-relaxed">{item.a}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


