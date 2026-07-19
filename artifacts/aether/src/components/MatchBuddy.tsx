import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ── Data ──────────────────────────────────────────────────────────────────
const MATCH_INFO = {
  home: { name: 'Spain', flag: '🇪🇸', record: 'W8 D1 L1' },
  away: { name: 'England', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', record: 'W6 D2 L2' },
  competition: "UEFA Women's Nations League",
  kickoff: 'Today · 20:00 CET',
  venue: 'Estadio de La Cartuja, Seville',
  why: 'A clash of two European giants — Spain chasing a perfect record, England needing a win to stay in contention. Both teams have met six times in major competitions. The result tonight reshapes the entire group.',
};

const PLAYERS = {
  spain: [
    { name: 'Alexia Putellas', position: 'Midfielder', number: '11', fact: 'Back-to-back Ballon d\'Or winner. Sees space before it exists.', achievement: '2× Ballon d\'Or' },
    { name: 'Aitana Bonmatí', position: 'Midfielder', number: '8', fact: 'The engine. She covers more ground than anyone and still has energy to finish.', achievement: 'UEFA Player of the Year' },
    { name: 'Jennifer Hermoso', position: 'Forward', number: '10', fact: '25 goals in her last 30 internationals. Defenders cannot predict her movement.', achievement: '85 international goals' },
  ],
  england: [
    { name: 'Lauren Hemp', position: 'Winger', number: '11', fact: 'The fastest player on the pitch. She can change a match in three seconds.', achievement: 'PFA Women\'s Player of the Year' },
    { name: 'Keira Walsh', position: 'Midfielder', number: '4', fact: 'The conductor. Every England attack begins with a Walsh pass.', achievement: 'World Cup 2023 Best XI' },
    { name: 'Mary Earps', position: 'Goalkeeper', number: '1', fact: 'Commands her box like a general. Her positioning prevents shots that never come.', achievement: 'Best FIFA Women\'s Goalkeeper' },
  ],
};

const QA_PAIRS: Record<string, string> = {
  'what is offside': 'Offside is when an attacking player is closer to the goal line than both the ball and the second-to-last defender when the ball is played to them. Imagine an invisible line drawn across the pitch — if your body (except arms and hands) is ahead of that line when your teammate passes, you\'re offside.',
  'what is var': 'VAR stands for Video Assistant Referee. A team of officials watches multiple camera angles in real-time to check for four types of mistakes: goals, penalty decisions, red cards, and mistaken identity. They only intervene when there\'s a "clear and obvious error."',
  'why was that a yellow card': 'Yellow cards are given for unsporting behaviour — which includes deliberate fouls, time-wasting, diving, or persistent rule-breaking. Think of it as a formal warning. Two yellows in one match equals a red card and immediate dismissal.',
  'who is the best player': 'AETHER\'s AI rates Alexia Putellas as the highest-impact player on the pitch tonight — not because of goals, but because her positioning creates space for every Spanish attack. Aitana Bonmatí is a close second for the same reason.',
  'explain var simply': 'VAR is like having a slow-motion replay official. When a referee makes a big decision (goal, penalty, red card), a team in a video room checks the footage. If they spot a clear mistake, they tell the referee to look at a pitchside screen and reconsider.',
  'what is pressing': 'Pressing means chasing the opponent as soon as they get the ball, giving them no time to think. Teams press in coordinated patterns — like a trap. Spain\'s press tonight is particularly high-intensity, forcing England into mistakes in their own half.',
  'what does possession mean': 'Possession is the percentage of time each team controls the ball. High possession (60%+) usually means a team is dictating the tempo — but it doesn\'t guarantee goals. Spain have 65% possession tonight but England\'s counter-attacks are their biggest threat.',
  'default': 'AETHER is analyzing that question in real-time. Based on the match context: Spain are currently dominating possession while England look for counter-attacking opportunities. The AI sees this as a tactical battle of patience vs pace.',
};

const WATCH_ALONG = [
  { time: '12\'', type: 'tactical', text: 'Spain are intentionally slowing the tempo to keep possession. They\'re waiting for England\'s press to open gaps behind their midfield line.' },
  { time: '23\'', type: 'insight', text: 'Aitana Bonmatí keeps drifting into the right half-space. This isn\'t accidental — she\'s pulling Keira Walsh out of position to create space for Putellas.' },
  { time: '35\'', type: 'alert', text: 'England just shifted to a higher defensive line. This is a gamble — it compresses Spain\'s space but creates 40 metres of room if they lose the ball.' },
  { time: '41\'', type: 'tactical', text: 'Spain\'s pressing triggers have changed. They now press only when the ball reaches the England fullbacks, saving energy for the second half.' },
  { time: '67\'', type: 'insight', text: 'The substitution changes everything. England\'s new forward creates width that didn\'t exist before — Spain\'s shape must now adapt.' },
  { time: '78\'', type: 'alert', text: 'AETHER detects momentum shift. Spain have made 3 defensive errors in 8 minutes — their energy is dropping. England sense this and are pressing higher.' },
  { time: '84\'', type: 'insight', text: 'Lauren Hemp is now staying closer to the center. This is a deliberate late-game change — she\'s giving up width to help with crossing from the right.' },
];

// ── Sections ──────────────────────────────────────────────────────────────
type Section = 'match' | 'teams' | 'ask' | 'watch';

const NAV_ITEMS: { id: Section; label: string; sub: string }[] = [
  { id: 'match', label: "Today's Match", sub: 'Preview' },
  { id: 'teams', label: 'Team Explorer', sub: 'Players' },
  { id: 'ask', label: 'Ask Anything', sub: 'AI Chat' },
  { id: 'watch', label: 'Watch Along', sub: 'Commentary' },
];

// ── Main component ────────────────────────────────────────────────────────
export function MatchBuddy() {
  const [section, setSection] = useState<Section>('match');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="absolute inset-0 z-30 bg-[#221C2E] flex flex-col overflow-hidden pt-[88px]"
    >
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] opacity-10"
          style={{ background: 'radial-gradient(ellipse, #8B6BA8 0%, transparent 70%)' }} />
      </div>

      {/* Inner nav */}
      <div className="relative z-10 flex gap-0 border-b border-[#3D3545] px-8 md:px-12 pt-6">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => setSection(item.id)}
            className={`flex flex-col items-center px-6 py-3 border-b-2 transition-all duration-400 ${
              section === item.id
                ? 'border-[#C9B8E8] text-[#F5F0E8]'
                : 'border-transparent text-[#3D3545] hover:text-[#C9B8E8]/60 hover:border-[#3D3545]'
            }`}
          >
            <span className="text-[10px] tracking-[0.25em] uppercase font-sans">{item.label}</span>
            <span className="text-[7px] tracking-[0.2em] text-[#8B6BA8] mt-0.5">{item.sub}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto relative z-10">
        <AnimatePresence mode="wait">
          {section === 'match' && <MatchSection key="match" />}
          {section === 'teams' && <TeamsSection key="teams" />}
          {section === 'ask' && <AskSection key="ask" />}
          {section === 'watch' && <WatchSection key="watch" />}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// ── Today's Match ──────────────────────────────────────────────────────────
