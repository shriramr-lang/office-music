/* ---------- The leaders: from "Plum virtual office: meet the leaders" (Dec 21, 2026) ----------
   Each speaks in their own voice. Team sizes and HR-system headcounts are left out (internal until
   cleared), and so are the claim-speed figures the doc says still disagree. None of this is a quote
   yet: each leader should read theirs before it goes live. */
const LEADERS = [
  { name: "Abhishek Poddar", cta: ["About Plum", "https://www.plumhq.com/about"], title: "Co-founder and CEO", room: "Manager cabin", he: true,
    say: [
      "Saurabh and I started Plum in 2020 with one idea: health insurance should actually work when someone needs it.",
      "Everything here is built around that moment, the claim.",
    ],
    ask: [
      ["Why the claim?", "It's the moment that matters. Every HR head we spoke to before we started ended up there."],
      ["What's next?", "Making benefits effortless for HR teams, and covering millions more people."],
    ] },
  { name: "Saurabh Arora", cta: ["See what we've shipped", "https://www.plumhq.com/releases"], title: "Co-founder and CTO", zone: "Engineering, Product & Design", pod: [900, 760], he: true,
    say: [
      "My team takes the forms, couriers and follow-up calls out of insurance and turns them into a few taps in the app.",
      "Most claims now go through without anyone touching them.",
    ],
    ask: [
      ["How does that work?", "You file in the app, our checks read the bills, and a clean claim goes straight to the insurer."],
      ["Is my data safe?", "Yes. We're audited for ISO 27001 and SOC 2 Type II."],
    ] },
  { name: "Debankur Biswas", cta: ["How support works", "https://www.plumhq.com/support"], title: "COO", zone: "CS", pod: [828, 470], he: true,
    say: [
      "My team is there when something goes wrong: claims, the helpline, and keeping everyone's cover up to date.",
      "If an insurer turns a claim down, we don't just pass on the news. We contest it.",
    ],
    ask: [
      ["Cashless or reimbursement?", "Cashless means the hospital bills the insurer. Reimbursement means you pay first and claim it back."],
      ["What if I call at 3 am?", "Someone answers. The helpline runs 24x7."],
    ] },
  { name: "Avik Bhandari", cta: ["Read customer stories", "https://www.plumhq.com/case-study"], title: "Chief Customer Officer", zone: "Account managers", pod: [955, 535], he: true,
    say: [
      "Group insurance renews every year, so every year our customers decide again whether to stay.",
      "My team looks after them all year so that's an easy decision.",
    ],
    ask: [
      ["Who do I call if something goes wrong?", "Your account manager. Every customer has one on my team."],
    ] },
  { name: "Akshay Golechha", cta: ["Book a demo", "https://www.plumhq.com/book-a-demo"], nick: "AG", title: "Chief Business Officer", zone: "Sales", pod: [935, 185], he: true,
    say: [
      "My team talks to companies buying health insurance for their people for the first time.",
      "So the first call isn't a pitch. It's closer to a consultation.",
    ],
    ask: [] },
  { name: "Chaitaanya Pravin", cta: ["Get a quote", "https://www.plumhq.com/get-quote"], nick: "CP", title: "VP, Rollover Sales", zone: "Sales", pod: [715, 185], he: true,
    say: [
      "My customers already have insurance. We look at the policy they have and show them, like for like, what moving to Plum would look like.",
    ],
    ask: [
      ["How is that different from AG's team?", "One question: do you have cover today? If not, you talk to AG's team. If you do, you talk to us."],
    ] },
  { name: "Sarthak Sinha", cta: ["Plum for enterprises", "https://www.plumhq.com/enterprise-solution"], title: "Senior Director, Enterprise Sales", zone: "Sales", pod: [935, 247], he: true,
    say: [
      "We work with Plum's largest customers: big employers and global companies with teams in India.",
      "Once people have cover, it isn't something you switch off in a tight year.",
    ],
    ask: [
      ["Can Plum connect to our HR system?", "Yes. It links to the major ones, so who's covered updates every day."],
    ] },
  { name: "Atul Mishra", cta: ["Explore Plum Personal", "https://www.plumhq.com/personal"], title: "SVP, Personal Insurance", zone: "Plum Personal", pod: [520, 595], he: true,
    say: [
      "Health cover from work stays behind when you change jobs. My team builds insurance that's yours.",
      "No spam and no pushy selling: compare plans and buy in the app, or talk to an advisor.",
    ],
    ask: [
      ["Why would I need more than my company's cover?", "Because work cover ends when the job does. A personal policy comes with you."],
      ["What's a super top-up?", "Extra cover that sits on top of your group policy."],
    ] },
  { name: "Arun Veetil", cta: ["Explore business insurance", "https://www.plumhq.com/business"], title: "Director, Business Insurance", zone: "Plum Business", pod: [815, 265], he: true,
    say: [
      "Most of Plum looks after people. My team looks after the company itself.",
      "Getting hacked, being sued, a client saying your work cost them money: those are the risks we insure.",
    ],
    ask: [
      ["What's D&O?", "Directors and officers cover. It protects the people running a company if they're sued over their decisions."],
      ["Who buys it?", "Mostly founders of startups and growing companies."],
    ] },
  { name: "Aditya Bagarka", cta: ["Partner with us", "https://www.plumhq.com/partner-with-us"], title: "Chief Commercial Officer", zone: "Insurance Partnerships", pod: [935, 436], he: true,
    say: [
      "Plum isn't the insurance company. We're a licensed broker, and I look after our relationships with the insurers.",
      "We favour insurers whose systems connect straight to ours, so claims move without anyone retyping them.",
    ],
    ask: [
      ["Broker or insurer: what's the difference?", "The insurer carries the risk and pays the claim. We help you choose the cover and look after your people's claims."],
    ] },
  { name: "Prayat Shah", cta: ["Explore Plum Care", "https://www.plumhq.com/plum-care"], title: "VP, Healthcare & Wellness", zone: "Health & Wellness", pod: [790, 662], he: true,
    say: [
      "Insurance pays once you're already sick. My team works on staying well: doctors on call, checkups and therapy.",
    ],
    ask: [
      ["Can I just text a doctor?", "Yes. Chat with a GP in the app, no booking needed."],
      ["What if it's an emergency?", "One tap in the app books an ambulance."],
    ] },
  { name: "Ashish Khandelwal", cta: ["See the HR dashboard", "https://www.plumhq.com/admin-experience"], title: "VP, Product", zone: "Engineering, Product & Design", pod: [900, 760], he: true,
    say: [
      "Here, product managers don't just write specs. They build and ship features themselves, with AI doing much of the coding.",
    ],
    ask: [
      ["What changes when PMs ship?", "The person who understood the problem is the one who builds the fix."],
    ] },
  { name: "Shreyas Achar", cta: ["Reports and guides", "https://www.plumhq.com/resources"], title: "CMO", zone: "Marketing", pod: [935, 670], he: true,
    say: [
      "My team tells Plum's story, and a lot of it starts with research into what good employee benefits in India should look like.",
    ],
    ask: [
      ["Why lead with research?", "It gives people something worth reading, and it's how many conversations with HR leaders begin."],
    ] },
  { name: "Priya Sunil Srinivasan", cta: ["Careers at Plum", "https://www.plumhq.com/careers"], title: "SVP, People Success", room: "HR cabin", he: false,
    say: [
      "I look after the people who build Plum.",
      "Everyone gets a career conversation every April, a learning budget that grows the longer they stay, and a team offsite.",
    ],
    ask: [
      ["Do great individual contributors have to become managers?", "No. Your best builders shouldn't be pushed into managing people."],
    ] },
];
