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
      'Design drawings, with 3D views and walkthroughs where the agreed design service includes them, so you can decide before approving the construction scope.',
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
    title: 'Drawings, 3D views and walkthroughs',
    text: 'These are provided where they are included in the agreed design service, and they help you decide before you approve the construction scope. What the design service includes, and what it costs, is agreed in writing before design work starts. They show design intent: final materials, finishes, dimensions and cost are confirmed in the written scope and quote.',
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
    youSee: 'Design drawings, plus 3D views and walkthroughs where the agreed design service includes them, with the materials direction and the structural approach.',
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
    youSee:
      'A walk-through of the finished work, a snagging list with agreed follow-up, and the relevant project documents. For a finished junction, surface or installation, you can see what it was checked against.',
    youApprove: 'That the work is complete against the agreed scope.',
  },
];

export const changeControl = {
  intro:
    'Home projects change: a choice is revisited, or something unexpected turns up when walls are opened. What matters is that every change is visible and agreed.',
  steps: [
    'The change is written down: what is changing and why.',
    'The effect on cost and on the programme is stated, with what the change covers and what it leaves out.',
    'Your approval is recorded before the changed work goes ahead.',
    'Approved changes are listed in the weekly update and charged once, in the milestone where the changed work is completed and evidenced.',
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
      'Any change to scope, cost or schedule is written down, with its effect on cost and programme, and approved by you before it goes ahead. Approved changes appear in the weekly update and are charged once, in the milestone where the changed work is completed and evidenced.',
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
    /** The one physical detail this brief explains. Tied to a check in the stage payment record on How We Work. */
    detail: {
      heading: 'Where the new glazing meets the original stone',
      decision:
        'The new glazed wall stops just short of the old stone, leaving a narrow, even gap closed with a flexible seal. A metal flashing across the gap is tucked into a mortar joint instead of being cut into the stone.',
      why: 'Stone and a metal frame move by different amounts with temperature and damp. A joint fixed hard to both can crack or let water in. A deliberate gap lets each move freely, leaves the original stone uncut, and shows plainly where old ends and new begins.',
      result:
        'The finish it is meant to achieve: a straight, even line the full height of the junction, with the stone face unmarked and no sealant smeared across it.',
      drawing: 'D-04',
      checks: [
        'The flashing is tucked into a mortar joint, with no cutting into the stone.',
        'The gap is even along its full height, to the width and tolerance stated on the drawing.',
        'The seal is continuous and neat, and none is left on the stone face.',
      ],
      checkNote:
        'Dated photographs are taken before the joint is covered. The same check is made again at handover.',
    },
    /** Link to the worked example for this brief on How We Work. */
    exampleHref: '/how-we-work/#examples',
    checkHref: '/how-we-work/#example-payment',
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

/**
 * Design-stage wording. Drawings, 3D views and walkthroughs come with the agreed design service, not with every
 * enquiry, and they help the homeowner decide before the construction scope is approved. Keep AI-assisted
 * production secondary to what the homeowner can see and decide.
 */
export const visualisation = {
  eyebrow: 'Design stage',
  heading: 'Drawings, 3D views and walkthroughs.',
  lead: 'Drawings, 3D views and walkthroughs are provided where they are included in the agreed design service. They help you decide before you approve the construction scope.',
  items: [
    {
      term: 'Drawings',
      text: 'Plans, elevations and sections that set out the layout, dimensions and construction in the conventional way.',
    },
    {
      term: '3D views',
      text: 'Where included, a three-dimensional view of your design, so you can see how the spaces connect and how light, volume and materials work together.',
    },
    {
      term: 'Walkthroughs',
      text: 'Where included, a short walk-through video of the proposed design, to help you picture the finished space before the construction scope is approved.',
    },
  ],
  note: 'What the design service includes, and what it costs, is agreed in writing before design work starts. Visualisations show design intent. Final materials, finishes, dimensions and cost are confirmed in the written scope and quote.',
  /** Secondary detail about how some visuals are made. Never lead with this. */
  production:
    'Some 3D views and walkthroughs are produced with AI-assisted tools. The drawings, the scope and the quote remain the record of what will be built.',
};

/* ------------------------------------------------------------- Home Detailing */

/** Homepage section, placed straight after the hero. */
export const homeDetailing = {
  eyebrow: 'Our approach to extensions and renovations',
  heading: 'Home Detailing by Braid & Hall',
  definition: 'Home Detailing is how Braid & Hall delivers home extensions and renovations.',
  body: 'We apply the same care to how your renovation is run as we do to how it’s finished.',
  points: [
    'See what’s included before you commit to the build.',
    'Approve changes with the cost and timing set out in writing.',
    'See the work behind each stage invoice before you pay.',
  ],
  cta: { label: 'See a sample project update', href: '/how-we-work/#example-weekly-update' },
  more: { label: 'What Home Detailing looks like in practice', href: '/how-we-work/#home-detailing' },
};

/** What the homeowner sees or approves, by point in the project. Only expectations the team can deliver. */
export const practiceRows = [
  {
    when: 'Before agreeing to the build',
    sees: 'The written scope, inclusions, exclusions, allowances and the basis for pricing. Design drawings or visualisations where they are included in the agreed design scope.',
  },
  {
    when: 'During the build',
    sees: 'A named contact and a weekly update showing progress, next steps, decisions needed and any effect on the programme or price.',
  },
  {
    when: 'When scope changes',
    sees: 'A written description of the change, its reason, its cost and its timing effect, and a record of your approval before the changed work goes ahead under the agreed process. If something unforeseen affects safety, we will tell you straight away and record what was done.',
  },
  {
    when: 'Before a stage payment',
    sees: 'The milestone record: the work completed against the agreed scope, dated photographs, relevant inspection or sign-off records where they apply, approved changes and the amount due.',
  },
  {
    when: 'At handover',
    sees: 'A walk-through, a snagging list with agreed follow-up and the relevant project documents. For a finished junction, surface or installation, you can see what it was checked against.',
  },
];

/* --------------------------------------------------------------- Worked example */

/**
 * One fictional project followed through four records. The figures are computed here so the stage payment
 * always reconciles with the change approval: agreed milestone + approved change = amount due. Fictional
 * figures, all on the same VAT basis, never published prices or internal costings.
 */
export const exampleFigures = {
  milestone: 12000,
  change: 480,
  due: 12000 + 480,
};
export const gbp = (n: number) => `£${n.toLocaleString('en-GB')}`;

/**
 * Change 01 is a first-fix-only change. The same title is used in the homepage preview, the week 6 update, the
 * written approval and the stage payment record, so the work that is priced, approved, completed, evidenced and
 * invoiced is one and the same. Second fix (final fittings, connection and testing) is outside the £480 and
 * outside Milestone 2: it is agreed separately and charged at Milestone 3.
 */
export const changeTitle = 'First-fix wiring for four additional socket points';

export const workedExample = {
  eyebrow: 'Worked example',
  heading: 'One project, followed from quote to stage payment.',
  lead: 'Four records from one fictional project: the scope and quote extract, a weekly update, a written change approval and a stage payment record. Each one picks up where the last left off, so you can see how they fit together.',
  fictionalLabel: 'Fictional example',
  fictionalNotice:
    'The house, the homeowner, the dates and every figure below are invented to show how the records work. This is not a real Braid & Hall project, quote or invoice, and the figures are not prices.',
  vatBasis:
    'All amounts in this example are shown excluding VAT. On a real quote or invoice, VAT is shown separately where it applies.',
  project: 'The illustrative rear kitchen extension to a stone-built house',
  briefHref: '/projects/#rear-kitchen-extension',
  localTag: 'Fictional example, not a real project',

  timeline: [
    {
      when: 'Weeks 1 to 3',
      what: 'Groundworks and foundations.',
      record: 'Milestone 1 record (not shown here).',
    },
    {
      when: 'Weeks 4 to 6',
      what: 'Extension walls built. The opening in the stone rear wall is formed and the steel beam installed.',
      record: 'Weekly update, week 6 (record 2). The homeowner asks for four additional socket points. Change 01 is awaiting a decision.',
    },
    {
      when: 'Weeks 7 to 8',
      what: 'Roof structure and covering, rooflight and glazed sliding doors. The extension is weathertight.',
      record: 'Change 01 is approved in week 7, before the first-fix wiring for the extra points starts (record 3).',
    },
    {
      when: 'Weeks 9 to 10',
      what: 'First-fix electrics, including the cabling and back boxes for the four extra socket points from Change 01, and first-fix plumbing.',
      record: '',
    },
    {
      when: 'End of week 10',
      what: 'Milestone 2 is complete.',
      record: 'Stage payment record, issued with the invoice (record 4).',
    },
    {
      when: 'After Milestone 2',
      what: 'Second fix and testing (Milestone 3): the sockets and switches are fitted, connected and tested. The four extra points are included once their second-fix change has been agreed separately.',
      record: 'Not part of the Milestone 2 payment record. Charged at Milestone 3.',
    },
  ],

  scope: {
    heading: 'Scope and quote extract',
    intro:
      'Every line is one of three kinds. Agreed scope is fixed and priced. A provisional allowance is a placeholder sum until you choose. Excluded work is not in the price at all.',
    rows: [
      {
        area: 'Structural opening',
        text: 'Steel beam and padstones to the engineer’s design, temporary support, making good.',
        kind: 'scope',
      },
      {
        area: 'Extension shell',
        text: 'Foundations, insulated walls, flat roof with rooflight, glazed sliding doors. The junction between the new glazing and the original stone is built to detail D-04.',
        kind: 'scope',
      },
      {
        area: 'Electrical first fix',
        text: 'Cabling and back boxes for the sockets and switches on the agreed electrical layout. Charged at Milestone 2.',
        kind: 'scope',
      },
      {
        area: 'Electrical second fix and testing',
        text: 'Fitting the sockets and switches on the agreed layout, connecting them and testing the circuits. Scheduled after Milestone 2 and charged at Milestone 3.',
        kind: 'scope',
      },
      {
        area: 'Kitchen units and appliances',
        text: 'Supply of units, worktops and appliances, fitted by us. The allowance is replaced by the actual cost once you choose.',
        kind: 'allowance',
      },
      {
        area: 'Garden landscaping',
        text: 'Not included. Paths, planting and garden levels outside the extension are not part of this price.',
        kind: 'excluded',
      },
      {
        area: 'Extra socket points requested later',
        text: 'Not included. A request becomes a written change that says what is covered at first fix and what at second fix, with each amount agreed before that work is instructed.',
        kind: 'excluded',
      },
    ],
    note: 'This extract leaves out the prices on purpose. The only figures in this example are in records 2 to 4.',
  },

  weekly: {
    heading: 'Weekly update: week 6',
    phase: 'Structure stage',
    from: 'From your named contact at Braid & Hall. A real update carries their name.',
    progress: [
      'Steel beam and padstones installed in the new opening in the stone rear wall. Temporary supports removed after the engineer’s inspection.',
      'Extension walls built up to roof level.',
    ],
    next: [
      'Roof structure and rooflight upstand (week 7).',
      'Roof covering, rooflight and glazed sliding doors (week 8).',
    ],
    decision:
      'Approve or decline Change 01, first-fix wiring for four additional socket points (two on the kitchen island, two on the garden wall), by Friday so that it can be included at first fix.',
    coversShort:
      'First fix only: the cabling and back boxes. Fittings, connection and testing are second fix, agreed separately.',
    covers:
      'First fix only: the cabling and back boxes for the four points. Final socket fittings, connection and testing are second fix. They are not in this amount and will be priced and agreed with you separately before they are instructed.',
    programme: 'On programme. The Milestone 2 record is due at the end of week 10.',
    slot: 'Dated photographs would go here: the beam and padstones in place, and the walls at roof level. A real update attaches them.',
  },

  change: {
    heading: 'Written change approval: Change 01',
    ref: 'Change 01',
    status: 'Approved',
    slot: 'Illustrative. A real record carries the homeowner’s signed or emailed approval, and its date, here, with the electrical layout marking the four agreed locations.',
    rows: [
      { term: 'Reference', text: `Change 01: ${changeTitle.toLowerCase()}.` },
      { term: 'Requested', text: 'Week 6, by the homeowner.' },
      {
        term: 'Reason',
        text: 'Two extra socket points are wanted on the kitchen island and two on the garden wall, beyond the positions on the agreed electrical layout.',
      },
      {
        term: 'Scope: included',
        text: 'Supply and install the cabling and back boxes for four additional socket points at the agreed locations, marked on the electrical layout issued with this approval. Nothing else changes.',
      },
      {
        term: 'Scope: not included',
        text: 'Final socket fittings, connection and testing. They are scheduled for second fix, after Milestone 2, and are excluded from this change.',
      },
      { term: 'Price effect', text: `+${gbp(480)}, excluding VAT, for the first-fix wiring only.` },
      {
        term: 'Second fix',
        text: 'Priced and agreed separately, in writing, before it is instructed. It is charged at Milestone 3, not in Milestone 2.',
      },
      {
        term: 'Programme effect',
        text: 'None. The wiring goes in during the first-fix electrics in weeks 9 to 10, which are already in the programme.',
      },
      {
        term: 'Evidence at completion',
        text: 'Dated photographs of the cabling and back boxes at all four locations, taken before they are covered, checked against the agreed locations and this written approval.',
      },
      {
        term: 'Approval',
        text: 'Approved by the homeowner in week 7 (recorded in this fictional example). The work was not started before this approval.',
      },
    ],
  },

  payment: {
    heading: 'Stage payment record: Milestone 2',
    phase: 'Shell and first fix complete, end of week 10.',
    done: [
      {
        item: 'Structural opening formed and steel beam installed.',
        when: 'Week 6',
        evidence: 'Dated photographs. The engineer’s inspection note.',
      },
      {
        item: 'Extension walls, roof structure, roof covering and rooflight.',
        when: 'Weeks 6 to 8',
        evidence: 'Dated photographs of each item.',
      },
      {
        item: 'Glazed sliding doors fitted and the extension weathertight.',
        when: 'Week 8',
        evidence:
          'Checked against detail D-04: flashing in a mortar joint, even gap, neat seal. Dated photographs taken before the joint was covered.',
        detail: true,
      },
      {
        item: 'First-fix electrics and plumbing.',
        when: 'Weeks 9 to 10',
        evidence: 'Dated photographs. Any inspection or sign-off record that applies at this stage.',
      },
      {
        item: `Change 01: ${changeTitle.toLowerCase()}, approved in week 7.`,
        when: 'Weeks 9 to 10',
        evidence:
          'Dated photographs of the cabling and back boxes at all four agreed locations, taken before they were covered and checked against the locations in the written approval (record 3). Illustrative only: a real record attaches the photographs.',
      },
    ],
    notIncludedHeading: 'Not in this milestone',
    notIncluded: [
      'Second fix: final socket and switch fittings, connection and testing, including the four Change 01 points. Scheduled for Milestone 3 and not charged here. The second-fix work for the four points is agreed separately, in writing, before it is instructed.',
    ],
    slot: 'The evidence items above are illustrative. In a real record they are attached or linked, not described. Genuine photographs and sign-offs appear only on real projects.',
    amountsHeading: 'Amount due',
    pendingNote: 'Changes not yet approved are not included. In this example there are none.',
    chargeNote:
      'Change 01 is charged in this milestone only, because its first-fix work is complete and evidenced here. Its second-fix work is charged once, at Milestone 3, under its own agreed amount, so nothing is invoiced twice.',
    checkNote: 'Where the detail is explained',
  },
};
