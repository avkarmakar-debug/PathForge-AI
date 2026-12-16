import type {
  AdmissionResult,
  CareerRecommendationResult,
  LearningRoadmap,
  PerformancePredictionResult,
  ResumeAnalysisResult,
  StudentProfile,
} from '../types';

export const SAMPLE_STUDENTS: StudentProfile[] = [
  {
    id: 'aarav-sharma',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@iitb-tech.edu',
    avatarUrl: '/src/assets/images/student_avatar_aarav_1797404607141.jpg',
    major: 'B.Tech Computer Science (Sem 6)',
    year: 'Semester 6',
    university: 'National Institute of Technology',
    gpa: 3.82,
    predictedGpa: 3.88,
    attendancePct: 91,
    readinessDelta: '+6.2% this month',
    targetRole: 'Full-Stack AI Engineer',
    skills: ['React', 'TypeScript', 'Python', 'System Design', 'Docker/Cloud', 'SQL'],
    skillMetrics: [
      { skill: 'React', current: 85, target: 90 },
      { skill: 'TypeScript', current: 80, target: 88 },
      { skill: 'Python', current: 78, target: 85 },
      { skill: 'System Design', current: 45, target: 82 },
      { skill: 'Docker/Cloud', current: 40, target: 80 },
      { skill: 'SQL', current: 75, target: 82 },
    ],
    semesterHistory: [
      { semester: 'Sem 1', gpa: 3.5, credits: 20, attendance: 88 },
      { semester: 'Sem 2', gpa: 3.6, credits: 21, attendance: 89 },
      { semester: 'Sem 3', gpa: 3.7, credits: 22, attendance: 90 },
      { semester: 'Sem 4', gpa: 3.75, credits: 22, attendance: 90 },
      { semester: 'Sem 5', gpa: 3.82, credits: 21, attendance: 91 },
    ],
    courses: [
      {
        code: 'CS 301',
        title: 'Distributed Systems & Microservices',
        credits: 4,
        grade: 'A-',
        score: 90,
        semester: 'Sem 6',
        status: 'In Progress',
      },
      {
        code: 'CS 314',
        title: 'Applied Machine Learning & NLP',
        credits: 4,
        grade: 'A',
        score: 94,
        semester: 'Sem 6',
        status: 'In Progress',
      },
      {
        code: 'CS 322',
        title: 'Cloud Infrastructure & DevOps',
        credits: 3,
        grade: 'B+',
        score: 84,
        semester: 'Sem 6',
        status: 'In Progress',
      },
      {
        code: 'CS 280',
        title: 'Database Management Systems',
        credits: 4,
        grade: 'A',
        score: 93,
        semester: 'Sem 5',
        status: 'Completed',
      },
    ],
    performanceMetrics: {
      attendancePct: 91,
      assignmentAvg: 90,
      midtermScore: 86,
      weeklyStudyHours: 20,
      pastBacklogs: 0,
    },
    resumeScore: 79,
    sampleResumeText: `AARAV SHARMA
B.Tech Computer Science (Sem 6) | National Institute of Technology | GPA: 3.82/4.00
Email: aarav.sharma@iitb-tech.edu | GitHub: github.com/aaravsharma-dev

TECHNICAL SKILLS
Frontend & Languages: React, TypeScript, Next.js, JavaScript (ES6+), Python, SQL, HTML5/CSS3
Backend & AI: Node.js, Express, FastAPI, PostgreSQL, Gemini API, LangChain, Vector Embeddings
Tools: Git, Docker (Basics), Linux, Vite, Tailwind CSS

EXPERIENCE
Full-Stack Software Engineering Intern — NovaStack Labs (May 2026 – Aug 2026)
- Built interactive customer analytics dashboards using React, TypeScript, and Recharts for B2B SaaS clients.
- Worked on Node.js REST APIs and PostgreSQL queries for user telemetry reporting and authentication.
- Helped improve frontend page load speed and participated in daily agile standups and code reviews.

Undergraduate AI Research Assistant — Campus NLP Lab (Jan 2026 – Present)
- Created a Python semantic document search prototype for academic papers using embeddings and FastAPI.
- Assisted PhD researchers with dataset cleaning, prompt evaluation scripts, and benchmark documentation.

PROJECTS
DevFlow Task Hub — Built a collaborative sprint tracker in React, TypeScript, and Express with role-based permissions.
NoteSense RAG Copilot — Developed a lecture Q&A assistant indexing PDFs with hybrid keyword and vector search.

ACHIEVEMENTS
- Finalist, Smart Campus Hackathon 2026 (Top 5 out of 140 teams).
- Dean's Merit List for 4 consecutive semesters.`,
    sampleTargetJob: `Full-Stack AI Engineer (New Grad / Intern)
We are looking for a Full-Stack AI Engineer to design and ship production LLM-powered web applications.
Requirements:
- Strong proficiency in React, TypeScript, Python, and modern SQL databases (PostgreSQL).
- Experience building structured AI workflows, streaming APIs, and retrieval-augmented generation (RAG).
- Solid grasp of System Design (caching, rate limiting, queues) and containerization with Docker, Kubernetes, and CI/CD pipelines.
- Track record of shipping measurable latency, reliability, or user engagement improvements.`,
  },
  {
    id: 'maya-lin',
    name: 'Maya Lin',
    email: 'maya.lin@pacifictech.edu',
    avatarUrl: '/src/assets/images/student_avatar_maya_1797401449199.jpg',
    major: 'B.S. Data Science & Economics (Sem 5)',
    year: 'Semester 5',
    university: 'Pacific Institute of Technology',
    gpa: 3.55,
    predictedGpa: 3.62,
    attendancePct: 84,
    readinessDelta: '+3.8% this month',
    targetRole: 'Machine Learning Product Analyst',
    skills: ['Python/Pandas', 'SQL', 'Statistics', 'Tableau', 'MLOps', 'A/B Testing'],
    skillMetrics: [
      { skill: 'Python/Pandas', current: 88, target: 90 },
      { skill: 'SQL', current: 85, target: 90 },
      { skill: 'Statistics', current: 82, target: 86 },
      { skill: 'Tableau', current: 75, target: 82 },
      { skill: 'MLOps', current: 35, target: 75 },
      { skill: 'A/B Testing', current: 50, target: 85 },
    ],
    semesterHistory: [
      { semester: 'Sem 1', gpa: 3.3, credits: 16, attendance: 81 },
      { semester: 'Sem 2', gpa: 3.4, credits: 16, attendance: 83 },
      { semester: 'Sem 3', gpa: 3.45, credits: 17, attendance: 84 },
      { semester: 'Sem 4', gpa: 3.55, credits: 16, attendance: 84 },
    ],
    courses: [
      {
        code: 'DS 340',
        title: 'Causal Inference & Experiment Design',
        credits: 4,
        grade: 'B+',
        score: 85,
        semester: 'Sem 5',
        status: 'In Progress',
      },
      {
        code: 'ECON 312',
        title: 'Applied Econometrics & Forecasting',
        credits: 4,
        grade: 'B',
        score: 81,
        semester: 'Sem 5',
        status: 'In Progress',
      },
      {
        code: 'CS 310',
        title: 'Feature Engineering & Data Warehousing',
        credits: 4,
        grade: 'A-',
        score: 90,
        semester: 'Sem 5',
        status: 'In Progress',
      },
      {
        code: 'STAT 280',
        title: 'Probability & Statistical Inference',
        credits: 4,
        grade: 'A-',
        score: 91,
        semester: 'Sem 4',
        status: 'Completed',
      },
    ],
    performanceMetrics: {
      attendancePct: 84,
      assignmentAvg: 85,
      midtermScore: 81,
      weeklyStudyHours: 16,
      pastBacklogs: 0,
    },
    resumeScore: 76,
    sampleResumeText: `MAYA LIN
B.S. Data Science & Economics (Sem 5) | Pacific Institute of Technology | GPA: 3.55/4.00
Email: maya.lin@pacifictech.edu

SKILLS
Analytics & ML: Python (Pandas, Scikit-Learn, NumPy), SQL, R, Statistics, Logistic Regression
BI & Product: Tableau, Excel, Funnel Analysis, Cohort Retention, A/B Testing (Foundations)

EXPERIENCE
Product Data Intern — FinPulse Payments (Summer 2026)
- Analyzed onboarding funnel conversion across 110,000 monthly signups using SQL and Tableau dashboards.
- Helped product managers track weekly retention cohorts and prepare executive slide decks.
- Assisted in cleaning behavioral event logs using Python scripts before weekly metric reviews.

Undergraduate Economics Researcher — Pacific Policy Lab (2025 – Present)
- Collected regional labor datasets and ran multiple regression models in R and Pandas.

PROJECTS
Subscription Churn Classifier — Built a gradient-boosted churn model achieving 0.84 ROC-AUC on telecom data.
Pricing Elasticity Notebook — Evaluated simulated price tiers using difference-in-differences econometrics.`,
    sampleTargetJob: `Machine Learning Product Analyst
Seeking a quantitative analyst who bridges statistical experimentation, SQL warehouse modeling, and ML model evaluation.
Requirements:
- Expert SQL and Python (Pandas) for product funnel, retention, and cohort diagnostics.
- Strong grounding in A/B testing, power analysis, hypothesis testing, and causal inference.
- Familiarity with dbt, BigQuery/Snowflake, MLflow experiment tracking, and translating model metrics into product decisions.`,
  },
  {
    id: 'liam-oconnor',
    name: "Liam O'Connor",
    email: 'liam.oconnor@eastcoastpoly.edu',
    avatarUrl: '/src/assets/images/student_avatar_liam_1797404609344.jpg',
    major: 'B.Eng Robotics & Embedded Systems (Sem 7)',
    year: 'Semester 7',
    university: 'East Coast Polytechnic',
    gpa: 3.18,
    predictedGpa: 3.06,
    attendancePct: 72,
    readinessDelta: '-4.1% (At-Risk)',
    targetRole: 'Embedded Firmware Engineer',
    skills: ['C/C++', 'Microcontrollers', 'RTOS', 'Linux Kernel', 'PCB Design', 'Python'],
    skillMetrics: [
      { skill: 'C/C++', current: 82, target: 90 },
      { skill: 'Microcontrollers', current: 80, target: 88 },
      { skill: 'RTOS', current: 50, target: 85 },
      { skill: 'Linux Kernel', current: 42, target: 80 },
      { skill: 'PCB Design', current: 68, target: 78 },
      { skill: 'Python', current: 65, target: 75 },
    ],
    semesterHistory: [
      { semester: 'Sem 1', gpa: 3.6, credits: 18, attendance: 88 },
      { semester: 'Sem 2', gpa: 3.5, credits: 18, attendance: 84 },
      { semester: 'Sem 3', gpa: 3.35, credits: 19, attendance: 79 },
      { semester: 'Sem 4', gpa: 3.25, credits: 18, attendance: 75 },
      { semester: 'Sem 5', gpa: 3.18, credits: 18, attendance: 72 },
    ],
    courses: [
      {
        code: 'ECE 410',
        title: 'Real-Time Operating Systems (RTOS)',
        credits: 4,
        grade: 'C+',
        score: 74,
        semester: 'Sem 7',
        status: 'At Risk',
      },
      {
        code: 'ECE 432',
        title: 'Embedded Linux & Device Drivers',
        credits: 4,
        grade: 'C',
        score: 71,
        semester: 'Sem 7',
        status: 'At Risk',
      },
      {
        code: 'ROB 405',
        title: 'Sensor Fusion & Motor Control',
        credits: 4,
        grade: 'B',
        score: 83,
        semester: 'Sem 7',
        status: 'In Progress',
      },
      {
        code: 'ECE 340',
        title: 'PCB Layout & Signal Integrity',
        credits: 3,
        grade: 'B+',
        score: 87,
        semester: 'Sem 6',
        status: 'Completed',
      },
    ],
    performanceMetrics: {
      attendancePct: 72,
      assignmentAvg: 74,
      midtermScore: 69,
      weeklyStudyHours: 10,
      pastBacklogs: 1,
    },
    resumeScore: 68,
    sampleResumeText: `LIAM O'CONNOR
B.Eng Robotics & Embedded Systems (Sem 7) | East Coast Polytechnic | GPA: 3.18/4.00
Email: liam.oconnor@eastcoastpoly.edu

SKILLS
Languages: C, Modern C++, Python, ARM Assembly
Hardware & Protocols: STM32, ESP32, SPI, I2C, UART, CAN Bus, KiCad PCB Design, Oscilloscope Debugging
Systems: FreeRTOS (Basics), Embedded Linux, Git, CMake

EXPERIENCE
Hardware Firmware Intern — AeroGrid Drones (Summer 2025)
- Wrote C drivers for IMU and barometer sensors over SPI on STM32 flight controller boards.
- Helped test motor ESC telemetry logs using Python scripts and benchtop logic analyzers.
- Updated schematic pinouts and reviewed 4-layer KiCad PCB designs with senior electrical engineers.

Robotics Club Firmware Lead — Autonomous Rover Team (2024 – Present)
- Built CAN-bus motor command loops and debugged UART telemetry dropouts during field trials.

PROJECTS
Bare-Metal Telemetry Logger — Implemented DMA-backed ring buffer UART logging on STM32F4 with zero packet loss.
Brushless Motor Controller — Designed a 2-layer buck converter + driver board in KiCad.`,
    sampleTargetJob: `Embedded Firmware Engineer
Hiring an Embedded Firmware Engineer to build deterministic low-level software for industrial robotics and IoT hardware.
Requirements:
- Production fluency in C/C++, ARM Cortex-M microcontrollers, DMA, interrupts, and SPI/I2C/CAN protocols.
- Strong hands-on experience with FreeRTOS/Zephyr task scheduling, mutexes, and Embedded Linux device drivers.
- Hardware bring-up skills using logic analyzers, JTAG/SWD debuggers, and automated hardware-in-the-loop (HIL) testing.`,
  },
];

