/* ==========================================================================
   All portfolio content lives here. Edit this file to update the site;
   the markup in index.html is only the shell that this data renders into.
   ========================================================================== */

export const profile = {
  name: 'Atharva Karpe',
  role: 'Technical Consultant at Salesforce',
  email: 'atharva2001karpe@gmail.com',
  phone: '+91 82088 91225',
  phoneHref: 'tel:+918208891225',
  linkedin: 'https://www.linkedin.com/in/atharva-karpe-b29a391b4',
  resume: 'Atharva_Karpe_Resume.pdf',
  location: 'Hyderabad, India',
  openTo: 'Open to Pune and Bengaluru',
  // Phrases cycled (with a scramble effect) in the hero.
  rotator: [
    'Agentforce agents',
    'Apex & LWC at scale',
    'integration architecture',
    'customer discovery workshops',
    'proofs of concept that close',
  ],
};

/* ---------- links: anything left empty stays hidden on the site ---------- */
export const links = {
  trailhead: '',        // e.g. https://www.salesforce.com/trailblazer/your-handle
  certVerify: '',       // Salesforce credential verification URL
  github: '',           // e.g. https://github.com/your-handle
  demoVideo: '',        // a 60-90s Loom/YouTube demo of an agent you built in a dev org
  goatcounter: '',      // e.g. https://yourname.goatcounter.com/count  (privacy-friendly analytics)
};

/* ---------- real quotes only; the section is hidden while this is empty ----------
   { quote: '...', name: 'Full name', role: 'Title, Company' } */
export const testimonials = [];

/* ---------- "Hiring for" modes: share ?for=technical or ?for=functional ---------- */
export const modeCopy = {
  technical: {
    label: 'Technical roles',
    eyebrow: 'Technical Consultant at Salesforce · Developer & architect track',
    title: 'I design <em>Salesforce</em> solutions, then build them <em class="grad-text">myself.</em>',
    lede: 'Four years of <strong>Apex, LWC and integrations</strong> for banks and healthcare companies: trigger frameworks, REST and event-driven integrations, Health Cloud and OmniStudio. Now at Salesforce I build <strong>Agentforce agents and proofs of concept</strong> and review orgs against Well-Architected principles.',
    rotator: ['Agentforce actions in Apex', 'event-driven integrations', 'LWC component libraries', 'trigger frameworks', 'Well-Architected reviews'],
    resume: 'Atharva_Karpe_Resume.pdf', // drop a technical-focused PDF in public/ and point here
    facts: [
      { value: 4, suffix: '+', label: 'Years building on Salesforce' },
      { certCount: true, label: 'Salesforce certifications' },
      { value: 8, label: 'Systems integrated with Salesforce' },
      { value: 500, suffix: '+', label: 'Enterprise users supported' },
    ],
    order: ['hero', 'marquee', 'about', 'results', 'systems', 'work', 'experience', 'toolkit', 'certifications', 'customers', 'proof', 'recognition', 'next'],
  },
  functional: {
    label: 'Techno-functional roles',
    eyebrow: 'Technical Consultant at Salesforce · Techno-functional track',
    title: 'I turn business problems into <em>Salesforce</em> solutions <em class="grad-text">that ship.</em>',
    lede: 'I run <strong>discovery workshops</strong>, map processes to Salesforce capabilities and prove the answer with a <strong>working demo</strong>, then I can build it myself. 50+ client demos at 4.9/5 for banking, healthcare and enterprise customers.',
    rotator: ['discovery workshops', 'fit-gap analysis', 'demos that win the room', 'Agentforce use cases', 'adoption roadmaps'],
    resume: 'Atharva_Karpe_Resume.pdf', // drop a techno-functional PDF in public/ and point here
    facts: [
      { value: 50, suffix: '+', label: 'Client demos led' },
      { value: 4.9, decimals: 1, suffix: '/5', label: 'Stakeholder satisfaction' },
      { certCount: true, label: 'Salesforce certifications' },
      { text: 'Award', label: 'Customer Success Award' },
    ],
    order: ['hero', 'marquee', 'about', 'customers', 'results', 'work', 'systems', 'experience', 'certifications', 'proof', 'toolkit', 'recognition', 'next'],
  },
};

export const facts = [
  { value: 4, suffix: '+', label: 'Years building on Salesforce' },
  { value: 8, suffix: '', label: 'Salesforce certifications', certCount: true },
  { value: 50, suffix: '+', label: 'Client demos led' },
  { value: 4.9, decimals: 1, suffix: '/5', label: 'Stakeholder satisfaction' },
];

