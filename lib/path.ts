/** The path from "maybe" to "sent". Each step has an id that stays the same, because visitors' browsers remember it. */
export type Step = { id: string; what: string; how: string; links?: { href: string; label: string }[] };
export type Stage = { id: string; here: string; title: string; steps: Step[]; ready: string; note?: string; tool?: "debt" | "support" };

export const stages: Stage[] = [
  {
    id: "wondering",
    here: "I’m wondering if this is for me",
    title: "Ask God, and ask yourself",
    steps: [
      { id: "pray-30", what: "Pray every day for a month before you decide anything.", how: "Pick a time and keep it. Write down what you notice, doubts included.", links: [{ href: "/pray", label: "Pray for a different nation each day" }] },
      { id: "why", what: "Write down why you’d go, in two sentences.", how: "Be honest about mixed reasons, such as adventure, guilt or getting away from something. They don’t rule you out, but you need to know they’re there." },
      { id: "acts", what: "Read Acts 13 and 14 in one sitting.", how: "Look for who hears the call, who sends, how hard it gets, and what they do when they come home." },
      { id: "meet", what: "Talk to a missionary, or someone who used to be one.", how: "Ask what an ordinary Tuesday is like. Then ask what they wish they’d known." },
    ],
    ready: "you can say why you’d go, and a month of prayer hasn’t talked you out of it.",
  },
  {
    id: "church",
    here: "I’m ready to tell my church",
    title: "Bring your church in",
    steps: [
      { id: "pastor", what: "Ask a pastor or elder for an hour.", how: "Bring your two sentences. Ask, “Do you see this in me? What would you want to see before you’d send me?”", links: [{ href: "/become-a-missionary#questions", label: "Five things to talk over" }] },
      { id: "worries", what: "Ask three people who know you well what worries them.", how: "Choose people who will tell you the truth. Listen without defending yourself, and thank them." },
      { id: "serve", what: "Serve somewhere every week.", how: "Pick something ordinary that nobody will praise you for. Most of the work you’d do elsewhere starts here." },
      { id: "plan", what: "Agree on what happens next.", how: "With a leader, write down what to work on, who will walk with you, and the date you’ll talk again." },
    ],
    ready: "your leaders know, and someone from your church is walking with you.",
    note: "If they say “not yet,” ask what they’d need to see and when you can talk again. If they say no, ask why, and take it seriously.",
  },
  {
    id: "home",
    here: "My church is with me. How do I get ready?",
    title: "Start where you live",
    steps: [
      { id: "friend", what: "Make a friend from another country.", how: "Students, refugees and neighbors from abroad often have few local friends. Share meals, learn some of their language, and care about them whether or not they come to faith.", links: [{ href: "/bible-in-any-language", label: "Find the Bible in their language" }] },
      { id: "gospel", what: "Learn to explain the good news in plain words.", how: "Practice on a friend until you can do it without church words. Then ask someone who doesn’t believe whether they’d like to hear it.", links: [{ href: "/good-news", label: "The good news" }] },
      { id: "heal", what: "Get help now with what still hurts.", how: "Grief, a strained marriage, an addiction or old wounds can get heavier under stress. Talk with a pastor or a counselor before you go. It’s a sign of wisdom, not a mark against you." },
      { id: "course", what: "Take a course on missions.", how: "Go with someone from your church if you can.", links: [{ href: "https://www.perspectives.org/", label: "Perspectives" }] },
    ],
    ready: "you’re already doing at home some of what you hope to do there.",
  },
  {
    id: "debt",
    here: "Money or student loans are holding me back",
    title: "Clear the money hurdles",
    steps: [
      { id: "list-debts", what: "List every debt, its interest rate and its monthly payment.", how: "The calculator on this page shows how long each will take. A larger payment shortens it more than most people expect." },
      { id: "ask-debt", what: "Ask organizations about their debt rules now.", how: "Some limit how much you can owe or pay each month, and the limits differ. Some let you raise money toward your loans. Don’t rule yourself out before you’ve asked.", links: [{ href: "https://www.christianitytoday.com/2020/04/rising-student-debt-missions", label: "How some agencies handled debt in 2020" }] },
      { id: "debt-help", what: "Look into help with student loans.", how: "The GO Fund pays off student debt for missionaries it approves. MedSend helps healthcare workers from the US with education debt.", links: [{ href: "https://thegofund.com/", label: "The GO Fund" }, { href: "https://medsend.org/", label: "MedSend" }] },
      { id: "less", what: "Live on less for three months.", how: "Put the difference toward debt. You’ll also find out what you can do without." },
    ],
    ready: "you have a plan and a date, even if the debt isn’t gone yet.",
    note: "No debt? Skip this one.",
    tool: "debt",
  },
  {
    id: "organization",
    here: "I need to choose an organization",
    title: "Find people to go with",
    steps: [
      { id: "three", what: "Pick three organizations to talk to.", how: "Ask your church whom it trusts. If you have a country in mind, its page here lists places to start.", links: [{ href: "/pray#all", label: "Choose a country" }, { href: "https://missionexus.org/", label: "Missio Nexus, a network of agencies" }] },
      { id: "twelve", what: "Ask all three the same twelve questions.", how: "Write the answers side by side. Notice who welcomes hard questions and who avoids them.", links: [{ href: "/become-a-missionary#ask", label: "The twelve questions" }] },
      { id: "left", what: "Speak to someone who left.", how: "Ask how they were treated when things went wrong. An organization that won’t put you in touch has told you something." },
      { id: "decide", what: "Decide with your church and your family.", how: "Let your church leaders talk to the organization themselves. If you’re married, both of you need to want this." },
    ],
    ready: "an organization and your church have both said yes, and they’ve spoken to each other.",
  },
  {
    id: "support",
    here: "I’m raising support",
    title: "Build your team of senders",
    steps: [
      { id: "number", what: "Get the full amount in writing.", how: "Ask what it covers: living costs, health insurance, retirement, school, travel, taxes and the organization’s share. Ask for one-time costs separately." },
      { id: "names", what: "Write down everyone you know.", how: "Include old classmates, former coworkers and relatives. Don’t decide for them who can give or who would care." },
      { id: "ask", what: "Meet people face to face, and ask plainly.", how: "Tell them what you’ll be doing and why. Then say, “Would you think about giving this much each month?” Stop talking, and let them answer. A no is not a verdict on you." },
      { id: "learn-support", what: "Get trained to do this.", how: "Ask your organization what training it gives. Two books missionaries often use are The God Ask by Steve Shadrach and Funding Your Ministry by Scott Morton.", links: [{ href: "https://stewardship.org.uk/event-series/support-raising-training", label: "Stewardship’s training, in the UK" }] },
      { id: "team", what: "Form your care team before you leave.", how: "Money keeps you there. People keep you well. Ask five or six from your church to commit to your whole first term.", links: [{ href: "/care-team", label: "The care team kit" }] },
    ],
    ready: "you have the full amount promised, and a care team that has already met.",
    tool: "support",
  },
  {
    id: "leaving",
    here: "I’m getting ready to leave",
    title: "Leave well",
    steps: [
      { id: "train", what: "Take training before you go, and don’t skip it to save time.", how: "Look for training in language learning, living in another culture, stress and conflict. If you have children, look for training that includes them.", links: [{ href: "https://www.mti.org/", label: "Mission Training International" }] },
      { id: "goodbyes", what: "Say your goodbyes on purpose.", how: "Thank people. Make peace where you can. Let children say goodbye to friends, places and pets, and let them be sad about it." },
      { id: "papers", what: "Put your papers in order.", how: "Check passports, visas, wills, power of attorney, taxes, prescriptions, vaccinations and medical records. See a doctor and a dentist. Leave copies with someone you trust." },
      { id: "safety", what: "Write a safety plan with your organization and church.", how: "Agree on who calls whom, what would make you leave, and what may be said about you online.", links: [{ href: "/for-churches#safety", label: "Before anyone posts about you" }] },
      { id: "sent", what: "Ask your church to pray over you and send you.", how: "“Then, when they had fasted and prayed and laid their hands on them, they sent them away.” Acts 13:3" },
    ],
    ready: "you’ve said goodbye, and your church has sent you.",
  },
  {
    id: "first-year",
    here: "I’m in my first year",
    title: "Get through the first year",
    steps: [
      { id: "language", what: "Make language and friendships your main work.", how: "It will feel slow, and you may feel useless. This is the work. Learn from local Christians first, and go at their pace." },
      { id: "rest", what: "Keep one day of rest each week.", how: "Guard it, even when the needs around you don’t stop. Jesus told his tired disciples to come away and rest awhile." },
      { id: "honest", what: "Tell someone how you really are, every month.", how: "Tell your team leader and one person at home. Don’t save the hard news for when it’s over." },
      { id: "conflict", what: "Deal with conflict while it’s small.", how: "Go to the person soon, and in private. If that doesn’t work, ask someone you both trust to help. Conflict with teammates is one of the common reasons people leave." },
      { id: "help", what: "Find out where you’d get help before you need it.", how: "Save the contact details for your organization’s care staff and a counselor who works with missionaries.", links: [{ href: "/care-team#help", label: "Care for missionaries" }] },
      { id: "bad-day", what: "Don’t decide to quit on your worst day.", how: "Rest first. Then talk it through with your church and your leader. Leaving can be the right choice, and it isn’t failure. If you’re in danger or someone is harming you, get out first and talk later." },
    ],
    ready: "you have friends there, some of the language, and people who know how you’re doing.",
  },
];

export const allSteps = stages.flatMap((stage, at) => stage.steps.map((step) => ({ step, at })));

/** The first step not yet done, from the stage the visitor chose. Steps put off come back when nothing else is left. */
export function nextStep(from: number, done: readonly string[], later: readonly string[] = []) {
  const open = allSteps.filter(({ step, at }) => at >= from && !done.includes(step.id));
  return open.find(({ step }) => !later.includes(step.id)) ?? open[0] ?? null;
}

/** Months to pay off a debt, or null when the payment never catches up with the interest. */
export function monthsToPayOff(balance: number, yearlyRate: number, payment: number): number | null {
  if (balance <= 0) return 0;
  const rate = yearlyRate / 100 / 12;
  if (payment <= balance * rate || payment <= 0) return null;
  if (rate === 0) return Math.ceil(balance / payment);
  return Math.ceil(Number((-Math.log(1 - (balance * rate) / payment) / Math.log(1 + rate)).toFixed(6)));
}

export function supportNeeded(need: number, promised: number, usualGift: number) {
  const short = Math.max(0, need - promised);
  return { short, people: usualGift > 0 ? Math.ceil(short / usualGift) : null };
}