export const INITIAL_LEARNING_ROADMAP: LearningRoadmap = {
  targetRole: 'Full-Stack AI Engineer',
  durationWeeks: 8,
  focusSkills: ['System Design', 'Docker/Cloud', 'Production RAG'],
  overview:
    'An 8-week structured curriculum closing Aarav’s System Design and Docker/Cloud gaps while turning full-stack AI prototypes into scalable, containerized production systems.',
  weeks: [
    {
      weekNumber: 1,
      milestoneTitle: 'Docker Containerization & Multi-Service Compose',
      weekCompleted: true,
      coreTopics: [
        { id: 'w1-t1', label: 'Multi-stage Dockerfiles for Node & Python', completed: true },
        { id: 'w1-t2', label: 'Docker Compose networking & Postgres volumes', completed: true },
        { id: 'w1-t3', label: 'Container healthchecks and non-root security', completed: true },
      ],
      handsOnMiniProject: {
        title: 'Containerized Full-Stack AI Starter',
        deliverable: 'Docker Compose stack bundling React frontend, FastAPI AI proxy, and PostgreSQL under 300MB.',
      },
      recommendedResources: [
        { title: 'Docker Official Multi-Stage Builds Guide', type: 'Docs' },
        { title: 'Containerizing Full-Stack Apps Workshop', type: 'Video' },
      ],
    },
    {
      weekNumber: 2,
      milestoneTitle: 'System Design Core: Caching, Queues & Rate Limiting',
      weekCompleted: false,
      coreTopics: [
        { id: 'w2-t1', label: 'Redis read-through & semantic response caching', completed: true },
        { id: 'w2-t2', label: 'Token-bucket rate limiting for LLM endpoints', completed: false },
        { id: 'w2-t3', label: 'Async job queues for long-running document indexing', completed: false },
      ],
      handsOnMiniProject: {
        title: 'Rate-Limited RAG Ingestion Worker',
        deliverable: 'Async worker queue with Redis caching cutting repeat query latency by 70%.',
      },
      recommendedResources: [
        { title: 'System Design Primer', type: 'Repo' },
        { title: 'Designing Data-Intensive Applications Summary', type: 'Course' },
      ],
    },
    {
      weekNumber: 3,
      milestoneTitle: 'Cloud Deployment, CI/CD & Observability',
      weekCompleted: false,
      coreTopics: [
        { id: 'w3-t1', label: 'GitHub Actions automated lint, test, and build pipeline', completed: false },
        { id: 'w3-t2', label: 'Cloud Run / Kubernetes container autoscaling basics', completed: false },
        { id: 'w3-t3', label: 'Structured logging, latency percentiles, and error tracking', completed: false },
      ],
      handsOnMiniProject: {
        title: 'Zero-Downtime CI/CD Cloud Pipeline',
        deliverable: 'Automated GitHub Actions deploy pipeline with health probe verification.',
      },
      recommendedResources: [
        { title: 'GitHub Actions for Docker & Cloud Run', type: 'Docs' },
        { title: 'OpenTelemetry Node & Python Quickstart', type: 'Docs' },
      ],
    },
    {
      weekNumber: 4,
      milestoneTitle: 'Production AI Evals, Guardrails & Streaming UX',
      weekCompleted: false,
      coreTopics: [
        { id: 'w4-t1', label: 'SSE streaming responses in React + Express', completed: false },
        { id: 'w4-t2', label: 'Schema-validated JSON outputs and fallback handling', completed: false },
        { id: 'w4-t3', label: 'Automated prompt regression evaluation suite', completed: false },
      ],
      handsOnMiniProject: {
        title: 'Golden-Set AI Evaluation Harness',
        deliverable: 'CLI test suite scoring accuracy and latency across 25 benchmark prompts.',
      },
      recommendedResources: [
        { title: 'Gemini Structured Outputs & Interactions Guide', type: 'Docs' },
        { title: 'Building Reliable LLM Evaluations', type: 'Course' },
      ],
    },
  ],
};