function MatchSection() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.4 }}
      className="p-8 md:p-12 max-w-4xl mx-auto"
    >
      {/* Hero match card */}
      <div className="relative p-8 md:p-12 rounded-3xl border border-[#3D3545] bg-[#15121c]/60 backdrop-blur-xl mb-8 overflow-hidden">
        <div className="absolute inset-0 opacity-5"
          style={{ background: 'radial-gradient(ellipse at center, #C9B8E8 0%, transparent 70%)' }} />
        <div className="relative flex items-center justify-between">
          {/* Home */}
          <div className="flex flex-col items-center gap-3">
            <span className="text-6xl md:text-8xl">{MATCH_INFO.home.flag}</span>
            <h2 className="text-2xl md:text-3xl font-serif text-[#F5F0E8] tracking-wide">{MATCH_INFO.home.name}</h2>
            <span className="text-[9px] text-[#8B6BA8] tracking-[0.3em] uppercase">{MATCH_INFO.home.record}</span>
          </div>

          {/* VS */}
          <div className="flex flex-col items-center gap-2">
            <span className="text-[11px] text-[#8B6BA8] tracking-[0.4em] uppercase">{MATCH_INFO.competition}</span>
            <span className="text-4xl font-serif text-[#3D3545]">vs</span>
            <span className="text-[11px] text-[#C9B8E8] tracking-[0.3em]">{MATCH_INFO.kickoff}</span>
          </div>

          {/* Away */}
          <div className="flex flex-col items-center gap-3">
            <span className="text-6xl md:text-8xl">{MATCH_INFO.away.flag}</span>
            <h2 className="text-2xl md:text-3xl font-serif text-[#F5F0E8] tracking-wide">{MATCH_INFO.away.name}</h2>
            <span className="text-[9px] text-[#8B6BA8] tracking-[0.3em] uppercase">{MATCH_INFO.away.record}</span>
          </div>
        </div>
      </div>

      {/* Why this match matters */}
      <div className="p-8 rounded-2xl border border-[#C9B8E8]/15 bg-[#15121c]/40 backdrop-blur-md mb-6">
        <p className="text-[9px] text-[#C9B8E8] tracking-[0.4em] uppercase mb-4">Why This Match Matters</p>
        <p className="text-[15px] font-sans text-[#F5F0E8]/80 leading-relaxed">{MATCH_INFO.why}</p>
      </div>

      {/* Venue */}
      <div className="flex items-center gap-3 px-6 py-4 rounded-xl border border-[#3D3545]">
        <span className="text-[#8B6BA8]">📍</span>
        <span className="text-[11px] font-sans text-[#C9B8E8]/60 tracking-wide">{MATCH_INFO.venue}</span>
      </div>
    </motion.div>
  );
}