export const marquee = [
  'Agentforce', 'Apex', 'Lightning Web Components', 'Service Cloud', 'Health Cloud',
  'Experience Cloud', 'Platform Events', 'Change Data Capture', 'OmniStudio', 'REST & SOAP',
  'Named Credentials', 'Prompt Builder', 'Salesforce DX', 'Sales Cloud', 'Marketing Cloud', 'HL7 & FHIR',
];

export const manifesto =
  'Developer by training, consultant by habit. Four years of Apex, LWC and integrations for banks and healthcare companies taught me how Salesforce breaks. Now, at Salesforce, I sit with enterprise customers, draw the architecture, and build the agent, the demo or the proof of concept myself, so the answer is something they can click, not a slide.';

export const modes = [
  {
    key: 'build', title: 'Build', icon: 'code',
    text: 'Apex, Lightning Web Components, Flows and OmniStudio, written to survive governor limits, security reviews and the next developer.',
    proof: 'Platform Developer II · Trigger frameworks · Service layers · Reusable LWC libraries',
  },
  {
    key: 'design', title: 'Design', icon: 'arch',
    text: 'Data models, integration patterns and sharing models, drawn as architecture diagrams that business and IT can both read.',
    proof: 'Event-driven sync · Request-reply callouts · Well-Architected reviews',
  },
  {
    key: 'advise', title: 'Advise', icon: 'chat',
    text: 'Discovery workshops, requirement gathering, demos and escalations. Turning what a business needs into what Salesforce should do.',
    proof: '50+ client demos at 4.9/5 · Customer Success Award at Salesforce',
  },
];

// value = the number shown; pct = how much of the ring to fill (0-100)
export const results = [
  { value: 91, prefix: '−', suffix: '%', pct: 91, title: 'SLA breaches on regulated complaints', how: 'Service Cloud, Omni-Channel, Entitlements' },
  { value: 60, prefix: '−', suffix: '%', pct: 60, title: 'Manual processing for credit scoring', how: 'Secure REST services, OAuth 2.0' },
  { value: 57, prefix: '−', suffix: '%', pct: 57, title: 'Average case resolution time', how: 'Skills-based routing, tiered SLAs' },
  { value: 50, prefix: '−', suffix: '%', pct: 50, title: 'Deployment errors', how: 'Git CI/CD, Salesforce DX, scratch orgs' },
  { value: 40, prefix: '−', suffix: '%', pct: 40, title: 'Manual work in loan origination', how: 'Canvas Apps, REST, Named Credentials' },
  { value: 38, prefix: '', suffix: '%', pct: 38, title: 'Support calls moved to self-service', how: 'Experience Cloud, Knowledge, Einstein Bots', up: true },
  { value: 35, prefix: '−', suffix: '%', pct: 35, title: 'KYC verification turnaround', how: 'Apex callouts, Facade & Strategy' },
  { value: 25, prefix: '+', suffix: '%', pct: 25, title: 'Apex performance gain', how: 'Trigger framework refactor', up: true },
];

