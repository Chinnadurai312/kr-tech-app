/**
 * Starting content, used by `npm run seed` and by demo mode.
 * Values in [brackets] are placeholders: replace them in /admin/settings.
 * Nothing here claims a client, a result or a figure, because none has been confirmed.
 */
const LIVE = "2026-12-01T09:00:00.000Z";

const id = (group: number, n: number) =>
  `00000000-0000-4000-8000-${String(group).padStart(4, "0")}${String(n).padStart(8, "0")}`;
const live = { status: "published", published_at: LIVE, updated_at: LIVE };
const draft = { status: "draft", published_at: null, updated_at: LIVE };
const seo = { seo_title: null, seo_description: null };

const service = (
  n: number,
  category_slug: string,
  slug: string,
  title: string,
  summary: string,
  highlights: string[],
  body: string,
) => ({ id: id(2, n), slug, title, category_slug, summary, highlights, body, sort_order: n, ...live, ...seo });

const industry = (n: number, slug: string, title: string, summary: string, highlights: string[], body: string) => ({
  id: id(3, n), slug, title, summary, highlights, body, sort_order: n, ...live, ...seo,
});

const post = (n: number, category_slug: string, slug: string, title: string, excerpt: string, day: string, body: string) => ({
  id: id(6, n), slug, title, category_slug, excerpt, body,
  author_name: "KR Tech Solutions", cover_image_url: null,
  status: "published", published_at: `${day}T09:00:00.000Z`, updated_at: `${day}T09:00:00.000Z`, ...seo,
});

const faq = (n: number, question: string, answer: string) => ({ id: id(8, n), question, answer, sort_order: n, ...live });

