import { pool } from "../db/pool.js";
import { runMigrations } from "./migrate.js";

const profile = {
  name: "Maharshi Denuvakonda",
  headline: "I Engineer Intelligent Systems.",
  subtext:
    "I work across AI engineering, research collaboration, and software systems — building production-ready products and contributing to 3 Awardable U.S. Government AI solutions.",
  about:
    "I’m Maharshi Denuvakonda, an AI Engineer and Research Collaborator at Project Genesis AI Labs. I work where reasoning meets real-world engineering — building agentic systems powered by LLM workflows and memory-driven architectures.\n\nMy focus is simple: move AI beyond generation into systems that can decompose problems, plan actions, and deliver reliable outcomes. I’ve contributed to engineering 3 Awardable U.S. Government AI solutions across U.S. Army DEVX, DARPA ERIS, and DoD CDAO Tradewinds, and I help build Genesis 2.0 — next-generation reasoning infrastructure designed to be explainable, dependable, and deployable.",
  location: "Kalyandurgam, Anantapur (Dist), India",
  email: "maharshi.dv.kld@gmail.com",
  phone: "6303984967",
  resume_url: "",
  github_url: "https://github.com/maharshi0143",
  linkedin_url: "https://www.linkedin.com/in/denuvakondamaharshi-4a6195292",
  portfolio_url: "https://portfolio-sepia-iota-29.vercel.app",
  avatar_url: "",
};

const experiences = [
  {
    company: "Project Genesis",
    role: "Research Collaborator",
    location: "Kakinada",
    start_date: "2026-03",
    end_date: "",
    is_current: true,
    highlights: [
      "Engineered 3 Awardable U.S. DoD AI solutions across U.S. Army DEVX, DARPA ERIS, and DoD CDAO Tradewinds.",
      "Served as a System Engineer for Genesis 2.0, architecting next-generation AI reasoning systems.",
      "Developed Synaptic Graph of Thought (SGOT) pipelines for structured multi-step reasoning and intelligent decision-making.",
      "Built LLM-powered Agentic AI workflows with autonomous planning, tool orchestration, and adaptive execution.",
      "Collaborated with multidisciplinary researchers to transform cutting-edge AI research into scalable, production-ready intelligent systems.",
    ],
    sort_order: 1,
  },
  {
    company: "BRAINOVISION SOLUTIONS INDIA PVT.LTD",
    role: "Intern",
    location: "",
    start_date: "2025-05",
    end_date: "2025-06",
    is_current: false,
    highlights: [
      "Designed and developed AI-powered applications using Python, FastAPI, LangChain, and Gemini API for intelligent document processing and automated QA generation.",
      "Architected modular, scalable software components using OOP principles, enabling independent testability and easier maintenance.",
      "Integrated FAISS vector indexing and LLM pipelines, reducing manual effort by 70% and improving response latency by 40%.",
      "Collaborated with cross-functional engineering teams to deliver reliable, production-ready AI solutions under real-world constraints.",
    ],
    sort_order: 2,
  },
];

const skills = [
  // AI/ML
  ["Python", "AI / ML", "python"],
  ["PyTorch", "AI / ML", "pytorch"],
  ["TensorFlow", "AI / ML", "tensorflow"],
  ["Deep Learning", "AI / ML", "deeplearning"],
  ["LLMs", "AI / ML", "llm"],
  ["LangChain", "AI / ML", "langchain"],
  ["Agentic AI", "AI / ML", "agentic"],
  ["RAG / FAISS", "AI / ML", "faiss"],
  ["SGOT Reasoning", "AI / ML", "sgot"],
  // Web / PERN
  ["PostgreSQL", "Web / PERN", "postgresql"],
  ["Express.js", "Web / PERN", "express"],
  ["React.js", "Web / PERN", "react"],
  ["Node.js", "Web / PERN", "nodejs"],
  ["FastAPI", "Web / PERN", "fastapi"],
  // Tools
  ["Git", "Tools", "git"],
  ["GitHub", "Tools", "github"],
  ["Docker", "Tools", "docker"],
];

const education = [
  {
    institution: "Aditya University",
    degree: "Bachelor's Degree",
    field: "Artificial Intelligence and Machine Learning",
    start_date: "2024-07",
    end_date: "2027-04",
    sort_order: 1,
  },
];

async function seed() {
  await runMigrations();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    await client.query(
      `INSERT INTO profile (id,name,headline,subtext,about,location,email,phone,resume_url,github_url,linkedin_url,portfolio_url,avatar_url,updated_at)
       VALUES (1,$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,NOW())
       ON CONFLICT (id) DO UPDATE SET
         name=EXCLUDED.name, headline=EXCLUDED.headline, subtext=EXCLUDED.subtext, about=EXCLUDED.about,
         location=EXCLUDED.location, email=EXCLUDED.email, phone=EXCLUDED.phone, resume_url=EXCLUDED.resume_url,
         github_url=EXCLUDED.github_url, linkedin_url=EXCLUDED.linkedin_url, portfolio_url=EXCLUDED.portfolio_url,
         avatar_url=EXCLUDED.avatar_url, updated_at=NOW()`,
      [
        profile.name, profile.headline, profile.subtext, profile.about, profile.location, profile.email, profile.phone,
        profile.resume_url, profile.github_url, profile.linkedin_url, profile.portfolio_url, profile.avatar_url,
      ]
    );

    await client.query("DELETE FROM experiences");
    for (const e of experiences) {
      await client.query(
        `INSERT INTO experiences (company,role,location,start_date,end_date,is_current,highlights,sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8)`,
        [e.company, e.role, e.location, e.start_date, e.end_date, e.is_current, JSON.stringify(e.highlights), e.sort_order]
      );
    }

    await client.query("DELETE FROM skills");
    for (let i = 0; i < skills.length; i++) {
      const [name, category, icon_key] = skills[i];
      await client.query(
        `INSERT INTO skills (name,category,icon_key,sort_order) VALUES ($1,$2,$3,$4)`,
        [name, category, icon_key, i + 1]
      );
    }

    await client.query("DELETE FROM education");
    for (const ed of education) {
      await client.query(
        `INSERT INTO education (institution,degree,field,start_date,end_date,sort_order) VALUES ($1,$2,$3,$4,$5,$6)`,
        [ed.institution, ed.degree, ed.field, ed.start_date, ed.end_date, ed.sort_order]
      );
    }

    // Projects and certifications intentionally left empty (admin-managed)

    await client.query("COMMIT");
    console.log("seed complete");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

seed()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await pool.end();
  });