/* ---------- integration map (SVG viewBox 720 x 500) ---------- */
export const mapCore = {
  id: 'core', x: 360, y: 250, w: 196, h: 86, t: 'Salesforce', s: 'Sales · Service · Health · Experience',
  title: 'Service Cloud complaint handling', where: 'Hexaview · regulated lender (FCA)',
  what: 'Omni-Channel skills-based routing, Entitlement Processes with FCA-compliant milestones and tiered SLAs. Average resolution time also fell by 57%.',
  pattern: 'Service Cloud · Omni-Channel · Entitlements', big: '91%', small: 'fewer SLA breaches',
};
export const mapNodes = [
  { id: 'agent', x: 360, y: 52, t: 'Agentforce', s: 'Agents, topics, actions', wire: 'Agent actions', agent: true, title: 'Agentforce agents and proofs of concept', where: 'Salesforce · enterprise customers', what: 'Agents with topics, instructions and actions on Apex, Flow and prompt templates, built so customers can try them on their own processes before committing.', pattern: 'Agent Builder · Prompt Builder · Apex & Flow actions', big: 'POCs', small: 'built and demoed for customers' },
  { id: 'kyc', x: 112, y: 112, t: 'KYC providers', s: 'Identity verification', wire: 'REST callout', title: 'KYC verification integrations', where: 'Hexaview · banking client', what: 'Apex callouts behind a Facade, with a Strategy per provider, so new identity providers plug in without changing the code that calls them.', pattern: 'Request-reply over REST · Named Credentials', big: '35%', small: 'faster verification' },
  { id: 'lend', x: 608, y: 112, t: 'Lending platforms', s: 'Loan origination', wire: 'Canvas + REST', title: 'Loan origination inside Salesforce', where: 'Hexaview · lending client', what: 'External lending platforms embedded with Canvas Apps and connected through REST APIs and Named Credentials, so officers stop re-keying data.', pattern: 'UI mashup with Canvas · REST · OAuth 2.0', big: '40%', small: 'less manual intervention' },
  { id: 'score', x: 630, y: 258, t: 'Scoring services', s: 'Credit and compliance', wire: 'OAuth 2.0', title: 'Credit scoring and compliance services', where: 'Hexaview · financial services', what: 'Secure REST web services for credit scoring and compliance systems using Named Credentials, OAuth 2.0 and Connected Apps.', pattern: 'Secured REST · Connected Apps', big: '60%', small: 'less manual processing' },
  { id: 'ehr', x: 90, y: 258, t: 'EHR and labs', s: 'Clinical systems', wire: 'HL7 / FHIR', title: 'Connected care on Health Cloud', where: 'Hexaview · healthcare and diagnostics', what: 'Patient 360 and Care Plans on Health Cloud, HL7/FHIR integrations with clinical systems, and OmniStudio guided intake.', pattern: 'HL7 · FHIR · OmniStudio Integration Procedures', big: '360°', small: 'patient view for care teams' },
  { id: 'portal', x: 132, y: 410, t: 'Broker portal', s: 'Experience Cloud', wire: 'Self-service', title: 'Broker and customer portals', where: 'Hexaview · financial services', what: 'Self-service case creation, a Knowledge Base with data categories, and Einstein Bot hand-off to agents through Omni-Channel.', pattern: 'Experience Cloud · LWC · Knowledge · Einstein Bots', big: '38%', small: 'of support calls deflected' },
  { id: 'dotnet', x: 360, y: 448, t: '.NET applications', s: 'Enterprise apps', wire: 'Platform Events / CDC', title: 'Real-time sync with enterprise apps', where: 'Hexaview', what: 'Event-driven sync with Platform Events and Change Data Capture, plus Queueable, Batch and Future Apex for governor-limit-safe processing.', pattern: 'Fire-and-forget events · async Apex', big: 'Live', small: 'data consistency across apps' },
  { id: 'mc', x: 588, y: 410, t: 'Marketing Cloud', s: 'Journeys and email', wire: 'Journeys', title: 'Marketing Cloud journeys', where: 'Hexaview', what: 'Multi-stage automation with Journey Builder, Email Studio and AMPscript personalisation.', pattern: 'Journey Builder · Email Studio · AMPscript', big: '20%', small: 'lift in engagement and conversion' },
];

