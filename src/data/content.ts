/**
 * Page copy shared between pages (homepage previews and full pages read the same data).
 * UK English. Only confirmed claims: no prices, accreditations, memberships, warranty terms,
 * testimonials or project histories belong here until Lex has approved them.
 */

export const heroCopy = {
  heading: 'Home extensions and renovations, carefully managed.',
  lead: 'Kitchen extensions and structural renovations across Scotland. Start with an idea or bring your architect’s plans. You’ll have a named point of contact, a clear scope and regular updates through to handover.',
};

/* ------------------------------------------------------------------ Services */

export const serviceTypes = [
  {
    id: 'kitchen-extensions',
    title: 'Kitchen extensions',
    text: 'Single-storey extensions that make room for a larger kitchen and dining space, usually with a stronger connection to the garden. We coordinate the structure, the new roof and glazing, and the junction with the existing house.',
  },
  {
    id: 'ground-floor-remodelling',
    title: 'Ground-floor structural remodelling',
    text: 'Opening up or reconfiguring the ground floor, including altering load-bearing walls. The structural design is coordinated before work starts, so you know what is changing and how it is supported.',
  },
  {
    id: 'substantial-renovations',
    title: 'Substantial renovations',
    text: 'Whole-floor or whole-house renovations where structure, services and finishes are all affected. We manage the work as one programme with one point of contact.',
  },
];

export const serviceRoutes = [
  {
    id: 'design-and-build',
    number: '01',
    title: 'Design & Build',
    kicker: 'For homeowners starting with an idea',
    summary:
      'You bring the idea and how you want to live in the house. We help shape the brief, coordinate the appointed architect and structural engineer, and carry the design through approvals into a detailed scope and quote.',
    suits: [
      'You know what is not working about your house but have not settled on a design.',
      'You would like one point of contact coordinating design, approvals and construction.',
      'You want cost and buildability considered from the earliest sketches.',
    ],
    coordinates: [
      'A feasibility review of your idea and your site.',
      'The brief and early concept options, with the appointed architect.',
      'Structural engineering input to the design.',
      'The planning and building warrant steps your project needs.',
      'Drawings, 3D models and video visualisation of the design, so you can see it before you commit.',
      'A detailed written scope and quote before the build starts.',
      'The build programme, weekly reporting and handover.',
    ],
    bring: [
      'What you would like to change, and why.',
      'Photographs of the house and garden, and any plans or surveys you already hold.',
      'A rough budget range and timing, if you are comfortable sharing them.',
      'Whether the house is listed or in a conservation area, if you know.',
    ],
  },
  {
    id: 'build-from-your-plans',
    number: '02',
    title: 'Build From Your Plans',
    kicker: 'For homeowners with drawings or an appointed architect',
    summary:
      'You already have drawings, or an architect is appointed. We review the plans for buildability, prepare a detailed scope and quote, and manage the build to handover, working with your architect throughout.',
    suits: [
      'You have drawings, or an architect who is preparing them.',
      'You want a builder to price and deliver a design that is already developed.',
      'Planning permission or a building warrant is in place or in progress.',
    ],
    coordinates: [
      'A review of drawings, specification and structural information for buildability.',
      'Questions to your architect where details are unclear or missing.',
      'A detailed written scope and quote.',
      'The build programme, weekly reporting and handover.',
      'Your architect remains responsible for the design where they are appointed to be.',
    ],
    bring: [
      'The drawings (PDF is fine) and your architect’s contact details.',
      'Structural calculations, planning or building warrant documents and any conditions.',
      'Specifications or finishes schedules, if they exist.',
      'Your target timing and, if you are comfortable sharing it, a budget range.',
    ],
  },
];

export const rolesInPlainEnglish = [
  {
    title: 'The appointed architect',
    text: 'Where your project involves design, an architect is appointed to prepare the design and the drawings, and is responsible for them. Whether you appoint them directly or through an arrangement with Braid & Hall is confirmed in writing before design work begins, so everyone knows who is responsible for what. Braid & Hall’s part is to coordinate, advise on buildability and cost, and deliver the build.',
  },
  {
    title: 'Drawings',
    text: 'Drawings explain what will be built. Planning drawings, building warrant drawings and construction details show different things and are prepared for different audiences. We will tell you which your project needs, and when.',
  },
  {
    title: 'Structural engineering',
    text: 'A structural engineer is needed whenever the structure changes, such as removing a load-bearing wall or forming a wide opening. The engineer’s calculations and details normally form part of the building warrant application and guide the work on site. Our Technical Director leads structural engineering and coordinates it with your architect.',
  },
  {
    title: 'Approvals',
    text: 'In Scotland, most extensions and structural alterations need a building warrant from the local authority, with some small works exempt. Planning permission is a separate consent and may or may not be needed. A listed building or a conservation area can need further consent. Who applies depends on the appointments agreed for your project. We help you understand what applies and plan the programme around it.',
  },
];