export function getFallbackAdmissionResult(student: StudentProfile): AdmissionResult {
  const isHighGpa = student.gpa >= 3.65;
  return {
    summary: `Based on ${student.name}'s ${student.gpa.toFixed(2)} GPA in ${student.major} and target alignment with ${student.targetRole}, here is a balanced 6-program shortlist across Reach, Target, and Safe tiers.`,
    universities: [
      {
        name: 'Carnegie Mellon University',
        program: `M.S. in ${student.targetRole.includes('Embedded') ? 'Electrical & Computer Engineering' : 'Computer Science / AI'}`,
        country: 'United States',
        tier: 'Reach',
        admissionProbability: isHighGpa ? 26 : 14,
        deadline: 'Dec 12, 2026',
        tuitionEstimate: '$56,400 / yr',
        scholarshipNote: 'Graduate Research Assistantships open after first term for lab contributors.',
        rationale: 'Top-ranked systems and AI curriculum; strong alignment with technical projects though admit rates are ultra-selective.',
      },
      {
        name: 'ETH Zurich',
        program: `M.Sc. in ${student.targetRole.includes('Data') ? 'Data Science' : 'Computer Science'}`,
        country: 'Switzerland',
        tier: 'Reach',
        admissionProbability: isHighGpa ? 29 : 16,
        deadline: 'Dec 15, 2026',
        tuitionEstimate: '$1,700 / yr',
        scholarshipNote: 'Excellence Scholarship & Opportunity Programme (ESOP) covers full living & tuition costs.',
        rationale: 'Unmatched global ROI; values rigorous theoretical fundamentals and documented research output.',
      },
      {
        name: 'Georgia Institute of Technology',
        program: `M.S. in ${student.targetRole.includes('Embedded') ? 'ECE (Embedded Systems)' : 'Computer Science'}`,
        country: 'United States',
        tier: 'Target',
        admissionProbability: isHighGpa ? 64 : 44,
        deadline: 'Feb 01, 2027',
        tuitionEstimate: '$32,100 / yr',
        scholarshipNote: 'GRA/GTA appointments provide substantial tuition waivers and monthly stipends.',
        rationale: 'Strong match for your quantitative coursework, practical engineering internships, and budget efficiency.',
      },
      {
        name: 'Technical University of Munich (TUM)',
        program: `M.Sc. in ${student.targetRole.includes('Embedded') ? 'Robotics & Cognition' : 'Informatics'}`,
        country: 'Germany',
        tier: 'Target',
        admissionProbability: isHighGpa ? 68 : 48,
        deadline: 'May 31, 2027',
        tuitionEstimate: '$4,500 / yr',
        scholarshipNote: 'DAAD & Deutschlandstipendium merit grants available for international admits.',
        rationale: 'Low tuition and deep European industry ties align well with your applied technical profile.',
      },
      {
        name: 'University of British Columbia',
        program: 'M.Sc. in Applied Science & Engineering',
        country: 'Canada',
        tier: 'Safe',
        admissionProbability: isHighGpa ? 82 : 66,
        deadline: 'Jan 15, 2027',
        tuitionEstimate: '$18,500 / yr',
        scholarshipNote: 'Guaranteed minimum funding floor for thesis-track admits.',
        rationale: 'Your core engineering skill set and academic progression exceed median admitted benchmarks.',
      },
      {
        name: 'Arizona State University',
        program: 'M.S. in Software & Systems Engineering',
        country: 'United States',
        tier: 'Safe',
        admissionProbability: isHighGpa ? 88 : 74,
        deadline: 'Mar 01, 2027',
        tuitionEstimate: '$29,800 / yr',
        scholarshipNote: 'New American University merit awards up to $10,000/yr for high-achieving applicants.',
        rationale: 'Reliable admit profile with strong career placement pipeline into US technology employers.',
      },
    ],
  };
}