/* ---------- case studies (flow: "*" marks the highlighted step) ---------- */
export const projects = [
  {
    title: 'Complaint handling for a regulated lender', ctx: 'Service Cloud · Financial services (FCA)',
    metric: '91%', metricLabel: 'fewer SLA breaches',
    flow: [['Complaint arrives', 'Email, web, phone'], ['Omni-Channel', 'Skills-based routing'], ['Entitlement Process', 'FCA milestones'], ['*Tiered SLAs', 'Warnings & escalation'], ['Resolved on time', 'Reported']],
    problem: 'Complaints had regulatory deadlines, and cases were routed by hand, so too many missed their SLA.',
    built: 'Omni-Channel skills-based routing, Entitlement Processes with FCA-compliant milestones, and tiered SLAs with escalation.',
    result: 'SLA breaches fell by 91% and average resolution time by 57%.',
    stack: ['Service Cloud', 'Omni-Channel', 'Entitlements', 'Milestones', 'Flows', 'Apex'],
  },
  {
    title: 'Agentforce agents, demos and proofs of concept', ctx: 'Salesforce · Enterprise customers', agent: true,
    metric: 'AI', metricLabel: 'agents on real use cases',
    flow: [['User asks', 'Chat or console'], ['Topic', 'Classifies the request'], ['*Action', 'Apex, Flow or prompt'], ['Salesforce data', 'Records, Data Cloud'], ['Task done', 'With guardrails']],
    problem: 'Customers want to see AI agents work on their own processes before they commit to building them.',
    built: 'Working Agentforce agents with topics, instructions and actions backed by Apex, Flow and prompt templates, plus Sales and Service Cloud demos.',
    result: 'Customers validate the approach on a working prototype, with an architecture diagram and a rollout plan to match.',
    stack: ['Agentforce', 'Agent Builder', 'Prompt Builder', 'Apex', 'Flow', 'LWC'],
  },
  {
    title: 'KYC verification integrations', ctx: 'Banking & financial services',
    metric: '35%', metricLabel: 'faster verification',
    flow: [['Customer onboarding', 'Salesforce record'], ['KYC Facade', 'One entry point'], ['*Provider Strategy', 'One class per provider'], ['Named Credential', 'Secure auth'], ['KYC provider APIs', 'REST']],
    problem: 'Identity checks with third-party providers were slow, and each provider was wired in differently.',
    built: 'Apex callouts behind a Facade, with a Strategy per provider, so new providers plug in without changing callers.',
    result: 'Verification turnaround dropped by 35%.',
    stack: ['Apex', 'REST API', 'Named Credentials', 'Facade pattern', 'Strategy pattern'],
  },
  {
    title: 'Loan origination inside Salesforce', ctx: 'Lending platforms · Financial services',
    metric: '40%', metricLabel: 'less manual work',
    flow: [['Loan officer', 'Works in Salesforce'], ['*Canvas App', 'Lending UI embedded'], ['REST API', 'Data in sync'], ['Named Credentials', 'OAuth 2.0'], ['Lending platform', 'External system']],
    problem: 'Loan officers switched between Salesforce and external lending systems and re-keyed data.',
    built: 'Embedded the lending platforms with Canvas Apps and connected them through REST APIs and Named Credentials.',
    result: 'Manual intervention in loan origination fell by 40%.',
    stack: ['Canvas Apps', 'REST API', 'Named Credentials', 'OAuth 2.0', 'Apex'],
  },
  {
    title: 'Self-service broker and customer portals', ctx: 'Experience Cloud · Financial services',
    metric: '38%', metricLabel: 'of calls deflected',
    flow: [['Broker or customer', 'Portal login'], ['Knowledge Base', 'Data categories'], ['Einstein Bot', 'Answers common questions'], ['*Omni-Channel', 'Hand-off to an agent'], ['Self-service case', 'Tracked to closure']],
    problem: 'Brokers and customers phoned in for questions they could have answered themselves.',
    built: 'Broker and Customer communities with self-service cases, a Knowledge Base with data categories, and Einstein Bot hand-off through Omni-Channel.',
    result: '38% of inbound support calls moved to self-service.',
    stack: ['Experience Cloud', 'LWC', 'Knowledge', 'Einstein Bots', 'Omni-Channel'],
  },
  {
    title: 'Connected care on Health Cloud', ctx: 'Healthcare & diagnostics',
    metric: '360°', metricLabel: 'patient view',
    flow: [['EHR and lab systems', 'Clinical data'], ['HL7 / FHIR', 'Standard messages'], ['Integration Procedure', 'OmniStudio'], ['*Patient 360', 'Health Cloud'], ['Care Plans', 'Care team works here']],
    problem: 'Patient, care plan and lab data lived in separate systems, so care teams lacked one view of the patient.',
    built: 'Patient 360 and Care Plans on Health Cloud, HL7/FHIR integrations, and OmniStudio guided intake.',
    result: 'Care teams work from one patient record with lab and care plan data in context.',
    stack: ['Health Cloud', 'OmniScripts', 'DataRaptors', 'Integration Procedures', 'FlexCards', 'HL7', 'FHIR'],
  },
  {
    title: 'Event-driven sync with enterprise apps', ctx: 'Platform Events · Change Data Capture',
    metric: 'Live', metricLabel: 'data consistency',
    flow: [['Record changes', 'In Salesforce'], ['*Change Data Capture', 'Change events'], ['Platform Events', 'Event bus'], ['Subscribers', '.NET and other apps'], ['Async Apex', 'Queueable, Batch']],
    problem: 'Several applications held copies of the same data and drifted out of sync.',
    built: 'An event-driven design with Platform Events and Change Data Capture, plus Queueable, Batch and Future Apex for governor-limit-safe processing.',
    result: 'Consistent data across applications without point-to-point polling.',
    stack: ['Platform Events', 'Change Data Capture', 'Queueable Apex', 'Batch Apex', '.NET integration'],
  },
];