/* --------------------------------------------------------------- How we work */

export const processSteps = [
  {
    number: '01',
    id: 'enquiry-and-feasibility',
    title: 'Enquiry and feasibility',
    short: 'We talk through your goals, your site and the likely route.',
    happens:
      'You tell us about your project. We talk through your goals, the constraints of the house and site, the approvals that are likely to apply, and which route suits you: Design & Build or Build From Your Plans.',
    youSee: 'A clear view of the route we recommend, what it involves and what happens next.',
    youApprove: 'Whether to go further. There is no commitment at this stage.',
  },
  {
    number: '02',
    id: 'design-and-approvals',
    title: 'Design and approvals',
    short: 'The design is developed and the approvals your project needs are sought.',
    happens:
      'With your appointed architect and our structural engineering lead, the design is developed and the approvals your project needs are identified and sought. Depending on the project, that can include planning permission and a building warrant.',
    youSee: 'Design drawings, 3D models and a video visualisation, plus the materials direction and the structural approach.',
    youApprove: 'The design, before it goes forward for approvals and pricing.',
  },
  {
    number: '03',
    id: 'detailed-scope-and-quote',
    title: 'Detailed scope and quote',
    short: 'The approved design becomes a written scope and a quote.',
    happens:
      'The approved design becomes a detailed written scope, with allowances for anything not yet chosen, and a quote.',
    youSee: 'What is included, what is excluded and what is allowed for, in plain English.',
    youApprove: 'The scope and the quote, before any build agreement is made.',
  },
  {
    number: '04',
    id: 'build-and-weekly-reporting',
    title: 'Build and weekly reporting',
    short: 'Work starts on site with named responsibility and weekly updates.',
    happens:
      'Work starts on site with named site responsibility. Each week you receive an update on progress, what is next, any decisions needed from you and any changes.',
    youSee: 'The weekly update. Milestone invoices come with supporting evidence.',
    youApprove: 'Any change to cost or schedule, recorded and approved before it goes ahead.',
  },
  {
    number: '05',
    id: 'handover',
    title: 'Handover',
    short: 'We complete and check the work with you.',
    happens:
      'We complete and check the work with you, walk you through what has been built and hand over the documentation relevant to your project, such as completion paperwork where it applies.',
    youSee: 'A walk-through of the finished work and a list of anything outstanding, with dates.',
    youApprove: 'That the work is complete against the agreed scope.',
  },
];

export const changeControl = {
  intro:
    'Home projects change: a choice is revisited, or something unexpected turns up when walls are opened. What matters is that every change is visible and agreed.',
  steps: [
    'The change is written down: what is changing and why.',
    'The effect on cost and on the programme is stated.',
    'You approve it before the work goes ahead.',
    'Approved changes are listed in the weekly update and carried into the next milestone invoice.',
  ],
  safety:
    'If something unforeseen affects safety, we will tell you straight away and record what was done.',
};

export const milestoneEvidence = {
  intro:
    'Each milestone invoice is accompanied by a milestone record, so you can see what you are paying for before you pay it.',
  items: [
    'What has been completed, measured against the agreed scope.',
    'Dated progress photographs.',
    'Approved changes since the previous milestone.',
    'Any inspection or sign-off documents that relate to the milestone.',
    'The amount due, and how it relates to the agreed schedule.',
  ],
};

/* -------------------------------------------------------------------- Budget */

export const budgetItems = [
  {
    term: 'Build scope',
    text: 'What is physically being built, set out in a written scope. The more precisely it is defined, the more reliable the cost.',
  },
  {
    term: 'Allowances',
    text: 'Placeholder sums for items you have not chosen yet, such as kitchen units, tiles or light fittings. They are replaced by actual costs once you choose, so the total can rise or fall.',
  },
  {
    term: 'Professional fees',
    text: 'Architect, structural engineer, surveys and application fees. These usually sit alongside the build cost and depend on the appointments for your project.',
  },
  {
    term: 'Finishes',
    text: 'Flooring, joinery, sanitaryware, paint and similar. Finishes are where budgets most often move, so early selections help.',
  },
  {
    term: 'VAT',
    text: 'Shown separately where it applies. Whether it applies, and at what rate, depends on the work, and each quote states how it has been treated.',
  },
  {
    term: 'Contingency',
    text: 'A sum held for the unforeseen, such as ground conditions or hidden defects found when work opens up. It is spent only with your approval and is reported in the weekly update.',
  },
];

export const budgetNote =
  'We do not publish indicative prices on this site. Costs depend on scope, site and finishes, and a quote is issued only once there is a detailed scope to price.';

/* ----------------------------------------------------------------------- FAQ */

