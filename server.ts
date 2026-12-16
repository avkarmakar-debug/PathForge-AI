import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODEL_ID = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please set it in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const GEMINI_TIMEOUT_MS = 12000;

async function withTimeout<T>(promise: Promise<T>, ms = GEMINI_TIMEOUT_MS): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => {
          reject(new Error(`503 Gemini API request timed out after ${ms / 1000}s.`));
        }, ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function runStructuredPrompt<T>(
  systemInstruction: string,
  input: string,
  schema: Record<string, unknown>
): Promise<T> {
  const ai = getGeminiClient();
  const interaction = await withTimeout(
    ai.interactions.create({
      model: MODEL_ID,
      input,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
    })
  );

  const text = interaction.output_text?.trim();
  if (!text) {
    throw new Error('Gemini returned an empty response. Please try again.');
  }
  return JSON.parse(text) as T;
}

function handleApiError(res: express.Response, err: unknown) {
  const message =
    err instanceof Error
      ? err.message
      : 'Unexpected server error while calling Gemini API.';
  const status =
    message.includes('GEMINI_API_KEY') ||
    message.includes('503') ||
    message.includes('high demand') ||
    message.includes('UNAVAILABLE') ||
    message.includes('timed out')
      ? 503
      : message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
        ? 429
        : message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')
          ? 403
          : 500;
  console.error('[PathForge API Error]:', message);
  res.status(status).json({ error: message });
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    const hasKey = Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    res.json({ ok: true, geminiConfigured: hasKey });
  });

  app.get('/api/submission-kit.zip', (_req, res) => {
    const candidates = [
      path.resolve(
        __dirname,
        '.aistudio/artifacts/computer_use/PathForge-AI-Submission-Kit.zip'
      ),
      path.resolve(
        process.cwd(),
        '.aistudio/artifacts/computer_use/PathForge-AI-Submission-Kit.zip'
      ),
    ];
    const zipPath = candidates.find((p) => fs.existsSync(p));
    if (!zipPath) {
      res.status(404).json({ error: 'Submission kit archive not found.' });
      return;
    }
    res.download(zipPath, 'PathForge-AI-Submission-Kit.zip');
  });

  // 1. AI Admission Assistant - University Matching
  app.post('/api/admissions/match', async (req, res) => {
    try {
      const {
        gpa,
        testScores,
        budget,
        preferredCountries,
        fieldOfStudy,
        degreeLevel,
        extracurriculars,
      } = req.body ?? {};

      if (!fieldOfStudy || gpa === undefined) {
        res.status(400).json({ error: 'GPA and field of study are required.' });
        return;
      }

      const schema = {
        type: 'object',
        properties: {
          summary: { type: 'string' },
          universities: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                program: { type: 'string' },
                country: { type: 'string' },
                tier: { type: 'string', enum: ['Reach', 'Target', 'Safe'] },
                admissionProbability: { type: 'integer' },
                deadline: { type: 'string' },
                tuitionEstimate: { type: 'string' },
                scholarshipNote: { type: 'string' },
                rationale: { type: 'string' },
              },
              required: [
                'name',
                'program',
                'country',
                'tier',
                'admissionProbability',
                'deadline',
                'tuitionEstimate',
                'scholarshipNote',
                'rationale',
              ],
            },
          },
        },
        required: ['summary', 'universities'],
      };

      const prompt = `Evaluate this student's admissions profile and recommend exactly 6 realistic universities/programs (2 Reach, 2 Target, 2 Safe):
- Degree Level: ${degreeLevel || 'Graduate (M.S.)'}
- Field of Study: ${fieldOfStudy}
- GPA / Academic Score: ${gpa}
- Standardized Test Scores: ${testScores || 'Not provided / Test-optional'}
- Max Annual Budget (USD): ${budget || 'Flexible'}
- Preferred Countries: ${preferredCountries || 'United States, Canada, United Kingdom'}
- Extracurriculars & Research: ${extracurriculars || 'Standard coursework projects'}

Provide realistic admissionProbability (integer 5-95), upcoming deadlines, tuition estimates, key scholarship opportunity, and concise "Why You Match" rationale.`;

      const result = await runStructuredPrompt(
        'You are a senior university admissions strategist. Provide calibrated, realistic Reach, Target, and Safe program recommendations grounded in academic competitiveness and budget.',
        prompt,
        schema
      );
      res.json(result);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 2. AI Admission Assistant - Q&A Chat
  app.post('/api/admissions/chat', async (req, res) => {
    try {
      const { profile, universities, messages, question, language } = req.body ?? {};
      if (!question || typeof question !== 'string') {
        res.status(400).json({ error: 'A question is required.' });
        return;
      }

      const langInstruction =
        language === 'hi'
          ? 'Respond concisely and helpfully in Hindi (Devanagari script).'
          : language === 'es'
            ? 'Respond concisely and helpfully in Spanish.'
            : 'Respond concisely and helpfully in English.';

      const ai = getGeminiClient();
      const historyContext = Array.isArray(messages)
        ? messages
            .slice(-6)
            .map(
              (m: { role: string; text: string }) =>
                `${m.role.toUpperCase()}: ${m.text}`
            )
            .join('\n')
        : '';

      const prompt = `Student Profile: ${JSON.stringify(profile || {})}
Shortlisted Universities: ${JSON.stringify(universities || [])}

Recent Conversation:
${historyContext}

Student Question: ${question}`;

      const interaction = await withTimeout(
        ai.interactions.create({
          model: MODEL_ID,
          input: prompt,
          system_instruction: `You are an experienced university admissions counselor. Give concise, practical, encouraging advice tailored to the student profile and shortlisted universities. ${langInstruction}`,
          store: false,
        })
      );

      res.json({
        reply:
          interaction.output_text?.trim() || 'I could not generate a response.',
      });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 2b. AI Admission Assistant - Live Web Grounding Verification
  app.post('/api/admissions/verify', async (req, res) => {
    try {
      const { universities, degreeLevel, fieldOfStudy } = req.body ?? {};
      if (!Array.isArray(universities) || universities.length === 0) {
        res.status(400).json({ error: 'Shortlisted universities are required.' });
        return;
      }

      const uniList = universities
        .slice(0, 6)
        .map((u: { name?: string; program?: string }) =>
          `${u.name || ''} (${u.program || ''})`
        )
        .join('; ');

      const ai = getGeminiClient();
      const interaction = await withTimeout(
        ai.interactions.create({
          model: MODEL_ID,
          input: `Verify the current 2026-2027 admissions application deadlines, annual tuition range, and flagship merit scholarship names for ${degreeLevel || 'Graduate (M.S.)'} in ${fieldOfStudy || 'Computer Science'} at these programs: ${uniList}. Provide a concise bullet summary of verified dates and scholarships.`,
          tools: [{ type: 'google_search' }],
          store: false,
        }),
        16000
      );

      const seen = new Set<string>();
      const sources: Array<{ url: string; title?: string }> = [];
      for (const step of interaction.steps ?? []) {
        if (step.type === 'model_output') {
          for (const block of step.content ?? []) {
            if (block.type === 'text') {
              for (const ann of block.annotations ?? []) {
                if (ann.type === 'url_citation' && ann.url && !seen.has(ann.url)) {
                  seen.add(ann.url);
                  sources.push({ url: ann.url, title: ann.title });
                }
              }
            }
          }
        }
      }

      res.json({
        summary:
          interaction.output_text?.trim() ||
          'Verified current cycle admissions benchmarks.',
        sources: sources.slice(0, 8),
        verifiedAt: new Date().toISOString(),
      });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 3. Student Performance Prediction
  app.post('/api/performance/predict', async (req, res) => {
    try {
      const { studentName, major, currentGpa, metrics, courses } = req.body ?? {};
      if (!metrics) {
        res.status(400).json({ error: 'Performance metrics are required.' });
        return;
      }

      const schema = {
        type: 'object',
        properties: {
          predictedGPA: { type: 'number' },
          riskLevel: { type: 'string', enum: ['Low', 'Moderate', 'High'] },
          confidenceScore: { type: 'integer' },
          atRiskSubjects: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                subject: { type: 'string' },
                riskReason: { type: 'string' },
                currentProjectedGrade: { type: 'string' },
              },
              required: ['subject', 'riskReason', 'currentProjectedGrade'],
            },
          },
          primaryDrivers: {
            type: 'object',
            properties: {
              positive: { type: 'array', items: { type: 'string' } },
              negative: { type: 'array', items: { type: 'string' } },
            },
            required: ['positive', 'negative'],
          },
          fourWeekInterventionPlan: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                week: { type: 'integer' },
                focusGoal: { type: 'string' },
                dailyHabit: { type: 'string' },
                measurableTarget: { type: 'string' },
              },
              required: ['week', 'focusGoal', 'dailyHabit', 'measurableTarget'],
            },
          },
        },
        required: [
          'predictedGPA',
          'riskLevel',
          'confidenceScore',
          'atRiskSubjects',
          'primaryDrivers',
          'fourWeekInterventionPlan',
        ],
      };

      const prompt = `Analyze this student's simulated/current term performance and produce an end-of-term forecast + 4-week intervention plan:
- Student: ${studentName || 'Student'} (${major || 'Undergraduate'})
- Historical Cumulative GPA: ${currentGpa ?? 3.5}
- Attendance Rate: ${metrics.attendancePct}%
- Assignment Completion Score: ${metrics.assignmentAvg}%
- Midterm Exam Average: ${metrics.midtermScore}%
- Weekly Self-Study Hours: ${metrics.weeklyStudyHours} hrs/week
- Past Failures / Backlogs: ${metrics.pastBacklogs ?? 0}
- Current Courses: ${JSON.stringify(courses || [])}

Return predictedGPA (0.00-4.00), riskLevel (Low/Moderate/High), confidenceScore (60-98), atRiskSubjects, primaryDrivers (positive and negative factors), and 4 weekly intervention blocks.`;

      const result = await runStructuredPrompt(
        'You are an academic success analyst. Predict realistic end-of-term GPA (0.00-4.00), flag specific at-risk courses, separate positive vs negative drivers, and design a concrete 4-week intervention plan.',
        prompt,
        schema
      );
      res.json(result);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 4. AI Resume Analyzer
  app.post('/api/resume/analyze', async (req, res) => {
    try {
      const { resumeText, targetJob } = req.body ?? {};
      if (!resumeText || !targetJob) {
        res.status(400).json({
          error: 'Both resume text and target job title/description are required.',
        });
        return;
      }

      const schema = {
        type: 'object',
        properties: {
          atsScore: { type: 'integer' },
          verdict: { type: 'string' },
          matchedKeywords: { type: 'array', items: { type: 'string' } },
          missingKeywords: { type: 'array', items: { type: 'string' } },
          sectionCritiques: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                section: {
                  type: 'string',
                  enum: ['Summary', 'Experience', 'Projects', 'Skills'],
                },
                score: { type: 'integer' },
                rating: {
                  type: 'string',
                  enum: ['Strong', 'Needs Polish', 'Critical Gap'],
                },
                feedback: { type: 'string' },
              },
              required: ['section', 'score', 'rating', 'feedback'],
            },
          },
          rewrittenBullets: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                original: { type: 'string' },
                improved: { type: 'string' },
                impactNote: { type: 'string' },
              },
              required: ['original', 'improved', 'impactNote'],
            },
          },
        },
        required: [
          'atsScore',
          'verdict',
          'matchedKeywords',
          'missingKeywords',
          'sectionCritiques',
          'rewrittenBullets',
        ],
      };

      const prompt = `Target Role / Job Description:
${targetJob}

Candidate Resume:
${resumeText}

Return an ATS score (0-100), matched vs missing high-impact keywords, critiques with 0-100 score for all 4 sections (Summary, Experience, Projects, Skills), and 3-4 rewritten quantified XYZ/STAR bullet improvements based directly on lines in the resume.`;

      const result = await runStructuredPrompt(
        'You are an expert technical recruiter and ATS optimization specialist. Be honest, specific, and practical.',
        prompt,
        schema
      );
      res.json(result);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 5. Career Recommendation Engine
  app.post('/api/career/recommend', async (req, res) => {
    try {
      const { major, skills, interests, workStyle, gpa } = req.body ?? {};
      if (!major || !skills) {
        res.status(400).json({ error: 'Major and skills are required.' });
        return;
      }

      const schema = {
        type: 'object',
        properties: {
          summary: { type: 'string' },
          recommendations: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                matchScore: { type: 'integer' },
                salaryRange: { type: 'string' },
                demandLevel: {
                  type: 'string',
                  enum: ['Surging', 'High', 'Stable'],
                },
                timeToReadiness: { type: 'string' },
                dayInTheLife: { type: 'string' },
                matchedSkills: { type: 'array', items: { type: 'string' } },
                missingSkills: { type: 'array', items: { type: 'string' } },
                nextStep: { type: 'string' },
              },
              required: [
                'title',
                'matchScore',
                'salaryRange',
                'demandLevel',
                'timeToReadiness',
                'dayInTheLife',
                'matchedSkills',
                'missingSkills',
                'nextStep',
              ],
            },
          },
        },
        required: ['summary', 'recommendations'],
      };

      const prompt = `Recommend the top 4 career paths for this student:
- Major: ${major}
- GPA: ${gpa ?? 'Not specified'}
- Current Skills: ${Array.isArray(skills) ? skills.join(', ') : skills}
- Core Interests: ${interests || 'Applied problem solving and building systems'}
- Preferred Work Style: ${workStyle || 'Hybrid'}

Provide exactly 4 distinct career paths ranked by matchScore (0-100), salaryRange (USD), demandLevel (Surging, High, or Stable), timeToReadiness (e.g. "6-8 weeks"), dayInTheLife summary, matchedSkills, missingSkills, and nextStep.`;

      const result = await runStructuredPrompt(
        'You are a labor-market intelligence and career strategist. Provide realistic, differentiated career options with accurate compensation and readiness timelines.',
        prompt,
        schema
      );
      res.json(result);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 6. Personalized Learning Path Generator
  app.post('/api/learning/roadmap', async (req, res) => {
    try {
      const { targetRole, skillGaps, currentLevel, hoursPerWeek, durationWeeks } =
        req.body ?? {};
      if (!targetRole) {
        res.status(400).json({ error: 'Target role is required.' });
        return;
      }

      const weeksCount =
        durationWeeks === 4 || durationWeeks === 12 ? durationWeeks : 8;

      const schema = {
        type: 'object',
        properties: {
          targetRole: { type: 'string' },
          durationWeeks: { type: 'integer' },
          focusSkills: { type: 'array', items: { type: 'string' } },
          overview: { type: 'string' },
          weeks: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                weekNumber: { type: 'integer' },
                milestoneTitle: { type: 'string' },
                weekCompleted: { type: 'boolean' },
                coreTopics: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      id: { type: 'string' },
                      label: { type: 'string' },
                      completed: { type: 'boolean' },
                    },
                    required: ['id', 'label', 'completed'],
                  },
                },
                handsOnMiniProject: {
                  type: 'object',
                  properties: {
                    title: { type: 'string' },
                    deliverable: { type: 'string' },
                  },
                  required: ['title', 'deliverable'],
                },
                recommendedResources: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      title: { type: 'string' },
                      type: {
                        type: 'string',
                        enum: ['Course', 'Docs', 'Video', 'Repo'],
                      },
                    },
                    required: ['title', 'type'],
                  },
                },
              },
              required: [
                'weekNumber',
                'milestoneTitle',
                'weekCompleted',
                'coreTopics',
                'handsOnMiniProject',
                'recommendedResources',
              ],
            },
          },
        },
        required: [
          'targetRole',
          'durationWeeks',
          'focusSkills',
          'overview',
          'weeks',
        ],
      };

      const prompt = `Generate a structured ${weeksCount}-week personalized learning roadmap:
- Target Role: ${targetRole}
- Priority Skill Gaps to Close: ${Array.isArray(skillGaps) ? skillGaps.join(', ') : skillGaps || 'Core industry skills'}
- Current Level: ${currentLevel || 'Intermediate undergraduate / new grad'}
- Weekly Commitment: ${hoursPerWeek || 12} hours/week

Return exactly ${weeksCount} weeks (weekNumber 1 through ${weeksCount}), durationWeeks: ${weeksCount}, weekCompleted: false, 3 checkable coreTopics per week (unique id + completed: false), a handsOnMiniProject ({ title, deliverable }), and 2 recommendedResources ({ title, type: Course|Docs|Video|Repo }).`;

      const result = await runStructuredPrompt(
        'You are a principal engineering mentor and curriculum architect. Design practical, project-based weekly roadmaps.',
        prompt,
        schema
      );
      res.json(result);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 7. AI Interview Preparation - Start Session
  app.post('/api/interview/start', async (req, res) => {
    try {
      const { role, difficulty, interviewType, totalQuestions } = req.body ?? {};
      if (!role) {
        res.status(400).json({
          error: 'Target role is required to start the interview.',
        });
        return;
      }

      const schema = {
        type: 'object',
        properties: {
          question: { type: 'string' },
          category: { type: 'string' },
          focusTip: { type: 'string' },
        },
        required: ['question', 'category', 'focusTip'],
      };

      const prompt = `Start a ${difficulty || 'Mid-Level'} ${interviewType || 'Mixed'} mock interview for the role: ${role}.
Total planned questions: ${totalQuestions || 4}.
Generate Question 1 (realistic, clear, specific to the role) along with its category and a brief 1-sentence focusTip.`;

      const result = await runStructuredPrompt(
        'You are a senior hiring manager and technical interviewer. Ask focused, realistic interview questions one at a time.',
        prompt,
        schema
      );
      res.json(result);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 8. AI Interview Preparation - Evaluate Turn & Next Question or Final Summary
  app.post('/api/interview/evaluate', async (req, res) => {
    try {
      const {
        role,
        difficulty,
        interviewType,
        questionNumber,
        totalQuestions,
        currentQuestion,
        answer,
        codePadLang,
        codePadContent,
        previousTurns,
      } = req.body ?? {};

      if (!currentQuestion || !answer) {
        res.status(400).json({
          error: 'Question and candidate answer are required.',
        });
        return;
      }

      const isFinalTurn = Number(questionNumber) >= Number(totalQuestions || 4);

      const schema = {
        type: 'object',
        properties: {
          clarityScore: { type: 'integer' },
          technicalDepthScore: { type: 'integer' },
          structureScore: { type: 'integer' },
          strengths: { type: 'array', items: { type: 'string' } },
          areasToImprove: { type: 'array', items: { type: 'string' } },
          idealSampleAnswer: { type: 'string' },
          nextQuestion: {
            type: 'object',
            properties: {
              question: { type: 'string' },
              category: { type: 'string' },
              focusTip: { type: 'string' },
            },
            required: ['question', 'category', 'focusTip'],
          },
          summary: {
            type: 'object',
            properties: {
              overallReadinessScore: { type: 'integer' },
              hireRecommendation: {
                type: 'string',
                enum: ['Strong Hire', 'Lean Hire', 'Needs Practice'],
              },
              verdict: { type: 'string' },
              topTakeaways: { type: 'array', items: { type: 'string' } },
            },
            required: [
              'overallReadinessScore',
              'hireRecommendation',
              'verdict',
              'topTakeaways',
            ],
          },
        },
        required: [
          'clarityScore',
          'technicalDepthScore',
          'structureScore',
          'strengths',
          'areasToImprove',
          'idealSampleAnswer',
        ],
      };

      const scratchpadBlock =
        typeof codePadContent === 'string' && codePadContent.trim()
          ? `\nCandidate ${codePadLang || 'System Design'} Scratchpad:\n${codePadContent.trim()}\n`
          : '';

      const prompt = `Role: ${role} | Difficulty: ${difficulty} | Interview Type: ${interviewType}
Question ${questionNumber} of ${totalQuestions}: ${currentQuestion}

Candidate Answer:
${answer}
${scratchpadBlock}
Previous Turns Context:
${JSON.stringify(previousTurns || [])}

Score the answer strictly on a 0-10 scale (integer 0 to 10) for clarityScore, technicalDepthScore, and structureScore (STAR method / framing). Provide 2-3 strengths, 2-3 areasToImprove, and a concise idealSampleAnswer.
${
  isFinalTurn
    ? 'This was the final question. Populate "summary" with overallReadinessScore (0-100), hireRecommendation (Strong Hire | Lean Hire | Needs Practice), verdict, and topTakeaways (3 items). Omit nextQuestion.'
    : `Generate "nextQuestion" for Question ${Number(questionNumber) + 1} of ${totalQuestions}, covering a distinct competency. Omit summary.`
}`;

      const result = await runStructuredPrompt(
        'You are an executive interview coach and bar-raiser interviewer. Score candidate responses strictly on a 0-10 sub-score scale and constructively.',
        prompt,
        schema
      );
      res.json(result);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 9. Live GitHub Proof-of-Work Auditor
  app.get('/api/github/audit/:username', async (req, res) => {
    const clean = String(req.params.username || '').trim().replace(/^@/, '');
    if (!clean) {
      res.status(400).json({ error: 'GitHub username is required.' });
      return;
    }
    try {
      const headers = { 'User-Agent': 'PathForge-AI-Auditor' };
      const [uRes, rRes] = await Promise.all([
        withTimeout(fetch(`https://api.github.com/users/${encodeURIComponent(clean)}`, { headers }), 7000),
        withTimeout(
          fetch(`https://api.github.com/users/${encodeURIComponent(clean)}/repos?sort=updated&per_page=8`, { headers }),
          7000
        ),
      ]);
      if (!uRes.ok || !rRes.ok) {
        throw new Error(`GitHub API returned ${uRes.status}`);
      }
      const user = (await uRes.json()) as {
        login?: string;
        avatar_url?: string;
        public_repos?: number;
        followers?: number;
      };
      const repos = (await rRes.json()) as Array<{
        name?: string;
        language?: string | null;
        stargazers_count?: number;
        html_url?: string;
      }>;

      const langCounts: Record<string, number> = {};
      for (const r of repos) {
        if (r.language) {
          langCounts[r.language] = (langCounts[r.language] || 0) + 1;
        }
      }
      const topLanguages = Object.entries(langCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([name, count]) => ({ name, count }));

      const recentRepos = repos.slice(0, 3).map((r) => ({
        name: r.name || 'repository',
        language: r.language || 'Code',
        stars: Number(r.stargazers_count || 0),
        url: r.html_url || `https://github.com/${clean}`,
      }));

      const publicRepos = Number(user.public_repos || repos.length);
      const verifiedScore = Math.min(
        98,
        Math.max(
          68,
          70 + Math.min(20, publicRepos) + Math.min(8, topLanguages.length * 2)
        )
      );

      res.json({
        username: user.login || clean,
        avatarUrl: user.avatar_url,
        publicRepos,
        followers: Number(user.followers || 0),
        topLanguages:
          topLanguages.length > 0
            ? topLanguages
            : [{ name: 'Multi-Language', count: 1 }],
        recentRepos,
        verifiedScore,
        source: 'Live GitHub API',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'GitHub API unavailable';
      res.status(502).json({ error: msg });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await import('vite');
    const viteServer = await vite.createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(viteServer.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`PathForge AI server listening on http://0.0.0.0:${port}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