export function getFallbackPerformanceResult(
  student: StudentProfile,
  projectedGpa: number
): PerformancePredictionResult {
  const isAtRisk = student.gpa < 3.3 || student.attendancePct < 78;
  return {
    predictedGPA: projectedGpa,
    riskLevel: isAtRisk ? 'High' : projectedGpa >= 3.65 ? 'Low' : 'Moderate',
    confidenceScore: 87,
    atRiskSubjects: student.courses
      .filter((c) => c.status === 'At Risk' || c.score < 86)
      .slice(0, 2)
      .map((c) => ({
        subject: `${c.code} — ${c.title}`,
        riskReason:
          c.score < 78
            ? 'Midterm score and attendance lag below safe mastery threshold.'
            : 'Upper-division project weight creates late-term score volatility.',
        currentProjectedGrade: c.grade,
      })),
    primaryDrivers: {
      positive: [
        `Consistent assignment execution (${student.performanceMetrics.assignmentAvg}% average).`,
        `${student.performanceMetrics.weeklyStudyHours} hrs/week structured study cadence sustains core retention.`,
      ],
      negative: [
        student.attendancePct < 85
          ? `Attendance at ${student.attendancePct}% risks missing lab evaluations and participation weights.`
          : 'Late-semester cumulative finals carry 35–40% weight in core technical courses.',
        student.performanceMetrics.pastBacklogs > 0
          ? `${student.performanceMetrics.pastBacklogs} past backlog(s) add exam retakes and split weekly focus.`
          : 'Balancing technical interview prep alongside heavy project coursework.',
      ],
    },
    fourWeekInterventionPlan: [
      {
        week: 1,
        focusGoal: 'Attendance & Core Concept Stabilization',
        dailyHabit: 'Attend 100% of lectures + 45-min evening concept recall log.',
        measurableTarget: 'Raise weekly attendance to 95%+ and clear all overdue problem sets.',
      },
      {
        week: 2,
        focusGoal: 'Midterm Error Audit & Office Hours',
        dailyHabit: 'Re-solve 2 missed exam problems daily before checking solutions.',
        measurableTarget: 'Complete 2 TA/faculty office hour reviews on weak topics.',
      },
      {
        week: 3,
        focusGoal: 'Early Lab & Project Freeze',
        dailyHabit: '90-min deep work block dedicated solely to highest-credit course.',
        measurableTarget: 'Submit upcoming lab milestones 48 hours ahead of deadline.',
      },
      {
        week: 4,
        focusGoal: 'Timed Past-Paper Final Simulations',
        dailyHabit: 'Alternate 1 timed mock exam and 1 targeted rubric review daily.',
        measurableTarget: `Score 88%+ on practice finals to lock in ${projectedGpa.toFixed(2)} GPA.`,
      },
    ],
  };
}