// ── Team Explorer ──────────────────────────────────────────────────────────
function TeamsSection() {
  const [tab, setTab] = useState<'spain' | 'england'>('spain');

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.4 }}
      className="p-8 md:p-12 max-w-4xl mx-auto"
    >
      <div className="flex gap-2 mb-8">
        {(['spain', 'england'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-6 py-2 rounded-full text-[10px] uppercase tracking-[0.3em] transition-all duration-400 ${
              tab === t
                ? 'bg-[#C9B8E8] text-[#15121c] font-bold'
                : 'border border-[#3D3545] text-[#C9B8E8]/40 hover:text-[#C9B8E8]'
            }`}
          >
            {t === 'spain' ? `🇪🇸 Spain` : `🏴󠁧󠁢󠁥󠁮󠁧󠁿 England`}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <AnimatePresence mode="wait">
          {PLAYERS[tab].map((player, i) => (
            <motion.div
              key={player.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="p-6 rounded-2xl border border-[#3D3545] hover:border-[#C9B8E8]/30 bg-[#15121c]/50 backdrop-blur-md transition-all duration-400 group"
            >
              <div className="flex items-start justify-between mb-4">
                <span className="text-4xl font-serif text-[#3D3545] group-hover:text-[#C9B8E8]/20 transition-colors">
                  {player.number}
                </span>
                <span className="text-[8px] text-[#8B6BA8] tracking-[0.3em] uppercase">{player.position}</span>
              </div>
              <h3 className="text-lg font-serif text-[#F5F0E8] mb-1">{player.name}</h3>
              <p className="text-[10px] text-[#C9B8E8]/50 mb-4 leading-relaxed">{player.fact}</p>
              <div className="pt-4 border-t border-[#3D3545]">
                <span className="text-[8px] text-[#D4A5B5] tracking-[0.3em] uppercase">🏆 {player.achievement}</span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// ── Ask Anything ───────────────────────────────────────────────────────────
interface Message {
  role: 'user' | 'ai';
  text: string;
}

const EXAMPLE_QS = [
  'What is offside?',
  'What is VAR?',
  'Why was that a yellow card?',
  'Who is the best player?',
  'What is pressing?',
  'What does possession mean?',
];

function AskSection() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', text: 'Ask me anything about football — rules, tactics, players, or what\'s happening in the match right now.' },
  ]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinking]);

  const answer = (q: string) => {
    const key = q.toLowerCase().trim();
    let response = QA_PAIRS['default'];
    for (const [phrase, ans] of Object.entries(QA_PAIRS)) {
      if (phrase !== 'default' && key.includes(phrase)) {
        response = ans;
        break;
      }
    }
    return response;
  };

  const send = (q: string) => {
    if (!q.trim() || thinking) return;
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setInput('');
    setThinking(true);
    setTimeout(() => {
      setThinking(false);
      setMessages((m) => [...m, { role: 'ai', text: answer(q) }]);
    }, 900 + Math.random() * 600);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col h-full max-w-3xl mx-auto p-8 md:p-12"
      style={{ minHeight: 'calc(100vh - 130px)' }}
    >
      {/* Example questions */}
      <div className="flex flex-wrap gap-2 mb-6">
        {EXAMPLE_QS.map((q) => (
          <button
            key={q}
            onClick={() => send(q)}
            className="px-4 py-1.5 rounded-full border border-[#3D3545] text-[10px] text-[#C9B8E8]/60 tracking-wide hover:border-[#C9B8E8]/40 hover:text-[#C9B8E8] transition-all duration-300"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-6">
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] px-5 py-3.5 rounded-2xl text-[13px] font-sans leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-[#C9B8E8]/15 text-[#F5F0E8] rounded-br-md'
                  : 'bg-[#15121c]/60 backdrop-blur-md border border-[#3D3545] text-[#C9B8E8]/80 rounded-bl-md'
              }`}
            >
              {msg.role === 'ai' && (
                <span className="block text-[8px] text-[#8B6BA8] tracking-[0.3em] uppercase mb-2">AETHER AI</span>
              )}
              {msg.text}
            </div>
          </motion.div>
        ))}

        {thinking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="px-5 py-3.5 rounded-2xl rounded-bl-md bg-[#15121c]/60 backdrop-blur-md border border-[#3D3545]">
              <div className="flex gap-1.5 items-center h-4">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-[#8B6BA8]"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex gap-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send(input)}
          placeholder="Ask anything about football..."
          className="flex-1 px-5 py-3.5 rounded-full bg-[#15121c]/60 backdrop-blur-md border border-[#3D3545] text-[13px] text-[#F5F0E8] placeholder-[#3D3545] outline-none focus:border-[#C9B8E8]/40 transition-colors"
        />
        <button
          onClick={() => send(input)}
          disabled={!input.trim() || thinking}
          className="px-6 py-3 rounded-full bg-[#C9B8E8]/10 border border-[#C9B8E8]/30 text-[10px] text-[#C9B8E8] tracking-[0.2em] uppercase hover:bg-[#C9B8E8]/20 transition-all disabled:opacity-30"
        >
          Ask
        </button>
      </div>
    </motion.div>
  );
}

