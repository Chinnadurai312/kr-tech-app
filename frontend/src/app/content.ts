/** Copy that rarely changes. Services, posts, FAQs and so on are edited in /admin. */

export const VALUES = [
  { title: 'Start with the problem', text: 'We ask what should change for your users before we discuss technology.' },
  { title: 'Show working software', text: 'Progress is something you can click, not a percentage in a report.' },
  { title: 'Say the awkward thing early', text: 'If a plan has a flaw, you hear it while it is still cheap to fix.' },
  { title: 'Keep it as small as it can be', text: 'Every feature has to earn its place, because each one needs upkeep.' },
  { title: 'Leave things clear', text: 'Readable code and plain documentation, so you never depend on one person.' },
  { title: 'Protect what matters', text: 'Security, privacy and backups are part of the job from day one.' },
];

export const COMMITMENTS = [
  'A named lead who knows your project',
  'A working demo at the end of every iteration',
  'Your own access to the code and task board',
  'Estimates with their assumptions written down',
  'Early warning when time or budget is at risk',
  'Tests on the journeys that matter most',
  'Ownership of the code and designs under contract',
  'A planned handover whenever you want one',
];

export const STAGES = [
  {
    name: 'Seed',
    goal: 'Find out if the idea works',
    needs: ['A first version in front of real users', 'A budget that leaves room to change direction', 'Evidence to show investors'],
    help: 'We cut the scope to one question worth answering, build it and help you read the result.',
    link: { path: '/services/mvp-development', label: 'MVP development' },
  },
  {
    name: 'Expansion',
    goal: 'Turn early traction into a dependable product',
    needs: ['Features that customers now expect', 'Releases that do not break things', 'More hands while you hire'],
    help: 'We strengthen the parts under strain, automate releases and add people to your team.',
    link: { path: '/services/team-augmentation', label: 'Team augmentation' },
  },
  {
    name: 'Scale',
    goal: 'Grow without losing speed',
    needs: ['Systems that handle peaks', 'Costs that rise more slowly than usage', 'Security that satisfies larger customers'],
    help: 'We review architecture, cloud spending and security, then fix the biggest limits first.',
    link: { path: '/services/cloud-services', label: 'Cloud services' },
  },
];

export const PROCESS = [
  { name: 'Discover', text: 'We learn the goal, the users and the limits, then write them down on one page.' },
  { name: 'Design', text: 'We prototype the riskiest journey and test it before any code is written.' },
  { name: 'Build', text: 'We deliver in short iterations. You review working software each time.' },
  { name: 'Test', text: 'We check function, speed, security and accessibility as we go.' },
  { name: 'Launch', text: 'We release in stages, with monitoring on and a way back prepared.' },
  { name: 'Support', text: 'We fix, update and improve, or hand over to your own team.' },
];

export const MODELS = [
  {
    name: 'Dedicated Team',
    text: 'A stable team that works only on your product and follows your priorities.',
    best: 'Products that will keep changing for six months or more',
    detail: 'You set the direction, and we handle hiring, management and continuity. The team size can change with agreed notice, and you pay a monthly rate for the people on it.',
  },
  {
    name: 'Fixed Scope',
    text: 'An agreed result, price and date, with changes handled openly.',
    best: 'Well-understood work with a clear finish',
    detail: 'We define the deliverables in detail before starting. When something needs to change, you see the effect on price and date before you decide.',
  },
  {
    name: 'Hybrid Onsite and Offshore',
    text: 'Some people beside your team, others working remotely.',
    best: 'Projects that need close contact and a careful budget',
    detail: 'Discovery, workshops and key reviews happen in person. Development continues remotely, with working hours that overlap with yours.',
  },
  {
    name: 'Build-Operate-Transfer',
    text: 'We set up a team, run it, then move it to your company.',
    best: 'Companies that want their own long-term team',
    detail: 'We agree on the transfer conditions at the start. Hiring, processes and documentation are prepared with that move in mind.',
  },
];