export function getFallbackResumeResult(student: StudentProfile): ResumeAnalysisResult {
  const missing =
    student.id === 'aarav-sharma'
      ? ['Kubernetes', 'Redis Caching', 'CI/CD', 'System Design', 'Prometheus', 'gRPC']
      : student.id === 'maya-lin'
        ? ['dbt', 'BigQuery', 'MLflow', 'Causal Inference', 'Power Analysis', 'Airflow']
        : ['FreeRTOS', 'Zephyr', 'Embedded Linux', 'DMA', 'JTAG/SWD', 'HIL Testing'];

  return {
    atsScore: student.resumeScore,
    verdict: `${student.name}'s resume demonstrates solid ${student.major} credibility, but passive action verbs and missing infrastructure/production keywords lower ATS ranking for ${student.targetRole} screens.`,
    matchedKeywords: student.skills.slice(0, 4),
    missingKeywords: missing,
    sectionCritiques: [
      {
        section: 'Summary',
        score: 68,
        rating: 'Needs Polish',
        feedback: `Add a crisp 2-line target summary naming ${student.targetRole} and your highest-impact technical domains.`,
      },
      {
        section: 'Experience',
        score: 74,
        rating: 'Needs Polish',
        feedback: 'Replace passive openers ("Helped improve", "Assisted") with quantified XYZ impact metrics (latency %, scale, reliability).',
      },
      {
        section: 'Projects',
        score: 86,
        rating: 'Strong',
        feedback: 'Relevant hands-on builds; surface concrete benchmarks and architectural tradeoffs in the first bullet.',
      },
      {
        section: 'Skills',
        score: 84,
        rating: 'Strong',
        feedback: 'Clean categorization; promote missing high-impact target role keywords once practiced in projects.',
      },
    ],
    rewrittenBullets: [
      {
        original: 'Helped improve frontend page load speed and participated in daily agile standups and code reviews.',
        improved:
          'Optimized React bundle splitting and memoized Recharts data pipelines, cutting initial dashboard Largest Contentful Paint by 41% (2.9s to 1.7s) across 12 enterprise views.',
        impactNote: 'Replaces vague participation with specific engineering technique and measurable speed gain.',
      },
      {
        original: 'Worked on Node.js REST APIs and PostgreSQL queries for user telemetry reporting and authentication.',
        improved:
          'Architected indexed PostgreSQL telemetry aggregations and Node.js REST endpoints serving 45K daily events at <85ms p95 latency with zero auth regressions.',
        impactNote: 'Quantifies scale (45K daily events) and SLA performance (<85ms p95).',
      },
      {
        original: 'Assisted PhD researchers with dataset cleaning, prompt evaluation scripts, and benchmark documentation.',
        improved:
          'Automated Python dataset deduplication and structured JSON evaluation harnesses across 2,400 academic papers, lifting retrieval precision@5 from 0.71 to 0.86.',
        impactNote: 'Highlights automation ownership and concrete precision metric improvement.',
      },
    ],
  };
}