// ── Watch Along ────────────────────────────────────────────────────────────
function WatchSection() {
  const typeColor: Record<string, string> = {
    tactical: '#C9B8E8',
    insight: '#D4A5B5',
    alert: '#F5F0E8',
  };
  const typeLabel: Record<string, string> = {
    tactical: 'Tactical',
    insight: 'AI Insight',
    alert: 'Key Moment',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.4 }}
      className="p-8 md:p-12 max-w-3xl mx-auto"
    >
      <div className="mb-8">
        <h2 className="text-2xl font-serif text-[#F5F0E8] mb-2">Live Intelligence Feed</h2>
        <p className="text-[12px] text-[#C9B8E8]/50 leading-relaxed">
          AETHER explains what's happening on the pitch in plain language — not commentary, but understanding.
        </p>
      </div>

      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-12 top-0 bottom-0 w-px bg-[#3D3545]" />

        <div className="space-y-6">
          {WATCH_ALONG.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="flex gap-6 items-start"
            >
              {/* Time */}
              <div className="w-16 flex-shrink-0 flex flex-col items-end">
                <span className="text-[11px] font-serif text-[#8B6BA8]">{item.time}</span>
              </div>

              {/* Dot */}
              <div
                className="w-2 h-2 rounded-full flex-shrink-0 mt-1.5 relative z-10"
                style={{ background: typeColor[item.type] }}
              />

              {/* Content */}
              <div className="flex-1 pb-2">
                <span
                  className="text-[7px] tracking-[0.35em] uppercase mb-2 block"
                  style={{ color: typeColor[item.type] }}
                >
                  {typeLabel[item.type]}
                </span>
                <p className="text-[13px] font-sans text-[#F5F0E8]/75 leading-relaxed">{item.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