export const customers = {
  proofs: [
    { value: 50, suffix: '+', label: 'client demos led, many to senior stakeholders' },
    { value: 4.9, decimals: 1, suffix: '/5', label: 'stakeholder satisfaction on those demos' },
    { text: 'CSAT', label: 'multiple positive ratings from Salesforce customers' },
    { text: 'Award', label: 'Customer Success Award for cross-team collaboration' },
  ],
  lifecycle: [
    { title: 'Discover', text: 'Workshops with business and IT to learn the process, the pain and what success looks like.', out: 'Process maps · requirements · success measures' },
    { title: 'Design', text: 'Map needs to Salesforce capabilities, run a fit-gap, and choose data, integration and security patterns.', out: 'Architecture diagram · solution design' },
    { title: 'Prove', text: "Build a demo or proof of concept on the customer's own scenario, often an Agentforce agent.", out: 'Working POC · demo script' },
    { title: 'Deliver', text: 'Build in Apex, LWC, Flows and integrations with reviews, CI/CD and clear release notes.', out: 'Tested release · documentation' },
    { title: 'Adopt', text: 'Org health reviews, best-practice guidance and a roadmap so the customer keeps getting value.', out: 'Health review · adoption roadmap' },
  ],
  people: [
    { icon: 'person', title: 'Business stakeholders', text: 'Process owners and leaders. I talk outcomes, timelines and trade-offs, and show it working in a demo.' },
    { icon: 'screen', title: 'IT teams and customer architects', text: 'Data models, integration patterns, security and limits, explained with diagrams and backed by code.' },
    { icon: 'team', title: 'Salesforce account team', text: 'Account Executives, Solution Engineers and Technical Architects. I bring the technical depth to shared accounts.' },
  ],
  tough: [
    { title: 'Escalations', text: 'I pull in the right Salesforce experts, find the root cause and agree a clear plan with the customer. That cross-team work earned the <b>Customer Success Award</b>.' },
    { title: 'Production incidents', text: 'Supported <b>500+ enterprise users</b> and resolved <b>100+ incidents</b> through root cause analysis and debug logs while meeting SLAs.' },
    { title: 'Unclear or changing requirements', text: 'I make it concrete fast: a quick diagram or a working prototype the customer can react to, instead of long documents.' },
    { title: 'Technical teams who need convincing', text: 'Well-Architected reviews with evidence on governor limits, sharing and data volume, so decisions rest on facts.' },
  ],
};

export const experience = [
  {
    current: true, from: 'Apr 2026', to: 'Present', mode: 'Hybrid',
    title: 'Customer Success Guide (Technical)', org: 'Salesforce', place: 'Hyderabad',
    groups: [
      ['Building', [
        'Design and build <b>client demos and proofs of concept</b> on Sales Cloud, Service Cloud and Agentforce using Apex, LWC, Flows and API integrations.',
        'Build <b>Agentforce agents</b> for customer use cases: topics, agent instructions, and actions backed by Apex, Flow and prompt templates.',
      ]],
      ['Designing', [
        'Create <b>solution architecture diagrams</b> covering system landscape, integrations, data model and security.',
        'Run <b>org health and architecture reviews</b> on Well-Architected principles: scalability, governor limits, sharing model and data volume.',
      ]],
      ['Customers', [
        'Lead <b>discovery sessions</b> that map business processes to Salesforce capabilities and adoption roadmaps.',
        'Guide customers on <b>AI readiness</b>: use cases, data and security prerequisites, and rollout planning.',
        'Work with Account Executives, Solution Engineers and Technical Architects to resolve escalations. <b>Customer Success Award</b> and multiple positive CSATs.',
      ]],
    ],
    tags: ['Agentforce', 'Sales Cloud', 'Service Cloud', 'Apex', 'LWC', 'Architecture', 'Discovery'],
  },
  {
    from: 'Jan 2025', to: 'Apr 2026',
    title: 'Senior Member of Technical Staff', org: 'Hexaview Technologies', place: 'Pune',
    groups: [[null, [
      'Led <b>requirement-gathering workshops</b> with banking and healthcare clients and turned them into solution designs covering data model, integrations and security.',
      'Built Service Cloud complaint handling with Omni-Channel and FCA-compliant Entitlements, cutting <b>SLA breaches by 91%</b> and resolution time by 57%.',
      'Built third-party <b>KYC integrations</b> with Facade and Strategy patterns, cutting verification time by 35%.',
      'Integrated <b>lending platforms</b> with Canvas Apps, REST and Named Credentials, cutting manual intervention by 40%.',
      'Designed <b>event-driven data sync</b> with Platform Events and Change Data Capture.',
      'Delivered <b>Health Cloud</b> with Patient 360, Care Plans and HL7/FHIR, and built OmniStudio guided journeys.',
      'Refactored Apex onto a trigger framework for a <b>25% performance gain</b> and clean security reviews.',
      'Mentored <b>5 junior developers</b>, raising sprint velocity by 15%, and led <b>50+ client demos</b> at 4.9/5 satisfaction.',
    ]]],
    tags: ['Service Cloud', 'Health Cloud', 'OmniStudio', 'Integrations', 'Mentoring'],
  },
  {
    from: 'Feb 2023', to: 'Jan 2025',
    title: 'Application Engineer', org: 'Hexaview Technologies', place: 'Pune',
    groups: [[null, [
      'Built secure REST services for credit scoring and compliance with Named Credentials, OAuth 2.0 and Connected Apps, cutting <b>manual processing by 60%</b>.',
      'Integrated <b>.NET applications</b> with Queueable, Batch and Future Apex for governor-limit-safe async processing.',
      'Designed a reusable <b>LWC component framework</b> using component composition.',
      'Built Broker and Customer <b>Experience Cloud portals</b> that deflected 38% of inbound support calls.',
      'Built <b>Marketing Cloud journeys</b> with Journey Builder, Email Studio and AMPscript for a 20% lift in engagement and conversion.',
      'Delivered Health Cloud for a diagnostics organisation and contributed to <b>CPQ</b> and <b>Field Service</b> configuration.',
      'Set up Git-based CI/CD with Salesforce DX and scratch orgs, with <b>50% fewer deployment errors</b>, and optimised Batch Apex by 30%.',
    ]]],
    tags: ['Experience Cloud', 'Marketing Cloud', 'LWC', 'REST', 'CI/CD'],
  },
  {
    from: 'Aug 2022', to: 'Feb 2023',
    title: 'Associate Application Engineer', org: 'Hexaview Technologies', place: 'Pune',
    groups: [[null, [
      'Supported <b>500+ enterprise users</b> in production and resolved 100+ incidents through root cause analysis.',
      'Automated lead routing, validation and approvals with Flows, <b>saving 50+ hours a month</b>.',
      'Configured role hierarchy, profiles, permission sets and sharing; built KPI reports and dashboards.',
    ]]],
    tags: ['Flows', 'Security model', 'Reports & dashboards', 'Production support'],
  },
];