export function getFallbackCareerResult(student: StudentProfile): CareerRecommendationResult {
  if (student.id === 'maya-lin') {
    return {
      summary:
        'Maya’s combination of Python/Pandas, SQL, and Economics coursework points strongly toward Product Data Science, Experimentation Analytics, and Applied ML Strategy roles.',
      recommendations: [
        {
          title: 'Machine Learning Product Analyst',
          matchScore: 91,
          salaryRange: '$118,000 – $155,000',
          demandLevel: 'Surging',
          timeToReadiness: '6–8 weeks',
          dayInTheLife: 'Design A/B tests, audit ML recommendation lift in SQL/Python, and guide product roadmap tradeoffs.',
          matchedSkills: ['Python/Pandas', 'SQL', 'Statistics', 'Tableau'],
          missingSkills: ['A/B Testing', 'MLOps', 'dbt'],
          nextStep: 'Run a full sample-size + causal lift case study on your FinPulse funnel dataset.',
        },
        {
          title: 'Product Data Scientist',
          matchScore: 87,
          salaryRange: '$130,000 – $172,000',
          demandLevel: 'High',
          timeToReadiness: '8–10 weeks',
          dayInTheLife: 'Build retention/propensity models, design experimentation frameworks, and partner with PMs.',
          matchedSkills: ['Python/Pandas', 'SQL', 'Statistics'],
          missingSkills: ['Causal Inference', 'Snowflake/BigQuery', 'A/B Testing'],
          nextStep: 'Publish an end-to-end churn uplift modeling repository with clear business ROI.',
        },
        {
          title: 'Analytics Engineer (ML Platforms)',
          matchScore: 82,
          salaryRange: '$120,000 – $158,000',
          demandLevel: 'Surging',
          timeToReadiness: '8 weeks',
          dayInTheLife: 'Transform raw product telemetry into tested feature tables using dbt, SQL, and CI checks.',
          matchedSkills: ['SQL', 'Python/Pandas'],
          missingSkills: ['dbt', 'MLOps', 'Data Quality Testing'],
          nextStep: 'Convert your warehouse queries into a modular dbt project with schema tests.',
        },
        {
          title: 'Quantitative UX & Growth Researcher',
          matchScore: 78,
          salaryRange: '$110,000 – $145,000',
          demandLevel: 'Stable',
          timeToReadiness: '4–6 weeks',
          dayInTheLife: 'Combine behavioral telemetry with pricing/conversion experiments to optimize user activation.',
          matchedSkills: ['Statistics', 'Tableau', 'SQL'],
          missingSkills: ['A/B Testing', 'Survey Modeling'],
          nextStep: 'Write a pricing elasticity & funnel activation memo for a mock SaaS launch.',
        },
      ],
    };
  }

  if (student.id === 'liam-oconnor') {
    return {
      summary:
        'Liam’s strong C/C++, microcontroller, and PCB hardware foundation makes him highly competitive for Embedded Firmware and Robotics Control roles once RTOS and Embedded Linux gaps are closed.',
      recommendations: [
        {
          title: 'Embedded Firmware Engineer',
          matchScore: 88,
          salaryRange: '$112,000 – $152,000',
          demandLevel: 'High',
          timeToReadiness: '6–8 weeks',
          dayInTheLife: 'Write deterministic C/C++ drivers, tune DMA/interrupts, and bring up custom microcontroller boards.',
          matchedSkills: ['C/C++', 'Microcontrollers', 'PCB Design'],
          missingSkills: ['RTOS', 'Linux Kernel', 'HIL Testing'],
          nextStep: 'Refactor your STM32 telemetry logger onto FreeRTOS tasks with queue-based DMA handling.',
        },
        {
          title: 'Robotics Controls & Autonomy Engineer',
          matchScore: 83,
          salaryRange: '$122,000 – $165,000',
          demandLevel: 'Surging',
          timeToReadiness: '8–10 weeks',
          dayInTheLife: 'Implement real-time motor control loops, CAN sensor fusion, and ROS 2 hardware bridges.',
          matchedSkills: ['C/C++', 'Python', 'Microcontrollers'],
          missingSkills: ['ROS 2', 'RTOS', 'State Estimation'],
          nextStep: 'Integrate PID loop telemetry over CAN-bus into a live ROS 2 diagnostic node.',
        },
        {
          title: 'Embedded Linux Systems Engineer',
          matchScore: 77,
          salaryRange: '$120,000 – $160,000',
          demandLevel: 'High',
          timeToReadiness: '10–12 weeks',
          dayInTheLife: 'Customize Yocto/Buildroot images, write kernel device tree overlays, and debug board bring-up.',
          matchedSkills: ['C/C++', 'Python'],
          missingSkills: ['Linux Kernel', 'Yocto', 'Device Drivers'],
          nextStep: 'Build a custom character device driver and Yocto image for Raspberry Pi / BeagleBone.',
        },
        {
          title: 'Hardware Bring-Up & Validation Engineer',
          matchScore: 75,
          salaryRange: '$105,000 – $140,000',
          demandLevel: 'Stable',
          timeToReadiness: '4–6 weeks',
          dayInTheLife: 'Automate benchtop oscilloscope/logic-analyzer regression rigs and validate power/signal integrity.',
          matchedSkills: ['PCB Design', 'Python', 'Microcontrollers'],
          missingSkills: ['HIL Testing', 'Automated Test Scripts'],
          nextStep: 'Create a Python pytest bench harness verifying SPI/UART frame integrity automatically.',
        },
      ],
    };
  }

  return {
    summary:
      'Aarav’s strong React, TypeScript, and Python foundation paired with a 3.82 GPA strongly favors Full-Stack AI Engineering and Distributed Product Systems roles.',
    recommendations: [
      {
        title: 'Full-Stack AI Engineer',
        matchScore: 92,
        salaryRange: '$132,000 – $178,000',
        demandLevel: 'Surging',
        timeToReadiness: '6–8 weeks',
        dayInTheLife: 'Build streaming React/TypeScript AI interfaces backed by structured LLM APIs, RAG, and Postgres.',
        matchedSkills: ['React', 'TypeScript', 'Python', 'SQL'],
        missingSkills: ['System Design', 'Docker/Cloud', 'AI Evals'],
        nextStep: 'Containerize NoteSense RAG with Redis caching and automated latency benchmarks.',
      },
      {
        title: 'Backend & Distributed Systems Engineer',
        matchScore: 86,
        salaryRange: '$135,000 – $182,000',
        demandLevel: 'High',
        timeToReadiness: '8–10 weeks',
        dayInTheLife: 'Design high-throughput APIs, distributed caches, and resilient message queues in cloud environments.',
        matchedSkills: ['TypeScript', 'Python', 'SQL'],
        missingSkills: ['System Design', 'Docker/Cloud', 'Kubernetes'],
        nextStep: 'Complete two system design deep dives (rate limiter & distributed job queue) in code.',
      },
      {
        title: 'AI Product Engineer',
        matchScore: 89,
        salaryRange: '$128,000 – $168,000',
        demandLevel: 'Surging',
        timeToReadiness: '4–6 weeks',
        dayInTheLife: 'Iterate rapidly on user-facing AI workflows, structured outputs, and human-in-the-loop feedback.',
        matchedSkills: ['React', 'TypeScript', 'Python'],
        missingSkills: ['Prompt Evals', 'Streaming UX', 'Observability'],
        nextStep: 'Add real-time SSE streaming and an eval scorecard to your DevFlow project.',
      },
      {
        title: 'Solutions & Cloud Developer Advocate',
        matchScore: 79,
        salaryRange: '$118,000 – $155,000',
        demandLevel: 'High',
        timeToReadiness: '6 weeks',
        dayInTheLife: 'Architect reference AI demos, unblock enterprise engineering teams, and author technical guides.',
        matchedSkills: ['React', 'TypeScript', 'Python', 'SQL'],
        missingSkills: ['Docker/Cloud', 'Architecture Diagrams'],
        nextStep: 'Publish two reference architectures deploying full-stack Gemini apps on Cloud Run.',
      },
    ],
  };
}