export const faqs = [
  {
    q: 'I already have plans. Can you build from them?',
    a: [
      'Yes. That is our Build From Your Plans route. We review the drawings and structural information, ask your architect about anything unclear, then prepare a detailed scope and quote.',
      'If the plans need further development before they can be priced or approved, we will tell you what is missing.',
    ],
  },
  {
    q: 'Can we live at home during the work?',
    a: [
      'Often, but it depends on the project. A rear extension may leave much of the house usable. Work to a kitchen, bathroom or heating, or a remodel of the whole ground floor, may not.',
      'We talk through your household and the likely disruption at the feasibility stage, and plan the sequence of work with you.',
    ],
  },
  {
    q: 'How does the Scottish building warrant fit in?',
    a: [
      'In Scotland, most extensions and structural alterations need a building warrant from the local authority. It is separate from planning permission, and some small works are exempt.',
      'The application generally follows the design stage, and work covered by the warrant should not start until it has been granted. Depending on the appointments agreed, your architect or another party prepares the application. We plan the programme around it.',
      'At the end of the work a completion certificate is submitted to the local authority. We agree at the start who prepares what.',
    ],
  },
  {
    q: 'What happens if the work changes?',
    a: [
      'Any change to scope, cost or schedule is written down, with its effect on cost and programme, and approved by you before it goes ahead. Approved changes appear in the weekly update and in the next milestone invoice.',
    ],
  },
  {
    q: 'What should I have ready for a first call?',
    a: [
      'A rough idea of what you would like to change and why, and the address or postcode of the property.',
      'Whether you have drawings or an architect. Your budget range and preferred timing, if you have them. Photographs, and whether the house is listed or in a conservation area, if you know.',
      'You do not need drawings or your full address for a first conversation. We will ask for those later.',
    ],
  },
];

/* ------------------------------------------------------------------ Projects */

export const illustrativeBriefs = [
  {
    id: 'rear-kitchen-extension',
    title: 'Rear kitchen extension to a stone-built house',
    brief:
      'A household wants a kitchen that opens onto the garden. The existing kitchen is a narrow room at the back of a stone house, cut off from the rest of the ground floor.',
    challenge:
      'Forming a wide opening in a load-bearing stone rear wall, joining new structure to old, and matching the extension’s levels to the garden and the existing floors.',
    scope:
      'A single-storey rear extension, a new structural opening with a steel beam to the engineer’s design, glazed doors to the garden, a rooflight, a new kitchen, and making good to the existing rooms affected.',
    outcome:
      'One light kitchen and dining space with direct garden access, and the original stone house still legible beside a clearly contemporary addition.',
    plan: 'extension',
  },
  {
    id: 'ground-floor-remodel',
    title: 'Ground-floor remodel of a traditional family house',
    brief:
      'A household wants a connected ground floor in place of a series of small rooms, with kitchen, dining and sitting areas that work together.',
    challenge:
      'Altering load-bearing internal walls, supporting the floors above, rerouting services and keeping the original features that matter.',
    scope:
      'Structural alterations to the ground floor, a new kitchen layout, reconfigured services, new flooring and decoration, with the sequence of work agreed so the household can plan how to live through it.',
    outcome:
      'A connected ground floor with defined spaces, structural alterations recorded and signed off, and original features kept where they work.',
    plan: 'remodel',
  },
];

export const caseStudyFormat = [
  { term: 'Original brief', text: 'What the homeowner asked for, in their own priorities.' },
  { term: 'Technical challenge', text: 'What made the project difficult, and how it was resolved.' },
  { term: 'Scope', text: 'What was built, and what was not.' },
  { term: 'Outcome', text: 'What the homeowner now has.' },
];

export const creditNote =
  'Each case study will name the people involved and their roles. Where individual team members completed work before Braid & Hall formed, it will be credited to them accurately, in the role they actually held.';

/* ------------------------------------------------------------ Visualisation */

export const visualisation = {
  eyebrow: 'See it before you commit',
  heading: 'Drawings, 3D models and video.',
  lead: 'Before any commitment starts, we show you what you are agreeing to. Alongside conventional drawings, we produce 3D models and contemporary video visualisations of your design, made with leading AI-assisted visualisation tools.',
  items: [
    {
      term: 'Drawings',
      text: 'Plans, elevations and sections that set out the layout, dimensions and construction in the conventional way.',
    },
    {
      term: '3D modelling',
      text: 'A three-dimensional model of your design, so you can see how the spaces connect and how light, volume and materials work together.',
    },
    {
      term: 'Video visualisation',
      text: 'A walk-through video of the proposed design in a polished, contemporary style, so you can experience the finished project before any work begins.',
    },
  ],
  note: 'Visualisations show design intent. Final materials, finishes, dimensions and cost are confirmed in the written scope and quote.',
};