export const toolkit = [
  { title: 'AI and agents', sub: 'What the user talks to', items: ['Agentforce', 'Agent Builder', 'Topics and actions', 'Prompt Builder', 'Einstein Bots', 'Data Cloud'], accent: 'violet' },
  { title: 'Experience', sub: 'What the user sees', items: ['Lightning Web Components', 'Aura', 'Experience Cloud', 'Visualforce', 'JavaScript'] },
  { title: 'Logic and automation', sub: 'How work gets done', items: ['Apex', 'Batch and Queueable', 'Flows', 'OmniStudio', 'Trigger frameworks', 'Service and selector layers'] },
  { title: 'Integration', sub: 'How systems talk', items: ['REST and SOAP', 'Bulk API', 'Platform Events', 'Change Data Capture', 'Named Credentials', 'OAuth 2.0 and JWT', 'Canvas', 'HL7 and FHIR'] },
  { title: 'Data and security', sub: 'What it stands on', items: ['Data modeling', 'SOQL and SOSL', 'Sharing and OWD', 'Permission set groups', 'Field-level security', 'Shield and encryption'] },
  { title: 'Delivery', sub: 'How it ships', items: ['Salesforce DX', 'Salesforce CLI', 'Git', 'Copado', 'CI/CD pipelines', 'Jira and Confluence'] },
  { title: 'Consulting', sub: 'How it starts', items: ['Discovery workshops', 'Requirement gathering', 'Process mapping', 'Fit-gap analysis', 'Demos and POCs', 'Agile delivery'], accent: 'amber' },
];

export const clouds = [
  ['Sales Cloud', 'Leads, opportunities, CPQ'],
  ['Service Cloud', 'Omni-Channel, Entitlements, Knowledge'],
  ['Health Cloud', 'Patient 360, Care Plans'],
  ['Experience Cloud', 'Broker and customer portals'],
  ['Marketing Cloud', 'Journeys, Email Studio'],
  ['OmniStudio', 'OmniScripts, FlexCards'],
  ['Field Service', 'Configuration'],
  ['Agentforce', 'Agents, prompts, actions'],
];

export const certifications = [
  { track: 'Developer', name: 'Platform Developer II', code: 'PD II' },
  { track: 'Developer', name: 'Platform Developer I', code: 'PD I' },
  { track: 'Administrator', name: 'Platform Administrator II', code: 'ADM II' },
  { track: 'Administrator', name: 'Platform Administrator', code: 'ADM' },
  { track: 'AI', name: 'Agentforce Specialist', code: 'AGF', note: 'Formerly AI Specialist', ai: true },
  { track: 'AI', name: 'AI Associate', code: 'AI', ai: true },
  { track: 'Consultant', name: 'Sales Cloud Consultant', code: 'SCC' },
  { track: 'Foundations', name: 'Salesforce Certified Associate', code: 'ASC' },
];

export const ranger = {
  title: 'Trailhead 2× Ranger',
  text: 'Superbadges in Apex, Lightning Web Components, Process Automation and Integration.',
};

export const awards = [
  { by: 'Salesforce', title: 'Customer Success Award', text: 'For cross-team collaboration in driving customer outcomes.' },
  { by: 'Salesforce customers', title: 'Multiple positive CSAT ratings', text: 'From enterprise customers after guidance engagements.' },
  { by: 'Hexaview Technologies', title: 'Pat on the Back Award', text: 'For consistent delivery excellence.' },
  { by: 'Hexaview Technologies', title: 'Rise and Shine Award', text: 'For ownership, accountability and execution across projects.' },
];