export const seed = {
  site_settings: [
    {
      id: 1,
      company_name: "KR Tech Solutions",
      tagline: "Software that gets your business to its next stage",
      description:
        "KR Tech Solutions designs, builds and looks after digital products for startups and growing businesses.",
      phone: "[Phone number]",
      sales_email: "[Sales email]",
      careers_email: "[Careers email]",
      locations: [{ label: "[Office location]", address: "[Street, city, country]" }],
      social_links: [],
      statistics: [],
    },
  ],

  service_categories: [
    { id: id(1, 1), slug: "build", title: "Build", summary: "Products people can use, from first version to full platform.", sort_order: 1 },
    { id: id(1, 2), slug: "platform", title: "Platform", summary: "The infrastructure, data and testing that keep software dependable.", sort_order: 2 },
    { id: id(1, 3), slug: "intelligence", title: "Intelligence", summary: "AI and automation applied where they save real time.", sort_order: 3 },
    { id: id(1, 4), slug: "advise-and-support", title: "Advise and support", summary: "Senior guidance, extra hands and steady upkeep.", sort_order: 4 },
  ],

  services: [
    service(1, "build", "custom-software-development", "Custom Software Development",
      "Software shaped around how your business works, when off-the-shelf tools no longer fit.",
      ["Internal tools, customer portals and business platforms", "Integrations with the systems you already use", "Source code and documentation that belong to you"],
      `Most teams come to custom software after stretching spreadsheets and packaged tools as far as they will go. We start with the work itself: who does what, where time is lost, and which rules matter.

## What we do

- Map the process with the people who do it every day
- Agree on the smallest release that removes a real problem
- Build in two-week steps, with working software to review each time
- Plan data migration and training before launch, not after

## When it makes sense

Custom software earns its cost when a process sets you apart, when manual work grows faster than revenue, or when licence fees outrun the value. If a packaged product would serve you better, we will say so.`),
    service(2, "build", "web-development", "Web Development",
      "Fast, accessible web applications and sites that work well on every device.",
      ["Web apps, portals, marketing sites and online stores", "Accessibility and search built in from the start", "Content your team can edit without a developer"],
      `A web product has to load quickly, read clearly and keep working as you add to it. We treat those as requirements, not finishing touches.

## What we do

- Design and build responsive interfaces
- Create APIs and connect payment, CRM and analytics tools
- Set performance budgets and check them on every change
- Test with keyboards and screen readers as well as mice

## What you receive

A documented codebase, automated deployment, and an admin area that lets your team publish without waiting for us.`),
    service(3, "build", "mobile-app-development", "Mobile App Development",
      "iOS and Android apps, native or cross-platform, planned around how people will use them.",
      ["One codebase or fully native, chosen on evidence", "Offline use, notifications and device features", "Help with App Store and Google Play review"],
      `The first question is rarely which framework to use. It is what someone will do with the app while standing in a queue with one hand free.

## What we do

- Prototype the main journey and test it on real phones
- Recommend native or cross-platform development, with the reasons
- Build the app and the backend it depends on
- Prepare store listings, privacy details and staged releases

## After launch

Operating systems change every year. We offer a maintenance plan that covers updates, crash monitoring and small improvements.`),
    service(4, "build", "mvp-development", "MVP Development",
      "A focused first version that tests your riskiest assumption with real users.",
      ["Scope cut to what you need to learn", "A codebase you can grow, not throw away", "Usage tracking tied to your main question"],
      `An MVP is a question in the form of a product. We help you pick the question first, because it decides what to build and what to leave out.

## How it runs

- **Frame:** name the assumption that would sink the idea if it were wrong
- **Cut:** keep only the features needed to test it
- **Build:** ship in short steps to a small group of users
- **Read:** compare what happened with what you expected, then decide

## What we avoid

Building admin screens nobody needs yet, scaling for traffic you do not have, and features added only for a pitch deck.`),
    service(5, "build", "ui-ux-design", "UI/UX Design",
      "Research, flows and interfaces that make a product easy to understand on first use.",
      ["Interviews and usability tests with real users", "Clickable prototypes before code", "A design system your developers can use"],
      `Good interface work removes decisions people should not have to make. We test ideas while they are still cheap to change.

## What we do

- Talk with users and review support questions and analytics
- Sketch flows, then prototype the ones that carry the most risk
- Design screens for every state, including empty, slow and failed
- Hand over components, tokens and usage notes`),
    service(6, "platform", "cloud-services", "Cloud Services",
      "Cloud setup, migration and cost control on AWS, Azure or Google Cloud.",
      ["Architecture sized to your actual traffic", "Migration with a tested way back", "Regular cost and security reviews"],
      `Cloud platforms make it easy to start and easy to overspend. We set up accounts, networks and services so that your team can see what runs, what it costs and who has access.

## What we do

- Assess what should move, stay or be retired
- Describe infrastructure as code, so environments can be rebuilt
- Migrate in stages, with rollback rehearsed first
- Set budgets, alerts and backups, and test that backups restore`),
    service(7, "platform", "devops", "DevOps",
      "Automated builds, releases and monitoring, so shipping becomes routine.",
      ["Automated testing and deployment", "Monitoring that points to the cause", "Runbooks for the problems that recur"],
      `If releases are stressful, they become rare, and rare releases are larger and riskier. We make the path to production short and repeatable.

## What we do

- Build pipelines that test, package and deploy each change
- Add feature flags and safe rollback
- Set up logs, metrics and alerts around what users notice
- Write runbooks and train your team to use them`),
    service(8, "platform", "data-engineering", "Data Engineering",
      "Reliable pipelines and models that give everyone the same numbers.",
      ["Data from many systems in one place", "Quality checks that catch problems early", "Definitions agreed across teams"],
      `Reports disagree when each team calculates things its own way. We bring sources together, agree on definitions and test the data as carefully as the code.

## What we do

- Connect applications, files and third-party services
- Model data for reporting and analysis
- Add freshness and quality checks with clear ownership
- Build dashboards around the decisions they support`),
    service(9, "platform", "test-automation", "Test Automation",
      "Automated checks that catch problems before your customers do.",
      ["Coverage aimed at what would hurt most", "Fast feedback on every change", "Fewer flaky tests, more trust"],
      `The aim is confidence, not a coverage percentage. We begin with the journeys that would cost you money or trust if they broke.

## What we do

- Review current tests, incidents and release habits
- Automate key journeys across web, mobile and APIs
- Add performance and accessibility checks
- Repair or remove tests that fail at random`),
    service(10, "intelligence", "ai-consulting-and-integration", "AI Consulting and Integration",
      "Practical AI features, tested against your own data before you commit.",
      ["Use cases ranked by value and risk", "Accuracy measured on your real examples", "Privacy, cost and fallback planned up front"],
      `We look for work that is frequent, tolerant of review and slow to do by hand. Then we test whether AI does it well enough, using your examples rather than a demo.

## What we do

- Rank ideas by value, risk and available data
- Build a small evaluation set and a working prototype
- Integrate the feature with permissions, logging and human review
- Monitor quality and cost after launch

## A fair warning

Some problems are better solved with a rule, a form or a search box. If that is what we find, that is what we will recommend.`),
    service(11, "intelligence", "chatbots-and-automation", "Chatbots and Automation",
      "Assistants and workflows that handle routine requests and pass the rest to people.",
      ["Answers based on your own content", "Clear handover to a person", "Repetitive steps automated end to end"],
      `A helpful assistant knows what it can answer and hands over quickly when it cannot. We design for both.

## What we do

- Study the questions and tasks that repeat most often
- Connect the assistant to approved content and systems
- Set limits on what it may say and do
- Track unanswered questions, so the content improves`),
    service(12, "advise-and-support", "it-consulting", "IT Consulting",
      "Independent advice on technology choices, architecture and budgets.",
      ["Technology and vendor assessments", "Architecture and code reviews", "Roadmaps with costs and trade-offs"],
      `Sometimes you need an experienced second opinion before you spend. We review the situation, talk with your team and write down what we would do and why.

## Typical questions

- Should we rebuild this system or improve it?
- Is this vendor's proposal reasonable?
- What must change before we can grow?
- What should the first technical hires be?

You receive a short written report with options, costs and a recommendation.`),
    service(13, "advise-and-support", "cybersecurity", "Cybersecurity",
      "Find and fix the weaknesses that matter most, and build safer habits.",
      ["Reviews of applications, cloud and access", "Findings ranked by real impact", "Help fixing issues, not only listing them"],
      `Security work should leave you safer, not only better informed. We rank what we find by likely harm and help your team fix it.

## What we do

- Review application code, cloud settings and access rights
- Model likely threats to your most valuable data
- Add security checks to development and deployment
- Prepare incident plans and practise them with your team`),
    service(14, "advise-and-support", "team-augmentation", "Team Augmentation",
      "Engineers, designers and testers who join your team and your way of working.",
      ["People matched to your stack and culture", "Your tools, your meetings, your priorities", "Planned handover when they leave"],
      `Hiring takes time that a roadmap may not have. We add people who work inside your process and answer to your priorities.

## How it works

- Tell us the skills, seniority and hours you need
- Meet the people we propose before you decide
- Start with a short trial period
- Scale up or down with agreed notice`),
    service(15, "advise-and-support", "maintenance-and-support", "Maintenance and Support",
      "Updates, monitoring and fixes that keep live software healthy.",
      ["Agreed response times by severity", "Security updates and backups", "Small improvements every month"],
      `Software needs care after launch. Libraries age, browsers change and users find new edge cases. We look after products we built and products we did not.

## What is included

- A health check and a prioritised list of risks at the start
- Monitoring, updates and tested backups
- Fixes within response times that we agree in writing
- A short monthly summary of what changed and what is next`),
  ],

  industries: [
    industry(1, "healthcare", "Healthcare",
      "Software for care teams and patients, built with privacy as a starting point.",
      ["Patient portals and appointment booking", "Clinical and administrative workflows", "Integration with health record systems"],
      `Healthcare software has to respect people's time and their privacy. Staff move between patients, rooms and devices, so each extra step has a cost.

## Where we help

- Booking, reminders and secure messaging
- Forms and workflows that replace paper and double entry
- Data exchange with existing record systems
- Access control and audit trails

Rules differ by country. We work with your compliance advisers to turn requirements into design decisions early.`),
    industry(2, "retail-and-ecommerce", "Retail and E-commerce",
      "Stores, stock and fulfilment that stay in step as orders grow.",
      ["Online stores and custom checkouts", "Stock, order and delivery integrations", "Search, merchandising and loyalty"],
      `Customers see one brand. Behind it there may be several systems that disagree about what is in stock. We work on both sides.

## Where we help

- Storefronts that load quickly on ordinary phones
- Links between store, warehouse, accounting and delivery
- Returns, exchanges and customer service tools
- Preparation for seasonal peaks`),
    industry(3, "logistics-and-transportation", "Logistics and Transportation",
      "Planning, tracking and communication tools for goods and people on the move.",
      ["Dispatch and route planning", "Driver apps that work offline", "Live tracking and exception alerts"],
      `Plans change on the road. Useful logistics software shows what changed, who needs to know and what to do next.

## Where we help

- Dispatch boards and route planning
- Driver apps for poor connections and gloved hands
- Proof of delivery and customer updates
- Links to telematics, billing and carrier systems`),
    industry(4, "education", "Education",
      "Learning and administration platforms that suit teachers as well as students.",
      ["Learning platforms and course tools", "Admissions, timetables and reporting", "Accessible by design"],
      `Education products serve students, teachers, administrators and parents, often on shared or older devices. We design for all of them.

## Where we help

- Course delivery, assessment and progress tracking
- Admissions, scheduling and fee management
- Integration with sign-in and student record systems
- Accessibility reviews and improvements`),
    industry(5, "manufacturing", "Manufacturing",
      "Visibility across the shop floor, stock and suppliers.",
      ["Production and quality tracking", "Machine and sensor data", "Supplier and stock coordination"],
      `Much of what a plant knows lives on paper, on whiteboards and in people's heads. We help capture it without slowing the line.

## Where we help

- Shop floor screens for production and quality checks
- Collection and use of machine data
- Maintenance planning and work orders
- Integration with ERP and stock systems`),
    industry(6, "high-tech-and-startups", "High Tech and Startups",
      "Product teams for founders who need to learn quickly and spend carefully.",
      ["First versions and prototypes", "Architecture ready for growth", "Technical support for due diligence"],
      `Startups change direction. Good early engineering keeps the cost of that change low without building for an imagined future.

## Where we help

- Prototypes and MVPs that answer a clear question
- Preparing a working product for more users
- Extra capacity while you hire
- Technical documentation for investors and partners

See [how we support each startup stage](/startup-solutions).`),
  ],

  case_studies: [
    {
      id: id(4, 1), slug: "placeholder-case-study", title: "[Placeholder] Replace with a real project",
      client_label: "[Client name or description]", summary: "[One sentence on the client, the problem and the result.]",
      challenge: "[What was the client struggling with?]", solution: "[What did KR Tech do?]",
      outcome: "[What changed? Use only results the client has approved.]", cover_image_url: null,
      service_slugs: [], industry_slugs: [], sort_order: 1, ...draft, ...seo,
    },
  ],

  post_categories: [
    { id: id(5, 1), slug: "startups", title: "Startups", sort_order: 1 },
    { id: id(5, 2), slug: "engineering", title: "Engineering", sort_order: 2 },
  ],

  posts: [
    post(1, "startups", "how-to-scope-an-mvp", "How to scope an MVP without building half a product",
      "Start with the assumption that could sink the idea, then remove everything that does not test it.", "2026-12-10",
      `Most first versions are too big. Each feature seems small on its own, and together they push launch back by months. A better way to scope is to begin with doubt.

## Write down what must be true

List the beliefs your idea rests on. For a booking service, they might be: clinics will share their calendars, patients will book without calling, and clinics will pay for it.

Now ask which one would end the project if it were wrong. That is what the MVP should test.

## Keep only what tests it

For each feature, ask: if we left this out, could we still learn the answer? If so, leave it out. Common candidates are:

- Profile pages and settings
- Admin dashboards, when a spreadsheet will do for ten users
- Support for a second platform
- Automated steps that a person could do by hand for a month

## Decide what counts as an answer

Before you build, write down the result that would make you continue, change course or stop. It is much harder to be honest once you have fallen for the product.

## Do not cut these

Small does not mean careless. Keep sign-in secure, back up data, and make the one journey you are testing easy to complete. If that journey is poor, you will not know whether people disliked the idea or the experience.`),
    post(2, "engineering", "native-or-cross-platform", "Native or cross-platform: questions that settle the debate",
      "Four practical questions tell you more than any framework comparison.", "2026-12-04",
      `Framework comparisons go out of date quickly. The questions behind the decision do not.

## 1. What does the app do with the device?

Forms, lists, maps and payments work well with cross-platform tools. Heavy use of the camera, background location, Bluetooth or advanced graphics is where native code starts to pay off.

## 2. Who will maintain it?

Two native apps need skills in two ecosystems for as long as the product lives. If your team already writes TypeScript or Dart, one codebase may be the realistic choice.

## 3. How different should the two versions be?

If both apps should look and act the same, sharing code is natural. If each should feel completely at home on its platform, the shared part shrinks.

## 4. How soon will you change it?

Early products change every week. Making each change once is a real advantage while you are still learning what people want.

## A sensible test

Take the riskiest screen, build it with the option you prefer and run it on an old phone. Two days of evidence beat two weeks of debate.`),
    post(3, "engineering", "before-you-rebuild", "Read this before you rebuild your software",
      "A rebuild is sometimes right. More often, one part of the system causes most of the pain.", "2026-11-26",
      `When a system is slow to change, starting again is tempting. But a rebuild means paying twice: once for the new system, and once to keep the old one running until the switch.

## Find where it hurts

Look at the last twenty changes that took longer than expected. They often touch the same one or two areas. Fixing those may solve most of the problem.

## Ask what the old system knows

Odd-looking code is often a rule somebody learned the hard way. If nobody can explain it, a rebuild will learn it again, in production.

## Replace in slices

Put a clear boundary around one area, build its replacement and move traffic across gradually. You get value early, and you can stop at any point with a working system.

## When a rebuild is the answer

- The platform is no longer supported and cannot be made secure
- The business has changed so much that the old model no longer describes it
- The system is small enough to replace within a few weeks

If you do rebuild, agree on what you will leave behind. Copying every feature is how rebuilds become late.`),
  ],

  testimonials: [
    {
      id: id(7, 1), quote: "[Placeholder: replace with a quote the client has approved.]",
      author_name: "[Client name]", author_role: "[Role]", company: "[Company]", sort_order: 1, ...draft,
    },
  ],

  faqs: [
    faq(1, "What does the first conversation involve?",
      "We ask about your goals, your users, your timeline and what you have tried. You leave with our honest view of the next step, even if that step is not to hire us yet."),
    faq(2, "How do you estimate cost?",
      "We break the work into small pieces and estimate a range for each, with the assumptions written down. When too much is unknown, we suggest a short paid discovery phase before a full estimate."),
    faq(3, "Who owns the code and designs?",
      "You do. Ownership passes to you under the terms of our contract, and we work in repositories you can access throughout the project."),
    faq(4, "Can you take over software that another team built?",
      "Yes. We begin with a review of the code, infrastructure and documentation, then share a list of risks and quick wins before we make changes."),
    faq(5, "How will we know how the project is going?",
      "You see working software at the end of every iteration, normally every two weeks. You also have access to the same task board that we use."),
    faq(6, "What happens after launch?",
      "You can move to a maintenance plan, keep the team for further development, or take the work in-house with a planned handover."),
  ],

  jobs: [
    {
      id: id(9, 1), slug: "placeholder-role", title: "[Placeholder] Replace with a real role", location: "[Location]",
      employment_type: "Full-time", summary: "[One sentence on the role.]", body: "[Responsibilities, requirements and benefits.]",
      sort_order: 1, ...draft, ...seo,
    },
  ],
};