export function getFallbackRoadmap(
  targetRole: string,
  skillGaps: string[],
  durationWeeks: 4 | 8 | 12
): LearningRoadmap {
  const gaps = skillGaps.length > 0 ? skillGaps : ['System Design', 'Cloud Deployment', 'Testing'];
  const weeksCount = durationWeeks;
  const templates = [
    {
      milestone: 'Core Architecture & Environment Setup',
      topics: [`${gaps[0] || 'Core'} fundamentals`, 'Reproducible Docker/dev setup', 'Baseline benchmarking'],
      projectTitle: `${targetRole} Foundation Starter`,
      deliverable: 'Clean modular repository with automated lint, tests, and local container setup.',
      resources: [
        { title: 'Official Architecture Documentation', type: 'Docs' as const },
        { title: 'Production Engineering Foundations', type: 'Course' as const },
      ],
    },
    {
      milestone: `${gaps[0] || 'Primary Gap'} Deep-Dive Implementation`,
      topics: [`${gaps[0] || 'Primary Gap'} patterns`, 'Failure mode & edge-case handling', 'Performance profiling'],
      projectTitle: `${gaps[0] || 'Core'} Benchmark Module`,
      deliverable: 'Benchmarked module showing measurable latency or accuracy improvement.',
      resources: [
        { title: 'Reference Patterns Repository', type: 'Repo' as const },
        { title: 'Deep-Dive Architecture Walkthrough', type: 'Video' as const },
      ],
    },
    {
      milestone: `${gaps[1] || 'Infrastructure'} & Reliability Integration`,
      topics: [`${gaps[1] || 'Cloud'} workflows`, 'Automated CI/CD checks', 'Structured telemetry & alerts'],
      projectTitle: 'Automated CI & Observability Pipeline',
      deliverable: 'End-to-end automated pipeline verifying builds and runtime health.',
      resources: [
        { title: 'Cloud Deployment Best Practices', type: 'Docs' as const },
        { title: 'Observability & Tracing Lab', type: 'Course' as const },
      ],
    },
    {
      milestone: 'Portfolio Capstone & Interview Readiness',
      topics: [`${gaps[2] || 'System Design'} tradeoffs`, 'End-to-end integration testing', 'STAR narrative & demo prep'],
      projectTitle: `${targetRole} Production Capstone`,
      deliverable: 'Deployed capstone with architecture diagram, metrics README, and live demo script.',
      resources: [
        { title: 'System Design Interview Guide', type: 'Repo' as const },
        { title: 'Engineering Case Study Breakdowns', type: 'Video' as const },
      ],
    },
  ];

  const weeks = Array.from({ length: weeksCount }, (_, idx) => {
    const tpl = templates[idx % templates.length];
    const phaseSuffix = idx >= 4 ? ` (Phase ${Math.floor(idx / 4) + 1})` : '';
    return {
      weekNumber: idx + 1,
      milestoneTitle: `${tpl.milestone}${phaseSuffix}`,
      weekCompleted: false,
      coreTopics: tpl.topics.map((label, tIdx) => ({
        id: `gen-w${idx + 1}-t${tIdx + 1}`,
        label,
        completed: false,
      })),
      handsOnMiniProject: {
        title: tpl.projectTitle,
        deliverable: tpl.deliverable,
      },
      recommendedResources: tpl.resources,
    };
  });

  return {
    targetRole,
    durationWeeks,
    focusSkills: gaps,
    overview: `A ${durationWeeks}-week structured roadmap tailored for ${targetRole}, prioritizing ${gaps.join(', ')}.`,
    weeks,
  };
}

export function getFallbackAdmissionVerify(
  universities: Array<{ name: string; deadline: string; scholarshipNote: string }>
) {
  const sampleNames = universities.slice(0, 3).map((u) => u.name).join(', ');
  return {
    summary: `Cross-checked application windows and flagship merit fellowships for ${sampleNames || 'your shortlisted universities'}. Priority Fall deadlines cluster between December 12 and February 1; confirm departmental English waiver and GRE policies directly on official portals below.`,
    sources: [
      {
        title: 'Carnegie Mellon University — Graduate Admissions & Aid',
        url: 'https://www.cmu.edu/admission/',
      },
      {
        title: 'ETH Zurich — Excellence Scholarship & Master Admissions',
        url: 'https://ethz.ch/en/studies/master/application.html',
      },
      {
        title: 'Georgia Tech — Graduate Studies Tuition & Fellowships',
        url: 'https://grad.gatech.edu/admissions',
      },
      {
        title: 'TUM — International Master Application & DAAD Grants',
        url: 'https://www.tum.de/en/studies/application',
      },
    ],
    verifiedAt: new Date().toISOString(),
  };
}