export const education = [
  { yr: '2019 — 2023', title: 'B.E. Computer Engineering', text: 'Savitribai Phule Pune University' },
  { yr: 'TCS CodeVita · Season 10', title: 'Global rank 531', text: 'In Round 1, among 100,000+ participants.' },
  { yr: 'GeeksforGeeks', title: 'Technical Content Writer intern', text: 'Wrote programming articles while studying.' },
];

export const heading = {
  lede: "I'm working toward a Salesforce Application Architect role: owning the design of a solution end to end, and staying close to the customer while I do.",
  focus: [
    ['Data architecture', 'Data models and large data volumes that stay fast.'],
    ['Sharing and visibility', 'Security models that are correct and maintainable.'],
    ['Integration architecture', 'Choosing the right pattern for each system.'],
    ['AI on the platform', 'Agentforce designed in, not bolted on.'],
  ],
};

/* ---------- case-study deep dives (same order as `projects`) ----------
   stakeholders: who was in the room. VERIFY these against your memory.
   code: an ILLUSTRATIVE snippet of the pattern used, never client code.
   reflection: "what I'd do differently", in your own words. Hidden while empty. */
export const caseDetails = [
  {
    stakeholders: ['Complaints operations leads', 'Compliance (FCA obligations)', 'Service agents and team leads', 'Client IT'],
    reflection: '',
    code: { lang: 'apex', file: 'ComplaintMilestoneMonitor.cls', src: `// Illustrative pattern: escalate complaints approaching an FCA milestone breach
public with sharing class ComplaintMilestoneMonitor implements Schedulable {
    public void execute(SchedulableContext ctx) {
        Datetime warnAt = System.now().addHours(24);
        List<CaseMilestone> atRisk = [
            SELECT CaseId, MilestoneType.Name, TargetDate
            FROM CaseMilestone
            WHERE IsCompleted = false
              AND IsViolated = false
              AND TargetDate <= :warnAt
              AND Case.RecordType.DeveloperName = 'Complaint'
            WITH USER_MODE
        ];
        List<Case> toEscalate = new List<Case>();
        for (CaseMilestone m : atRisk) {
            toEscalate.add(new Case(Id = m.CaseId, Priority = 'High'));
        }
        update as user toEscalate;
    }
}` },
  },
  {
    stakeholders: ['Business process owners', 'Customer IT and architects', 'Salesforce Account Executives and Solution Engineers'],
    reflection: '',
    code: { lang: 'apex', file: 'GetOrderStatusAction.cls', src: `// Illustrative pattern: an Apex action an Agentforce agent can call
public with sharing class GetOrderStatusAction {
    public class Request {
        @InvocableVariable(required=true description='Order number the customer gave')
        public String orderNumber;
    }
    public class Response {
        @InvocableVariable(description='Status summary for the agent to relay')
        public String summary;
    }

    @InvocableMethod(label='Get Order Status' description='Looks up an order and returns its status')
    public static List<Response> run(List<Request> requests) {
        Set<String> numbers = new Set<String>();
        for (Request r : requests) numbers.add(r.orderNumber);

        Map<String, Order> byNumber = new Map<String, Order>();
        for (Order o : [SELECT OrderNumber, Status FROM Order
                        WHERE OrderNumber IN :numbers WITH USER_MODE]) {
            byNumber.put(o.OrderNumber, o);
        }

        List<Response> out = new List<Response>();
        for (Request r : requests) {
            Order o = byNumber.get(r.orderNumber);
            Response res = new Response();
            res.summary = (o == null)
                ? 'No order found for ' + r.orderNumber
                : 'Order ' + o.OrderNumber + ' is ' + o.Status;
            out.add(res);
        }
        return out;
    }
}` },
  },
  {
    stakeholders: ['Customer onboarding operations', 'Risk and compliance', 'KYC vendor technical teams'],
    reflection: '',
    code: { lang: 'apex', file: 'KycFacade.cls', src: `// Illustrative pattern: one Facade, one Strategy per KYC provider
public interface KycProvider {
    KycResult verify(Account customer);
}

public with sharing class KycFacade {
    private static final Map<String, Type> PROVIDERS = new Map<String, Type>{
        'ProviderA' => ProviderAKyc.class,
        'ProviderB' => ProviderBKyc.class
    };

    public static KycResult verify(Account customer, String providerKey) {
        Type t = PROVIDERS.get(providerKey);
        if (t == null) throw new KycException('Unknown provider: ' + providerKey);
        KycProvider provider = (KycProvider) t.newInstance();
        return provider.verify(customer); // callers never see provider details
    }
}

public with sharing class ProviderAKyc implements KycProvider {
    public KycResult verify(Account customer) {
        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:ProviderA_KYC/v1/verify'); // Named Credential
        req.setMethod('POST');
        req.setBody(JSON.serialize(new Map<String, Object>{ 'name' => customer.Name }));
        HttpResponse res = new Http().send(req);
        return KycResult.fromJson(res.getBody());
    }
}` },
  },
  {
    stakeholders: ['Loan officers', 'Lending platform vendor', 'Client IT and security (OAuth set-up)'],
    reflection: '',
    code: { lang: 'apex', file: 'LoanApplicationSync.cls', src: `// Illustrative pattern: push an application to the lending platform over REST
public with sharing class LoanApplicationSync implements Queueable, Database.AllowsCallouts {
    private final Id applicationId;
    public LoanApplicationSync(Id applicationId) { this.applicationId = applicationId; }

    public void execute(QueueableContext ctx) {
        Opportunity app = [SELECT Id, Amount, Account.Name FROM Opportunity
                           WHERE Id = :applicationId WITH USER_MODE];

        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:Lending_Platform/api/applications'); // OAuth 2.0 via Named Credential
        req.setMethod('POST');
        req.setHeader('Content-Type', 'application/json');
        req.setBody(JSON.serialize(new Map<String, Object>{
            'externalId' => app.Id,
            'applicant'  => app.Account.Name,
            'amount'     => app.Amount
        }));

        HttpResponse res = new Http().send(req);
        if (res.getStatusCode() >= 300) {
            throw new CalloutException('Lending sync failed: ' + res.getStatus());
        }
    }
}` },
  },
  {
    stakeholders: ['Brokers and end customers', 'Support team', 'Knowledge managers'],
    reflection: '',
    code: { lang: 'js', file: 'selfServiceCase.js', src: `// Illustrative pattern: deflect first, then open a case (Experience Cloud LWC)
import { LightningElement } from 'lwc';
import { createRecord } from 'lightning/uiRecordApi';
import searchArticles from '@salesforce/apex/KnowledgeSearch.search';

export default class SelfServiceCase extends LightningElement {
    subject = '';
    suggestions = [];

    async handleSubject(event) {
        this.subject = event.target.value;
        // Suggest Knowledge articles while the user types
        this.suggestions = this.subject.length > 3
            ? await searchArticles({ term: this.subject })
            : [];
    }

    async submit() {
        await createRecord({
            apiName: 'Case',
            fields: { Subject: this.subject, Origin: 'Portal' }
        });
        this.dispatchEvent(new CustomEvent('casecreated'));
    }
}` },
  },
  {
    stakeholders: ['Care coordinators', 'EHR and lab system owners', 'Clinical operations'],
    reflection: '',
    code: { lang: 'apex', file: 'FhirObservationMapper.cls', src: `// Illustrative pattern: map a FHIR Observation (lab result) to a Salesforce record
public with sharing class FhirObservationMapper {
    public static Lab_Result__c toRecord(Map<String, Object> fhir, Id patientId) {
        Map<String, Object> code = (Map<String, Object>) fhir.get('code');
        Map<String, Object> qty  = (Map<String, Object>) fhir.get('valueQuantity');

        return new Lab_Result__c(
            Patient__c  = patientId,
            Test_Name__c = (String) code.get('text'),
            Value__c    = (Decimal) qty.get('value'),
            Unit__c     = (String) qty.get('unit'),
            Status__c   = (String) fhir.get('status')
        );
    }
}` },
  },
  {
    stakeholders: ['Enterprise (.NET) application team', 'Data owners', 'Integration architects'],
    reflection: '',
    code: { lang: 'apex', file: 'AccountChangeTrigger.trigger', src: `// Illustrative pattern: react to Change Data Capture, fan out a Platform Event
trigger AccountChangeTrigger on AccountChangeEvent (after insert) {
    List<Account_Sync__e> events = new List<Account_Sync__e>();

    for (AccountChangeEvent change : Trigger.new) {
        EventBus.ChangeEventHeader header = change.ChangeEventHeader;
        if (header.changeType != 'CREATE' && header.changeType != 'UPDATE') continue;

        for (String recordId : header.recordIds) {
            events.add(new Account_Sync__e(
                Record_Id__c      = recordId,
                Change_Type__c    = header.changeType,
                Changed_Fields__c = String.join(header.changedFields, ',')
            ));
        }
    }
    if (!events.isEmpty()) EventBus.publish(events); // .NET subscribers listen on the bus
}` },
  },
];
