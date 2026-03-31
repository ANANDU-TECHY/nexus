import React, { useState, useEffect, useMemo } from 'react';
import { 
  Brain, 
  Target, 
  BookOpen, 
  Zap, 
  Settings, 
  ChevronRight, 
  Play, 
  FileText, 
  Layers, 
  ShieldCheck,
  TrendingUp,
  Clock,
  Award,
  Search,
  User,
  Menu,
  X,
  Youtube,
  Mic2,
  CheckCircle2,
  BarChart3,
  Map,
  Info,
  Sparkles,
  Loader2,
  GraduationCap,
  Users,
  Laugh,
  ClipboardCheck,
  MessageSquare,
  History,
  Database,
  Bookmark,
  Briefcase,
  Copy
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { GoogleGenAI, Type } from "@google/genai";

// --- Types ---

type LearningStyle = 'Visual' | 'Auditory' | 'Kinesthetic' | 'Neutral';

interface CareerPath {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  skills: string[];
}

interface SkillNode {
  month: number;
  topic: string;
  status: 'locked' | 'current' | 'completed';
  resources: number;
}

interface MicroSkill {
  id: string;
  title: string;
  duration: string;
  status: 'locked' | 'current' | 'completed';
  description: string;
}

interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number;
  topic?: string;
}

interface Internship {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  link: string;
  postedDate: string;
}

interface ResumeData {
  name: string;
  email: string;
  experience: string;
  skills: string;
  projects: string;
}

interface MemoryItem {
  id: string;
  topic: string;
  type: 'struggle' | 'mistake' | 'mastery';
  timestamp: string;
  details: string;
}

interface BrainPersona {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
  prompt: string;
}

// --- Mock Data ---

const BRAINS: BrainPersona[] = [
  {
    id: 'professor',
    name: 'The Professor',
    icon: <GraduationCap className="w-5 h-5" />,
    description: 'Formal, detailed, and academic. Focuses on theory and first principles.',
    prompt: 'Explain the topic like a world-class university professor. Use formal language, define key terms, and explain the underlying theory and first principles. Be thorough and structured.'
  },
  {
    id: 'friend',
    name: 'The Friend',
    icon: <Users className="w-5 h-5" />,
    description: 'Casual, relatable, and simple. Uses analogies and everyday language.',
    prompt: 'Explain the topic like a close friend over coffee. Use casual, relatable language, simple analogies, and avoid jargon where possible. Make it feel easy to understand and practical.'
  },
  {
    id: 'comedian',
    name: 'The Comedian',
    icon: <Laugh className="w-5 h-5" />,
    description: 'Humorous, witty, and entertaining. Uses jokes and satire to make points.',
    prompt: 'Explain the topic like a stand-up comedian. Use humor, wit, and satire. Make jokes about the complexities or absurdities of the topic while still conveying the core information. Keep it entertaining.'
  },
  {
    id: 'examiner',
    name: 'Strict Examiner',
    icon: <ClipboardCheck className="w-5 h-5" />,
    description: 'Critical, focused on key points, and demanding. Highlights what you MUST know.',
    prompt: 'Explain the topic like a strict examiner. Be concise, critical, and focus only on the most important points that will be tested. Highlight common mistakes and exactly what is required for mastery. No fluff.'
  }
];

const MOCK_QUESTIONS: Question[] = [
  {
    id: 1,
    text: "When designing a multi-agent system for real-time data processing, which orchestration pattern minimizes latency while ensuring state consistency across agents?",
    options: [
      'Centralized Hub-and-Spoke',
      'Decentralized Peer-to-Peer with Gossip Protocol',
      'Event-Driven Choreography with Shared State Store',
      'Sequential Pipeline with Checkpointing'
    ],
    correctAnswer: 2,
    topic: 'Multi-Agent Orchestration'
  },
  {
    id: 2,
    text: "Which vector database optimization technique is most effective for high-recall retrieval in billion-scale datasets?",
    options: [
      'Flat Indexing',
      'IVF-PQ (Inverted File with Product Quantization)',
      'HNSW (Hierarchical Navigable Small World)',
      'LSH (Locality Sensitive Hashing)'
    ],
    correctAnswer: 2,
    topic: 'Vector DB Optimization'
  },
  {
    id: 3,
    text: "In a RAG (Retrieval-Augmented Generation) pipeline, what is the primary purpose of 'Reciprocal Rank Fusion'?",
    options: [
      'To compress vector embeddings',
      'To merge and re-rank results from multiple retrieval sources',
      'To generate synthetic training data',
      'To optimize LLM inference speed'
    ],
    correctAnswer: 1,
    topic: 'RAG Architecture'
  }
];

const CAREER_PATHS: CareerPath[] = [
  {
    id: 'ai-engineer',
    title: 'AI Solutions Architect',
    description: 'Design and deploy large-scale LLM applications and agentic workflows.',
    icon: <Brain className="w-6 h-6" />,
    skills: ['Transformer Architecture', 'Vector DBs', 'RAG Optimization', 'Agentic Workflows']
  },
  {
    id: 'product-design',
    title: 'Product Design Lead',
    description: 'Master the intersection of UX, AI-driven interfaces, and design systems.',
    icon: <Layers className="w-6 h-6" />,
    skills: ['Design Systems', 'AI UX Patterns', 'Prototyping', 'User Research']
  },
  {
    id: 'fintech-dev',
    title: 'FinTech Engineer',
    description: 'Build secure, scalable financial systems with modern blockchain and cloud tech.',
    icon: <TrendingUp className="w-6 h-6" />,
    skills: ['Smart Contracts', 'Security Auditing', 'Cloud Infrastructure', 'Microservices']
  }
];

const SKILL_TREE_DATA: SkillNode[] = [
  { month: 1, topic: 'Foundations & Core Theory', status: 'completed', resources: 12 },
  { month: 2, topic: 'Advanced Implementation', status: 'completed', resources: 8 },
  { month: 3, topic: 'System Architecture', status: 'current', resources: 15 },
  { month: 4, topic: 'Security & Optimization', status: 'locked', resources: 10 },
  { month: 5, topic: 'Scalability Patterns', status: 'locked', resources: 14 },
  { month: 6, topic: 'Industry Case Studies', status: 'locked', resources: 9 },
  { month: 7, topic: 'Capstone Project Phase I', status: 'locked', resources: 5 },
  { month: 8, topic: 'Advanced Specialization', status: 'locked', resources: 11 },
  { month: 9, topic: 'Leadership & Strategy', status: 'locked', resources: 7 },
  { month: 10, topic: 'Deployment & MLOps', status: 'locked', resources: 13 },
  { month: 11, topic: 'Final Certification Prep', status: 'locked', resources: 20 },
  { month: 12, topic: 'Career Placement & Portfolio', status: 'locked', resources: 4 },
];

const PERFORMANCE_DATA = [
  { day: 'Mon', score: 65 },
  { day: 'Tue', score: 72 },
  { day: 'Wed', score: 68 },
  { day: 'Thu', score: 85 },
  { day: 'Fri', score: 92 },
  { day: 'Sat', score: 88 },
  { day: 'Sun', score: 95 },
];

// --- PRD Content ---

const PRD_CONTENT = `
# Nexus: AI Knowledge Companion PRD

## 1. Executive Summary
Nexus is a next-generation learning ecosystem designed to bridge the gap between static education and dynamic professional requirements. It leverages multi-agent orchestration and adaptive UI to provide a "Zero-Friction" learning experience.

## 2. System Architecture
\`\`\`text
[User Interface] <-> [Adaptive UX Engine] <-> [Learning Style Classifier]
      ^                      |                        |
      |                      v                        v
[Content Pipeline] <-> [Multi-Agent Orchestrator] <-> [Vector DB (Long-term Memory)]
      |                      |                        |
      +--> [YouTube API]     +--> [Gemini 1.5 Pro]    +--> [Pinecone/Milvus]
      +--> [NotebookLM API]  +--> [Research Agents]
\`\`\`

## 3. Core Features
### 3.1 Career-Centric Onboarding
- **Skill Tree Generation:** Uses industry-standard job descriptions to map a 12-month curriculum.
- **Dynamic Scaffolding:** Adjusts difficulty based on real-time assessment.

### 3.2 The Content Pipeline
- **Source Grounding:** All generated notes and flashcards are linked to specific timestamps in videos or pages in PDFs.
- **Audio Overviews:** AI-generated podcasts summarizing complex modules for auditory learners.

### 3.3 Adaptive UI/UX
- **Implicit Classification:** Tracks interaction density (Video play time vs. Text scroll depth vs. Quiz engagement) to determine learning style.

## 4. 12-Month Roadmap
- **Q1:** Core MVP, Career Path Mapping, Basic YouTube Integration.
- **Q2:** Multi-Agent Research Workflows, Vector DB implementation.
- **Q3:** Adaptive UI Engine, Spaced Repetition Algorithm v1.
- **Q4:** Enterprise Integration, Collaborative Learning Hubs.

## 5. Privacy-First Data Policy
- **Local-First Processing:** Sensitive interaction data is processed on-device where possible.
- **Zero-Knowledge Proofs:** For skill verification without exposing raw performance data.
- **Data Portability:** Users own their "Knowledge Graph" and can export it in standard JSON/Markdown formats.
`;

// --- Components ---

const Navbar = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => (
  <nav className="fixed top-0 left-0 right-0 h-16 bg-[#0A0A0A] border-b border-white/10 z-50 flex items-center justify-between px-6">
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 bg-orange-500 rounded-sm flex items-center justify-center">
        <Zap className="text-black w-5 h-5 fill-current" />
      </div>
      <span className="text-white font-bold tracking-tighter text-xl uppercase">Nexus</span>
    </div>
    
    <div className="hidden md:flex items-center gap-8">
      {['Dashboard', 'Learning Lab', 'Skill Tree', 'Micro Mastery', 'Multi Brain', 'Mock Tests', 'Memory', 'Career Hub', 'PRD'].map((tab) => (
        <button
          key={tab}
          onClick={() => setActiveTab(tab)}
          className={`text-xs font-semibold uppercase tracking-widest transition-colors ${
            activeTab === tab ? 'text-orange-500' : 'text-white/50 hover:text-white'
          }`}
        >
          {tab}
        </button>
      ))}
    </div>

    <div className="flex items-center gap-4">
      <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        <span className="text-[10px] text-white/70 font-mono uppercase">Syncing Memory</span>
      </div>
      <button className="p-2 text-white/70 hover:text-white">
        <User className="w-5 h-5" />
      </button>
    </div>
  </nav>
);

const Sidebar = ({ learningStyle, selectedPath, userMemory }: { learningStyle: LearningStyle, selectedPath: CareerPath | null, userMemory: MemoryItem[] }) => (
  <aside className="fixed left-0 top-16 bottom-0 w-64 bg-[#0A0A0A] border-r border-white/10 hidden lg:flex flex-col p-6">
    <div className="mb-8">
      <p className="text-[10px] text-white/40 uppercase tracking-[0.2em] mb-4">Current Profile</p>
      <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-orange-500/20 rounded-md">
            <Target className="w-4 h-4 text-orange-500" />
          </div>
          <div>
            <p className="text-xs text-white font-bold">{selectedPath?.title || 'AI Solutions Architect'}</p>
            <p className="text-[10px] text-white/50">Month 1 of 12</p>
          </div>
        </div>
        <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
          <div className="bg-orange-500 h-full w-1/12" />
        </div>
      </div>
    </div>

    <div className="mb-8">
      <p className="text-[10px] text-white/40 uppercase tracking-[0.2em] mb-4">Adaptive Intelligence</p>
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-[11px] text-white/70">Learning Style</span>
          <span className="text-[11px] font-mono text-orange-500">{learningStyle}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-[11px] text-white/70">Scaffolding</span>
          <span className="text-[11px] font-mono text-green-500">Level 4 (Advanced)</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-[11px] text-white/70">Spaced Repetition</span>
          <span className="text-[11px] font-mono text-blue-500">Active (12 items)</span>
        </div>
      </div>
    </div>

    <div className="mb-8">
      <p className="text-[10px] text-white/40 uppercase tracking-[0.2em] mb-4">Context Memory Engine</p>
      <div className="space-y-3">
        {userMemory.slice(0, 2).map((item) => (
          <div key={item.id} className="p-3 bg-white/5 border border-white/10 rounded-sm relative overflow-hidden group">
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${item.type === 'mistake' ? 'bg-red-500' : 'bg-orange-500'}`} />
            <div className="flex justify-between items-start mb-1">
              <span className="text-[9px] font-bold uppercase text-white/80 truncate pr-2">{item.topic}</span>
              <span className="text-[8px] text-white/30 whitespace-nowrap">{item.timestamp}</span>
            </div>
            <p className="text-[8px] text-white/50 line-clamp-2 leading-tight">{item.details}</p>
          </div>
        ))}
        <button className="w-full py-2 border border-dashed border-white/10 text-[9px] uppercase tracking-widest text-white/40 hover:text-white hover:border-white/30 transition-all flex items-center justify-center gap-2">
          <History className="w-3 h-3" />
          View Full Memory
        </button>
      </div>
    </div>

    <div className="mt-auto">
      <button className="w-full py-3 bg-white text-black text-xs font-bold uppercase tracking-widest rounded-sm hover:bg-orange-500 transition-colors">
        Start Session
      </button>
    </div>
  </aside>
);

export default function NexusApp() {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [onboardingStep, setOnboardingStep] = useState<'interests' | 'recommendation' | 'final'>('interests');
  const [onboarded, setOnboarded] = useState(false);
  
  const [interests, setInterests] = useState('');
  const [currentStudies, setCurrentStudies] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const [selectedPath, setSelectedPath] = useState<CareerPath | null>(null);
  const [dynamicSkillTree, setDynamicSkillTree] = useState<SkillNode[]>(SKILL_TREE_DATA);
  
  const [learningStyle, setLearningStyle] = useState<LearningStyle>('Neutral');
  const [interactions, setInteractions] = useState({ visual: 0, auditory: 0, kinesthetic: 0 });
  const [userMemory, setUserMemory] = useState<MemoryItem[]>([
    { id: '1', topic: 'Vector Databases', type: 'struggle', timestamp: '3 days ago', details: 'Struggled with HNSW indexing complexity' },
    { id: '2', topic: 'System Architecture', type: 'mistake', timestamp: 'Last week', details: 'Incorrectly identified CAP theorem trade-offs in distributed systems' }
  ]);

  // Career Hub State
  const [internships, setInternships] = useState<Internship[]>([]);
  const [isSearchingInternships, setIsSearchingInternships] = useState(false);
  const [savedInternships, setSavedInternships] = useState<Internship[]>([]);
  const [selectedInternship, setSelectedInternship] = useState<Internship | null>(null);
  const [resumeData, setResumeData] = useState<ResumeData>({
    name: 'Arjun M',
    email: 'arjun@example.com',
    experience: 'Junior AI Developer at TechLabs (6 months)',
    skills: 'Python, React, TypeScript, Gemini API',
    projects: 'Nexus Learning Platform, RAG-based Chatbot'
  });
  const [optimizedResume, setOptimizedResume] = useState<string | null>(null);
  const [isOptimizingResume, setIsOptimizingResume] = useState(false);
  const [optimizedCoverLetter, setOptimizedCoverLetter] = useState<string | null>(null);
  const [isOptimizingCoverLetter, setIsOptimizingCoverLetter] = useState(false);
  const [interviewChat, setInterviewChat] = useState<{ role: 'interviewer' | 'user', text: string }[]>([]);
  const [isInterviewing, setIsInterviewing] = useState(false);
  const [interviewFeedback, setInterviewFeedback] = useState<string | null>(null);

  // Micro Mastery State
  const [microSkills, setMicroSkills] = useState<Record<string, MicroSkill[]>>({});
  const [activeMicroTopic, setActiveMicroTopic] = useState<string | null>(null);
  const [isGeneratingMicro, setIsGeneratingMicro] = useState(false);

  // Multi Brain State
  const [brainTopic, setBrainTopic] = useState('');
  const [selectedBrain, setSelectedBrain] = useState<BrainPersona>(BRAINS[0]);
  const [brainExplanation, setBrainExplanation] = useState('');
  const [isGeneratingBrain, setIsGeneratingBrain] = useState(false);

  // Mock Test State
  const [testStatus, setTestStatus] = useState<'idle' | 'running' | 'finished'>('idle');
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [testScore, setTestScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(1500); // 25 minutes
  const [pastTests, setPastTests] = useState([
    { title: 'Core Theory', score: '94%', date: '2 days ago' },
    { title: 'Implementation', score: '82%', date: '5 days ago' },
    { title: 'Security', score: '76%', date: '1 week ago' }
  ]);

  useEffect(() => {
    let timer: any;
    if (testStatus === 'running' && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0) {
      setTestStatus('finished');
    }
    return () => clearInterval(timer);
  }, [testStatus, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartTest = () => {
    setTestStatus('running');
    setCurrentQuestionIdx(0);
    setSelectedAnswer(null);
    setTestScore(0);
    setTimeLeft(1500);
  };

  const handleAnswerSelect = (idx: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(idx);
    const question = MOCK_QUESTIONS[currentQuestionIdx];
    if (idx === question.correctAnswer) {
      setTestScore(prev => prev + 1);
    } else {
      const newMemory: MemoryItem = {
        id: Math.random().toString(36).substr(2, 9),
        topic: question.topic || 'General',
        type: 'mistake',
        timestamp: 'Just now',
        details: `Failed question: ${question.text}. Selected: ${question.options[idx]}, Correct: ${question.options[question.correctAnswer]}`
      };
      setUserMemory(prev => [newMemory, ...prev].slice(0, 10));
    }
  };

  // Career Hub Logic
  const findInternships = async (query: string) => {
    setIsSearchingInternships(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Find 5 recent AI/Software Engineering internships for a student interested in: ${query}. 
        Return a JSON array of objects with: id, title, company, location, description, link, postedDate.
        JSON format only.`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                company: { type: Type.STRING },
                location: { type: Type.STRING },
                description: { type: Type.STRING },
                link: { type: Type.STRING },
                postedDate: { type: Type.STRING }
              },
              required: ["id", "title", "company", "location", "description", "link", "postedDate"]
            }
          }
        }
      });
      const data = JSON.parse(response.text);
      setInternships(data);
    } catch (error) {
      console.error("Error finding internships:", error);
    } finally {
      setIsSearchingInternships(false);
    }
  };

  const optimizeResume = async (internship: Internship) => {
    setIsOptimizingResume(true);
    setOptimizedCoverLetter(null); // Clear cover letter when starting resume
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `As a professional resume optimizer, tailor this user's profile to the following internship:
        User Profile: ${JSON.stringify(resumeData)}
        Internship: ${JSON.stringify(internship)}
        
        Provide an optimized version of the resume in Markdown format, highlighting relevant skills and projects. 
        Include a "Why you're a fit" section at the top.`
      });
      setOptimizedResume(response.text);
    } catch (error) {
      console.error("Error optimizing resume:", error);
    } finally {
      setIsOptimizingResume(false);
    }
  };

  const optimizeCoverLetter = async (internship: Internship) => {
    setIsOptimizingCoverLetter(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `As a professional career coach, write a compelling cover letter for this user for the following internship:
        User Profile: ${JSON.stringify(resumeData)}
        Internship: ${JSON.stringify(internship)}
        
        The cover letter should be professional, enthusiastic, and specifically address the requirements in the job description.
        Use Markdown format.`
      });
      setOptimizedCoverLetter(response.text);
    } catch (error) {
      console.error("Error optimizing cover letter:", error);
    } finally {
      setIsOptimizingCoverLetter(false);
    }
  };

  const toggleSaveInternship = (internship: Internship) => {
    setSavedInternships(prev => {
      const exists = prev.find(i => i.id === internship.id);
      if (exists) {
        return prev.filter(i => i.id !== internship.id);
      }
      return [...prev, internship];
    });
  };

  const startMockInterview = async (internship: Internship) => {
    setIsInterviewing(true);
    setInterviewFeedback(null);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `As a technical recruiter for ${internship.company}, start a mock interview for the ${internship.title} role. 
        The candidate is ${resumeData.name}. 
        Introduce yourself and ask the first behavioral or technical question based on the role description: ${internship.description}.`
      });
      setInterviewChat([{ role: 'interviewer', text: response.text }]);
    } catch (error) {
      console.error("Error starting interview:", error);
    }
  };

  const sendInterviewMessage = async (text: string) => {
    const newChat = [...interviewChat, { role: 'user' as const, text }];
    setInterviewChat(newChat);
    
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Continue the mock interview. 
        Context: ${newChat.map(c => `${c.role}: ${c.text}`).join('\n')}
        
        Respond as the interviewer. If the interview feels complete (after 3-4 questions), provide a brief summary and end with "INTERVIEW_COMPLETE".`
      });
      
      if (response.text.includes("INTERVIEW_COMPLETE")) {
        setInterviewChat(prev => [...prev, { role: 'interviewer', text: response.text.replace("INTERVIEW_COMPLETE", "") }]);
        generateInterviewFeedback(newChat);
      } else {
        setInterviewChat(prev => [...prev, { role: 'interviewer', text: response.text }]);
      }
    } catch (error) {
      console.error("Error in interview:", error);
    }
  };

  const generateInterviewFeedback = async (chat: { role: string, text: string }[]) => {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Provide detailed feedback on this mock interview:
        ${chat.map(c => `${c.role}: ${c.text}`).join('\n')}
        
        Highlight strengths, areas for improvement, and a "Nexus Score" out of 100. Use Markdown.`
      });
      setInterviewFeedback(response.text);
      setIsInterviewing(false);
    } catch (error) {
      console.error("Error generating feedback:", error);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Simple feedback could be added here if needed
  };

  const handleNextQuestion = () => {
    if (currentQuestionIdx < MOCK_QUESTIONS.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
      setSelectedAnswer(null);
    } else {
      setTestStatus('finished');
      const newScore = Math.round((testScore / MOCK_QUESTIONS.length) * 100);
      setPastTests(prev => [
        { title: 'System Architecture', score: `${newScore}%`, date: 'Just now' },
        ...prev.slice(0, 2)
      ]);
    }
  };

  const generateMicroSkills = async (topic: string) => {
    if (microSkills[topic]) {
      setActiveMicroTopic(topic);
      setActiveTab('Micro Mastery');
      return;
    }

    setIsGeneratingMicro(true);
    setActiveMicroTopic(topic);
    setActiveTab('Micro Mastery');

    try {
      const memoryContext = userMemory.length > 0 
        ? `User Context (Past Struggles & Mistakes): ${userMemory.map(m => `${m.topic}: ${m.details}`).join('; ')}`
        : '';

      const prompt = `Break down the topic "${topic}" for a ${selectedPath?.title || 'Professional'} into 5-7 "Micro-Skills". 
      Each micro-skill should be a 5-15 minute learning unit.
      ${memoryContext}
      If the user has struggled with related topics, ensure the breakdown addresses those gaps.
      Return a JSON array of objects with: title, duration (e.g. "10m"), description (one sentence).
      JSON format only.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                duration: { type: Type.STRING },
                description: { type: Type.STRING }
              },
              required: ["title", "duration", "description"]
            }
          }
        }
      });

      const data = JSON.parse(response.text || '[]');
      const formattedSkills: MicroSkill[] = data.map((s: any, i: number) => ({
        id: `micro-${i}`,
        ...s,
        status: i === 0 ? 'current' : 'locked'
      }));

      setMicroSkills(prev => ({ ...prev, [topic]: formattedSkills }));
    } catch (error) {
      console.error("Micro Generation Error:", error);
    } finally {
      setIsGeneratingMicro(false);
    }
  };

  const generateBrainExplanation = async () => {
    if (!brainTopic.trim()) return;
    
    setIsGeneratingBrain(true);
    try {
      const memoryContext = userMemory.length > 0 
        ? `User Context (Past Struggles & Mistakes): ${userMemory.map(m => `${m.topic}: ${m.details}`).join('; ')}`
        : '';

      const prompt = `Topic: ${brainTopic}
      Persona: ${selectedBrain.name}
      Instruction: ${selectedBrain.prompt}
      ${memoryContext}
      
      Provide a comprehensive explanation of the topic from this perspective. 
      If the user context shows struggles with this or related topics, adapt the explanation to clarify those specific points.
      Use Markdown for formatting.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      setBrainExplanation(response.text || 'No explanation generated.');
    } catch (error) {
      console.error("Brain Generation Error:", error);
      setBrainExplanation("Error generating explanation. Please try again.");
    } finally {
      setIsGeneratingBrain(false);
    }
  };

  const ai = useMemo(() => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! }), []);

  const handleAnalyze = async () => {
    if (!interests || !currentStudies) return;
    setIsAnalyzing(true);
    
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{
          parts: [{
            text: `As a Senior Career Architect, analyze the following user profile and recommend the absolute best career role and a 12-month skill tree.
            
            Interests: ${interests}
            Current Studies: ${currentStudies}
            
            Return the response in JSON format with the following structure:
            {
              "recommendedRole": {
                "title": "string",
                "description": "string",
                "skills": ["string"]
              },
              "skillTree": [
                { "month": number, "topic": "string", "resources": number }
              ]
            }`
          }]
        }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendedRole: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  skills: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["title", "description", "skills"]
              },
              skillTree: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    month: { type: Type.INTEGER },
                    topic: { type: Type.STRING },
                    resources: { type: Type.INTEGER }
                  },
                  required: ["month", "topic", "resources"]
                }
              }
            }
          }
        }
      });

      const data = JSON.parse(response.text);
      
      const newPath: CareerPath = {
        id: 'ai-recommended',
        title: data.recommendedRole.title,
        description: data.recommendedRole.description,
        icon: <Sparkles className="w-6 h-6" />,
        skills: data.recommendedRole.skills
      };
      
      const newTree: SkillNode[] = data.skillTree.map((node: any) => ({
        ...node,
        status: node.month === 1 ? 'current' : 'locked'
      }));

      setSelectedPath(newPath);
      setDynamicSkillTree(newTree);
      setOnboardingStep('recommendation');
    } catch (error) {
      console.error("AI Analysis failed:", error);
      // Fallback to a default if AI fails
      setSelectedPath(CAREER_PATHS[0]);
      setOnboardingStep('recommendation');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Adaptive logic: Track interactions
  const trackInteraction = (type: keyof typeof interactions) => {
    setInteractions(prev => {
      const next = { ...prev, [type]: prev[type] + 1 };
      // Simple classification logic
      if (next.visual > next.auditory && next.visual > next.kinesthetic) setLearningStyle('Visual');
      else if (next.auditory > next.visual && next.auditory > next.kinesthetic) setLearningStyle('Auditory');
      else if (next.kinesthetic > next.visual && next.kinesthetic > next.auditory) setLearningStyle('Kinesthetic');
      return next;
    });
  };

  if (!onboarded) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center p-6 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl w-full"
        >
          <div className="w-16 h-16 bg-orange-500 rounded-sm mx-auto mb-8 flex items-center justify-center">
            <Zap className="text-black w-10 h-10 fill-current" />
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter uppercase mb-4 text-center">Nexus</h1>
          
          <AnimatePresence mode="wait">
            {onboardingStep === 'interests' && (
              <motion.div
                key="step-interests"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="text-center mb-8">
                  <p className="text-white/60 text-lg font-light">Tell us about yourself to generate your custom trajectory.</p>
                </div>
                
                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] uppercase tracking-widest text-white/40 mb-2 block">What are your primary interests?</label>
                    <textarea 
                      value={interests}
                      onChange={(e) => setInterests(e.target.value)}
                      placeholder="e.g. Artificial Intelligence, Music Production, Sustainable Energy..."
                      className="w-full bg-white/5 border border-white/10 rounded-sm p-4 text-sm focus:border-orange-500 outline-none h-32 resize-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-widest text-white/40 mb-2 block">What are you currently studying or working on?</label>
                    <input 
                      type="text"
                      value={currentStudies}
                      onChange={(e) => setCurrentStudies(e.target.value)}
                      placeholder="e.g. Computer Science degree, Learning React, Marketing intern..."
                      className="w-full bg-white/5 border border-white/10 rounded-sm p-4 text-sm focus:border-orange-500 outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="flex flex-col items-center gap-4">
                  <button
                    disabled={!interests || !currentStudies || isAnalyzing}
                    onClick={handleAnalyze}
                    className="w-full py-4 bg-white text-black font-bold uppercase tracking-[0.2em] text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-orange-500 transition-colors flex items-center justify-center gap-2"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Analyzing Potential...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Analyze My Potential
                      </>
                    )}
                  </button>
                  <p className="text-[10px] text-white/30 uppercase tracking-widest">Powered by Nexus Multi-Agent Orchestration</p>
                </div>
              </motion.div>
            )}

            {onboardingStep === 'recommendation' && selectedPath && (
              <motion.div
                key="step-recommendation"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="text-center">
                  <p className="text-[10px] text-orange-500 uppercase tracking-[0.3em] mb-2">AI Recommendation</p>
                  <h2 className="text-3xl font-bold uppercase tracking-tight mb-4">{selectedPath.title}</h2>
                  <p className="text-white/60 text-sm leading-relaxed mb-8">{selectedPath.description}</p>
                </div>

                <div className="p-6 bg-white/5 border border-orange-500/30 rounded-sm">
                  <h3 className="text-[10px] uppercase tracking-widest text-white/40 mb-4">Core Skills to Master</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedPath.skills.map((skill, i) => (
                      <span key={i} className="px-3 py-1 bg-orange-500/10 border border-orange-500/20 rounded-full text-[10px] font-bold uppercase text-orange-500">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setOnboardingStep('interests')}
                    className="flex-1 py-4 border border-white/10 text-white font-bold uppercase tracking-[0.2em] text-sm hover:bg-white/5 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    onClick={() => setOnboarded(true)}
                    className="flex-[2] py-4 bg-white text-black font-bold uppercase tracking-[0.2em] text-sm hover:bg-orange-500 transition-colors"
                  >
                    Initialize 12-Month Path
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-orange-500 selection:text-black">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      <Sidebar learningStyle={learningStyle} selectedPath={selectedPath} userMemory={userMemory} />

      <main className="pt-24 pb-12 px-6 lg:ml-64">
        <AnimatePresence mode="wait">
          {activeTab === 'Dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-6xl mx-auto"
            >
              <header className="mb-12">
                <h2 className="text-4xl font-bold tracking-tighter uppercase mb-2">Welcome back, {selectedPath?.title.split(' ')[0] || 'Architect'}</h2>
                <p className="text-white/50 text-sm">Your knowledge graph has expanded by 4.2% since yesterday.</p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <div className="p-6 bg-white/5 border border-white/10 rounded-sm">
                  <div className="flex justify-between items-start mb-4">
                    <p className="text-[10px] text-white/40 uppercase tracking-widest">Mastery Level</p>
                    <TrendingUp className="w-4 h-4 text-green-500" />
                  </div>
                  <p className="text-3xl font-mono font-bold">84.2%</p>
                  <div className="mt-4 h-32 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={PERFORMANCE_DATA}>
                        <defs>
                          <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <Area type="monotone" dataKey="score" stroke="#f97316" fillOpacity={1} fill="url(#colorScore)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="p-6 bg-white/5 border border-white/10 rounded-sm">
                  <div className="flex justify-between items-start mb-4">
                    <p className="text-[10px] text-white/40 uppercase tracking-widest">Mock Test Readiness</p>
                    <BarChart3 className="w-4 h-4 text-orange-500" />
                  </div>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-[10px] uppercase tracking-wider mb-1">
                        <span>Architecture</span>
                        <span className="text-orange-500">92%</span>
                      </div>
                      <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-orange-500 h-full w-[92%]" />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] uppercase tracking-wider mb-1">
                        <span>Security</span>
                        <span className="text-orange-500">78%</span>
                      </div>
                      <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-orange-500 h-full w-[78%]" />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] uppercase tracking-wider mb-1">
                        <span>Deployment</span>
                        <span className="text-orange-500">64%</span>
                      </div>
                      <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-orange-500 h-full w-[64%]" />
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        setActiveTab('Mock Tests');
                        handleStartTest();
                      }}
                      className="w-full mt-2 py-2 border border-orange-500/30 text-[10px] font-bold uppercase tracking-widest text-orange-500 hover:bg-orange-500 hover:text-black transition-all"
                    >
                      Launch Full Assessment
                    </button>
                  </div>
                </div>

                <div className="p-6 bg-white/5 border border-white/10 rounded-sm">
                  <div className="flex justify-between items-start mb-4">
                    <p className="text-[10px] text-white/40 uppercase tracking-widest">Achievements</p>
                    <Award className="w-4 h-4 text-orange-500" />
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center border border-orange-500/30">
                        <Zap className="w-4 h-4 text-orange-500" />
                      </div>
                      <span className="text-xs font-bold uppercase">Fast Learner</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center border border-blue-500/30">
                        <ShieldCheck className="w-4 h-4 text-blue-500" />
                      </div>
                      <span className="text-xs font-bold uppercase">Security First</span>
                    </div>
                    <div className="flex items-center gap-3 opacity-30">
                      <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                        <Layers className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold uppercase">System Architect</span>
                    </div>
                  </div>
                </div>
              </div>

              <section>
                <div className="flex justify-between items-end mb-6">
                  <h3 className="text-xl font-bold uppercase tracking-tight">Active Modules</h3>
                  <button className="text-[10px] uppercase tracking-widest text-white/40 hover:text-white">View All</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 border border-white/10 rounded-sm flex items-center justify-between group hover:bg-white/10 transition-colors cursor-pointer">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-orange-500/10 flex items-center justify-center border border-orange-500/20">
                        <Youtube className="w-6 h-6 text-orange-500" />
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase">Advanced RAG Architectures</p>
                        <p className="text-[10px] text-white/40">Source: YouTube Integration</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white transition-colors" />
                  </div>
                  <div className="p-4 bg-white/5 border border-white/10 rounded-sm flex items-center justify-between group hover:bg-white/10 transition-colors cursor-pointer">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                        <FileText className="w-6 h-6 text-blue-500" />
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase">Vector Database Deep Dive</p>
                        <p className="text-[10px] text-white/40">Source: NotebookLM Grounding</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white transition-colors" />
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {activeTab === 'Learning Lab' && (
            <motion.div
              key="learning-lab"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-6xl mx-auto"
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <div className="aspect-video bg-black border border-white/10 rounded-sm mb-6 relative group overflow-hidden">
                    <img 
                      src="https://picsum.photos/seed/ai/1280/720" 
                      alt="AI Tutorial" 
                      className="w-full h-full object-cover opacity-50"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <button 
                        onClick={() => trackInteraction('visual')}
                        className="w-20 h-20 bg-orange-500 rounded-full flex items-center justify-center hover:scale-110 transition-transform"
                      >
                        <Play className="w-8 h-8 text-black fill-current ml-1" />
                      </button>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black to-transparent">
                      <p className="text-sm font-bold uppercase">Module 3.2: Implementing Hybrid Search in Pinecone</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="flex gap-4">
                      <button 
                        onClick={() => trackInteraction('kinesthetic')}
                        className="flex-1 py-4 bg-white/5 border border-white/10 rounded-sm text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
                      >
                        <Zap className="w-4 h-4 text-orange-500" />
                        Interactive Quiz
                      </button>
                      <button 
                        onClick={() => trackInteraction('auditory')}
                        className="flex-1 py-4 bg-white/5 border border-white/10 rounded-sm text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
                      >
                        <Mic2 className="w-4 h-4 text-blue-500" />
                        Audio Overview
                      </button>
                    </div>

                    <div className="p-6 bg-white/5 border border-white/10 rounded-sm">
                      <h4 className="text-sm font-bold uppercase mb-4 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-orange-500" />
                        Structured Notes (Source Grounded)
                      </h4>
                      <div className="space-y-4 text-sm text-white/70 leading-relaxed">
                        <p>
                          <span className="text-orange-500 font-mono mr-2">[04:22]</span>
                          Hybrid search combines dense vector embeddings with sparse keyword search (BM25) to improve retrieval accuracy for domain-specific terminology.
                        </p>
                        <p>
                          <span className="text-orange-500 font-mono mr-2">[12:45]</span>
                          Reciprocal Rank Fusion (RRF) is used to re-rank results from both search methods into a single unified list.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="p-6 bg-white/5 border border-white/10 rounded-sm">
                    <h4 className="text-xs font-bold uppercase mb-4 tracking-widest text-white/40">Adaptive Flashcards</h4>
                    <div className="aspect-[3/4] bg-white/5 border border-white/20 rounded-lg p-6 flex flex-col items-center justify-center text-center group cursor-pointer hover:border-orange-500/50 transition-colors">
                      <p className="text-[10px] text-white/40 uppercase mb-4">Question</p>
                      <p className="text-lg font-medium leading-tight mb-8">What is the primary benefit of using RRF in hybrid search systems?</p>
                      <button className="text-[10px] uppercase tracking-[0.2em] text-orange-500 font-bold group-hover:scale-110 transition-transform">Reveal Answer</button>
                    </div>
                    <div className="flex justify-between mt-4">
                      <button className="p-2 bg-red-500/10 border border-red-500/20 rounded-md text-red-500 hover:bg-red-500/20 transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                      <button className="p-2 bg-green-500/10 border border-green-500/20 rounded-md text-green-500 hover:bg-green-500/20 transition-colors">
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="p-6 bg-white/5 border border-white/10 rounded-sm">
                    <h4 className="text-xs font-bold uppercase mb-4 tracking-widest text-white/40">Curated Playlist</h4>
                    <div className="space-y-3">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center gap-3 p-2 hover:bg-white/5 rounded-md transition-colors cursor-pointer">
                          <div className="w-16 h-10 bg-white/10 rounded-sm overflow-hidden">
                            <img src={`https://picsum.photos/seed/vid${i}/100/60`} alt="Thumb" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-bold uppercase truncate">Advanced RAG Part {i}</p>
                            <p className="text-[8px] text-white/40 uppercase">12:40 • YouTube</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'Skill Tree' && (
            <motion.div
              key="skill-tree"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-6xl mx-auto"
            >
              <div className="flex justify-between items-end mb-12">
                <div>
                  <h2 className="text-4xl font-bold tracking-tighter uppercase mb-2">12-Month Trajectory</h2>
                  <p className="text-white/50 text-sm">{selectedPath?.title || 'AI Solutions Architect'} • Updated Mar 2026</p>
                </div>
                <div className="flex gap-2">
                  <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-white/40">
                    <div className="w-2 h-2 bg-green-500 rounded-full" /> Completed
                  </div>
                  <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-white/40">
                    <div className="w-2 h-2 bg-orange-500 rounded-full" /> Current
                  </div>
                </div>
              </div>

              <div className="relative">
                <div className="absolute left-8 top-0 bottom-0 w-px bg-white/10" />
                <div className="space-y-12">
                  {dynamicSkillTree.map((node, idx) => (
                    <div key={idx} className="relative pl-20 group">
                      <div className={`absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 transition-all ${
                        node.status === 'completed' ? 'bg-green-500 border-green-500' :
                        node.status === 'current' ? 'bg-orange-500 border-orange-500 animate-pulse' :
                        'bg-black border-white/20'
                      }`} />
                      
                      <div className={`p-6 border transition-all ${
                        node.status === 'locked' ? 'border-white/5 bg-white/[0.02] opacity-50' : 'border-white/10 bg-white/5 hover:border-white/30'
                      } rounded-sm`}>
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-[10px] text-orange-500 font-mono mb-1 uppercase">Month {node.month}</p>
                            <h4 className="text-lg font-bold uppercase tracking-tight mb-2">{node.topic}</h4>
                            <div className="flex gap-4">
                              <span className="text-[10px] text-white/40 uppercase flex items-center gap-1">
                                <BookOpen className="w-3 h-3" /> {node.resources} Resources
                              </span>
                              <span className="text-[10px] text-white/40 uppercase flex items-center gap-1">
                                <Clock className="w-3 h-3" /> ~40 Hours
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            {node.status === 'completed' && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                            {node.status !== 'locked' && (
                              <button 
                                onClick={() => generateMicroSkills(node.topic)}
                                className="px-3 py-1 border border-orange-500/30 text-[8px] font-bold uppercase tracking-widest text-orange-500 hover:bg-orange-500 hover:text-black transition-all flex items-center gap-1"
                              >
                                <Zap className="w-3 h-3" /> Micro-Breakdown
                              </button>
                            )}
                            {node.status === 'current' && (
                              <button className="px-4 py-2 bg-orange-500 text-black text-[10px] font-bold uppercase tracking-widest hover:bg-white transition-colors mt-2">
                                Resume
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'Micro Mastery' && (
            <motion.div
              key="micro-mastery"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-6xl mx-auto"
            >
              <div className="mb-12 flex justify-between items-end">
                <div>
                  <p className="text-[10px] text-orange-500 uppercase tracking-[0.3em] mb-2">Micro Mastery Engine</p>
                  <h2 className="text-4xl font-bold tracking-tighter uppercase mb-2">
                    {activeMicroTopic || 'Select a Topic'}
                  </h2>
                  <p className="text-white/50 text-sm">Breaking complex concepts into atomic, 10-minute skill units.</p>
                </div>
                {activeMicroTopic && (
                  <button 
                    onClick={() => setActiveTab('Skill Tree')}
                    className="px-4 py-2 border border-white/10 text-[10px] font-bold uppercase tracking-widest hover:bg-white/5 transition-colors"
                  >
                    Back to Skill Tree
                  </button>
                )}
              </div>

              {isGeneratingMicro ? (
                <div className="py-24 text-center">
                  <Loader2 className="w-12 h-12 text-orange-500 animate-spin mx-auto mb-6" />
                  <p className="text-lg font-bold uppercase tracking-widest animate-pulse">Orchestrating Micro-Skills...</p>
                  <p className="text-white/40 text-xs mt-2 uppercase tracking-widest">Analyzing topic complexity and mapping dependencies</p>
                </div>
              ) : activeMicroTopic && microSkills[activeMicroTopic] ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-4 relative">
                    {/* Connection Line */}
                    <div className="absolute left-8 top-8 bottom-8 w-px bg-white/10 z-0" />
                    
                    {microSkills[activeMicroTopic].map((skill, i) => (
                      <motion.div
                        key={skill.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`relative z-10 p-6 border rounded-sm transition-all ${
                          skill.status === 'locked' 
                            ? 'bg-white/[0.02] border-white/5 opacity-50' 
                            : skill.status === 'current'
                            ? 'bg-white/5 border-orange-500/50 shadow-[0_0_20px_rgba(249,115,22,0.1)]'
                            : 'bg-white/5 border-green-500/30'
                        }`}
                      >
                        <div className="flex gap-6 items-start">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center border shrink-0 ${
                            skill.status === 'locked' ? 'border-white/10 text-white/20' :
                            skill.status === 'current' ? 'border-orange-500 text-orange-500 bg-orange-500/10' :
                            'border-green-500 text-green-500 bg-green-500/10'
                          }`}>
                            {skill.status === 'completed' ? <CheckCircle2 className="w-6 h-6" /> : <span className="font-mono font-bold">{i + 1}</span>}
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="text-lg font-bold uppercase tracking-tight">{skill.title}</h4>
                              <span className="text-[10px] font-mono text-white/40 bg-white/5 px-2 py-1 rounded-sm">{skill.duration}</span>
                            </div>
                            <p className="text-sm text-white/60 mb-4">{skill.description}</p>
                            {skill.status === 'current' && (
                              <button className="px-6 py-2 bg-orange-500 text-black text-[10px] font-bold uppercase tracking-widest hover:bg-white transition-colors">
                                Start Unit
                              </button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <div className="space-y-6">
                    <div className="p-6 bg-white/5 border border-white/10 rounded-sm">
                      <h4 className="text-xs font-bold uppercase mb-6 tracking-widest text-white/40">Topic Mastery</h4>
                      <div className="flex items-center justify-center py-8">
                        <div className="relative w-32 h-32">
                          <svg className="w-full h-full transform -rotate-90">
                            <circle
                              cx="64"
                              cy="64"
                              r="58"
                              stroke="currentColor"
                              strokeWidth="8"
                              fill="transparent"
                              className="text-white/5"
                            />
                            <circle
                              cx="64"
                              cy="64"
                              r="58"
                              stroke="currentColor"
                              strokeWidth="8"
                              fill="transparent"
                              strokeDasharray={364.4}
                              strokeDashoffset={364.4 * (1 - 0.15)}
                              className="text-orange-500 transition-all duration-1000"
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-2xl font-mono font-bold">15%</span>
                            <span className="text-[8px] uppercase text-white/40">Complete</span>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between text-[10px] uppercase tracking-wider">
                          <span className="text-white/40">Units Finished</span>
                          <span>1 / {microSkills[activeMicroTopic].length}</span>
                        </div>
                        <div className="flex justify-between text-[10px] uppercase tracking-wider">
                          <span className="text-white/40">Estimated Time</span>
                          <span>{microSkills[activeMicroTopic].reduce((acc, s) => acc + parseInt(s.duration), 0)}m remaining</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 bg-white/5 border border-white/10 rounded-sm">
                      <h4 className="text-xs font-bold uppercase mb-4 tracking-widest text-white/40">Learning Logic</h4>
                      <div className="space-y-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-blue-500/10 rounded-md">
                            <Brain className="w-4 h-4 text-blue-500" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold uppercase mb-1">Scaffolding Active</p>
                            <p className="text-[9px] text-white/40 leading-tight">Complexity adjusted to Level 4 based on your recent performance in System Architecture.</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-green-500/10 rounded-md">
                            <ShieldCheck className="w-4 h-4 text-green-500" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold uppercase mb-1">Prerequisites Met</p>
                            <p className="text-[9px] text-white/40 leading-tight">Foundations & Core Theory verified. Knowledge graph consistency: 98%.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-24 text-center border border-dashed border-white/10 rounded-sm">
                  <BookOpen className="w-12 h-12 text-white/10 mx-auto mb-4" />
                  <p className="text-white/40 uppercase tracking-widest text-sm">Select a topic from the Skill Tree to begin micro-learning.</p>
                  <button 
                    onClick={() => setActiveTab('Skill Tree')}
                    className="mt-6 px-8 py-3 bg-white/5 border border-white/10 text-white text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-colors"
                  >
                    Go to Skill Tree
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'Multi Brain' && (
            <motion.div
              key="multi-brain"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-6xl mx-auto"
            >
              <div className="mb-12">
                <p className="text-[10px] text-orange-500 uppercase tracking-[0.3em] mb-2">Multi Brain Orchestration</p>
                <h2 className="text-4xl font-bold tracking-tighter uppercase mb-2">Multi Brain Mode</h2>
                <p className="text-white/50 text-sm">Switch perspectives to master complex topics through different cognitive lenses.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                <div className="lg:col-span-1 space-y-4">
                  <div className="p-6 bg-white/5 border border-white/10 rounded-sm">
                    <h4 className="text-xs font-bold uppercase mb-6 tracking-widest text-white/40">Select Persona</h4>
                    <div className="space-y-2">
                      {BRAINS.map((brain) => (
                        <button
                          key={brain.id}
                          onClick={() => setSelectedBrain(brain)}
                          className={`w-full p-4 rounded-sm border transition-all text-left flex items-center gap-4 ${
                            selectedBrain.id === brain.id
                              ? 'bg-orange-500/10 border-orange-500 text-orange-500'
                              : 'bg-white/5 border-white/10 text-white/60 hover:border-white/30'
                          }`}
                        >
                          <div className={`p-2 rounded-md ${selectedBrain.id === brain.id ? 'bg-orange-500/20' : 'bg-white/10'}`}>
                            {brain.icon}
                          </div>
                          <div>
                            <p className="text-xs font-bold uppercase">{brain.name}</p>
                            <p className="text-[8px] opacity-60 uppercase tracking-tighter">{brain.id}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-6 bg-white/5 border border-white/10 rounded-sm">
                    <h4 className="text-xs font-bold uppercase mb-4 tracking-widest text-white/40">Persona Intel</h4>
                    <p className="text-[10px] text-white/60 leading-relaxed italic">
                      "{selectedBrain.description}"
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-3 space-y-6">
                  <div className="p-8 bg-white/5 border border-white/10 rounded-sm">
                    <div className="flex gap-4 mb-8">
                      <div className="flex-1 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                        <input 
                          type="text"
                          value={brainTopic}
                          onChange={(e) => setBrainTopic(e.target.value)}
                          placeholder="Enter a topic to explain (e.g. Quantum Computing, RAG, etc.)"
                          className="w-full bg-white/5 border border-white/10 rounded-sm py-4 pl-12 pr-4 text-sm focus:outline-none focus:border-orange-500/50 transition-colors"
                        />
                      </div>
                      <button 
                        onClick={generateBrainExplanation}
                        disabled={isGeneratingBrain || !brainTopic.trim()}
                        className="px-8 bg-orange-500 text-black font-bold uppercase tracking-widest text-xs hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        {isGeneratingBrain ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                        Explain
                      </button>
                    </div>

                    <div className="min-h-[400px] p-8 bg-black/40 border border-white/5 rounded-sm relative overflow-hidden">
                      {isGeneratingBrain ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-10">
                          <div className="w-16 h-16 bg-orange-500/10 rounded-full flex items-center justify-center mb-4 border border-orange-500/20 animate-pulse">
                            {selectedBrain.icon}
                          </div>
                          <p className="text-sm font-bold uppercase tracking-[0.2em] animate-pulse">
                            {selectedBrain.name} is thinking...
                          </p>
                        </div>
                      ) : brainExplanation ? (
                        <div className="prose prose-invert prose-orange max-w-none">
                          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
                            <div className="p-2 bg-orange-500/20 rounded-md">
                              {selectedBrain.icon}
                            </div>
                            <h3 className="text-lg font-bold uppercase tracking-tight m-0">Perspective: {selectedBrain.name}</h3>
                          </div>
                          <ReactMarkdown>{brainExplanation}</ReactMarkdown>
                        </div>
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center py-20">
                          <MessageSquare className="w-12 h-12 text-white/10 mb-4" />
                          <p className="text-white/30 uppercase tracking-widest text-sm">Enter a topic and select a brain to begin.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'Career Hub' && (
            <motion.div
              key="career-hub"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-6xl mx-auto"
            >
              <div className="mb-12">
                <p className="text-[10px] text-orange-500 uppercase tracking-[0.3em] mb-2">Career Accelerator</p>
                <h2 className="text-4xl font-bold tracking-tighter uppercase mb-2">AI Internship Finder & Prep</h2>
                <p className="text-white/50 text-sm">Find roles, optimize your resume, and master the interview with Nexus AI.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Column: Search & Results */}
                <div className="lg:col-span-4 space-y-6">
                  <div className="p-6 bg-white/5 border border-white/10 rounded-sm">
                    <h3 className="text-xs font-bold uppercase mb-4 tracking-widest text-white/40">Find Internships</h3>
                    <div className="flex gap-2 mb-4">
                      <input 
                        type="text" 
                        placeholder="e.g. AI Research, ML Engineer..."
                        className="flex-1 bg-white/5 border border-white/10 rounded-sm px-3 py-2 text-xs focus:outline-none focus:border-orange-500 transition-colors"
                        onKeyDown={(e) => e.key === 'Enter' && findInternships(e.currentTarget.value)}
                      />
                      <button 
                        onClick={() => findInternships('AI Software Engineering')}
                        disabled={isSearchingInternships}
                        className="p-2 bg-orange-500 text-black rounded-sm hover:bg-white transition-colors disabled:opacity-50"
                      >
                        <Search className="w-4 h-4" />
                      </button>
                    </div>

                    {isSearchingInternships ? (
                      <div className="py-12 flex flex-col items-center justify-center gap-4">
                        <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
                        <p className="text-[10px] text-white/40 uppercase tracking-widest">Scanning Global Markets...</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {internships.map((job) => (
                          <div 
                            key={job.id} 
                            className={`p-4 bg-white/5 border rounded-sm transition-all cursor-pointer group ${
                              selectedInternship?.id === job.id ? 'border-orange-500 bg-orange-500/5' : 'border-white/10 hover:border-orange-500/50'
                            }`}
                            onClick={() => {
                              setSelectedInternship(job);
                              setOptimizedResume(null);
                              setOptimizedCoverLetter(null);
                              setInterviewChat([]);
                              setInterviewFeedback(null);
                            }}
                          >
                            <div className="flex justify-between items-start mb-1">
                              <h4 className="text-xs font-bold uppercase tracking-tight group-hover:text-orange-500 transition-colors">{job.title}</h4>
                              <button 
                                onClick={(e) => { e.stopPropagation(); toggleSaveInternship(job); }}
                                className={`p-1 rounded-full transition-colors ${
                                  savedInternships.find(i => i.id === job.id) ? 'text-orange-500' : 'text-white/20 hover:text-white'
                                }`}
                              >
                                <Bookmark className={`w-3 h-3 ${savedInternships.find(i => i.id === job.id) ? 'fill-current' : ''}`} />
                              </button>
                            </div>
                            <p className="text-[10px] text-white/60 mb-2">{job.company} • {job.location}</p>
                            <div className="flex gap-3">
                              <span className="text-[8px] text-white/30 font-mono uppercase">{job.postedDate}</span>
                            </div>
                          </div>
                        ))}
                        {internships.length === 0 && (
                          <div className="py-12 text-center border border-dashed border-white/10 rounded-sm">
                            <Briefcase className="w-8 h-8 text-white/10 mx-auto mb-2" />
                            <p className="text-[10px] text-white/30 uppercase tracking-widest">No results yet</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {savedInternships.length > 0 && (
                    <div className="p-6 bg-white/5 border border-white/10 rounded-sm">
                      <h3 className="text-xs font-bold uppercase mb-4 tracking-widest text-white/40">Saved Roles</h3>
                      <div className="space-y-2">
                        {savedInternships.map((job) => (
                          <div 
                            key={job.id} 
                            onClick={() => setSelectedInternship(job)}
                            className="flex items-center justify-between p-2 bg-white/5 rounded-sm border border-white/5 hover:border-orange-500/30 cursor-pointer transition-all"
                          >
                            <div className="truncate pr-2">
                              <p className="text-[10px] font-bold uppercase truncate">{job.title}</p>
                              <p className="text-[8px] text-white/40 truncate">{job.company}</p>
                            </div>
                            <button 
                              onClick={(e) => { e.stopPropagation(); toggleSaveInternship(job); }}
                              className="text-orange-500 hover:text-white transition-colors"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column: Prep Area */}
                <div className="lg:col-span-8 space-y-6">
                  {/* Resume & Cover Letter Section */}
                  <div className="p-6 bg-white/5 border border-white/10 rounded-sm">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-bold uppercase tracking-tight flex items-center gap-3">
                        <FileText className="w-5 h-5 text-orange-500" />
                        Application Prep
                      </h3>
                      <div className="flex gap-4">
                        {selectedInternship && (
                          <>
                            <button 
                              onClick={() => optimizeResume(selectedInternship)}
                              disabled={isOptimizingResume}
                              className="text-[10px] text-orange-500 hover:text-white uppercase tracking-widest disabled:opacity-50"
                            >
                              {isOptimizingResume ? 'Optimizing...' : 'Optimize Resume'}
                            </button>
                            <button 
                              onClick={() => optimizeCoverLetter(selectedInternship)}
                              disabled={isOptimizingCoverLetter}
                              className="text-[10px] text-blue-500 hover:text-white uppercase tracking-widest disabled:opacity-50"
                            >
                              {isOptimizingCoverLetter ? 'Generating...' : 'Gen Cover Letter'}
                            </button>
                          </>
                        )}
                        <button 
                          onClick={() => { setOptimizedResume(null); setOptimizedCoverLetter(null); }}
                          className="text-[10px] text-white/30 hover:text-white uppercase tracking-widest"
                        >
                          Edit Profile
                        </button>
                      </div>
                    </div>

                    {!optimizedResume && !optimizedCoverLetter ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-4">
                          <div>
                            <label className="text-[10px] text-white/40 uppercase tracking-widest mb-1 block">Full Name</label>
                            <input 
                              type="text" 
                              value={resumeData.name}
                              onChange={(e) => setResumeData({...resumeData, name: e.target.value})}
                              className="w-full bg-white/5 border border-white/10 rounded-sm px-3 py-2 text-xs focus:outline-none focus:border-orange-500 transition-colors"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-white/40 uppercase tracking-widest mb-1 block">Experience</label>
                            <textarea 
                              rows={4}
                              value={resumeData.experience}
                              onChange={(e) => setResumeData({...resumeData, experience: e.target.value})}
                              className="w-full bg-white/5 border border-white/10 rounded-sm px-3 py-2 text-xs focus:outline-none focus:border-orange-500 transition-colors resize-none"
                            />
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div>
                            <label className="text-[10px] text-white/40 uppercase tracking-widest mb-1 block">Skills</label>
                            <input 
                              type="text" 
                              value={resumeData.skills}
                              onChange={(e) => setResumeData({...resumeData, skills: e.target.value})}
                              className="w-full bg-white/5 border border-white/10 rounded-sm px-3 py-2 text-xs focus:outline-none focus:border-orange-500 transition-colors"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-white/40 uppercase tracking-widest mb-1 block">Projects</label>
                            <textarea 
                              rows={4}
                              value={resumeData.projects}
                              onChange={(e) => setResumeData({...resumeData, projects: e.target.value})}
                              className="w-full bg-white/5 border border-white/10 rounded-sm px-3 py-2 text-xs focus:outline-none focus:border-orange-500 transition-colors resize-none"
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {optimizedResume && (
                          <div className="relative group">
                            <div className="flex justify-between items-center mb-2">
                              <h4 className="text-[10px] font-bold uppercase text-orange-500">Optimized Resume</h4>
                              <button 
                                onClick={() => copyToClipboard(optimizedResume)}
                                className="p-1 text-white/20 hover:text-orange-500 transition-colors"
                                title="Copy to Clipboard"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                            </div>
                            <div className="prose prose-invert prose-sm max-w-none bg-white/5 p-6 rounded-sm border border-white/10 max-h-[300px] overflow-y-auto custom-scrollbar">
                              <ReactMarkdown>{optimizedResume}</ReactMarkdown>
                            </div>
                          </div>
                        )}
                        {optimizedCoverLetter && (
                          <div className="relative group">
                            <div className="flex justify-between items-center mb-2">
                              <h4 className="text-[10px] font-bold uppercase text-blue-500">Tailored Cover Letter</h4>
                              <button 
                                onClick={() => copyToClipboard(optimizedCoverLetter)}
                                className="p-1 text-white/20 hover:text-blue-500 transition-colors"
                                title="Copy to Clipboard"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                            </div>
                            <div className="prose prose-invert prose-sm max-w-none bg-white/5 p-6 rounded-sm border border-white/10 max-h-[300px] overflow-y-auto custom-scrollbar">
                              <ReactMarkdown>{optimizedCoverLetter}</ReactMarkdown>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Interview Section */}
                  <div className="p-6 bg-white/5 border border-white/10 rounded-sm">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-bold uppercase tracking-tight flex items-center gap-3">
                        <MessageSquare className="w-5 h-5 text-blue-500" />
                        Mock Interview Simulator
                      </h3>
                      {selectedInternship && interviewChat.length === 0 && !interviewFeedback && (
                        <button 
                          onClick={() => startMockInterview(selectedInternship)}
                          className="px-4 py-1 bg-blue-500 text-white text-[10px] font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-colors"
                        >
                          Start Interview
                        </button>
                      )}
                    </div>

                    {interviewFeedback ? (
                      <div className="space-y-6">
                        <div className="p-6 bg-blue-500/10 border border-blue-500/20 rounded-sm">
                          <h4 className="text-xs font-bold uppercase mb-4 tracking-widest text-blue-500">Interview Feedback</h4>
                          <div className="prose prose-invert prose-sm max-w-none">
                            <ReactMarkdown>{interviewFeedback}</ReactMarkdown>
                          </div>
                        </div>
                        <button 
                          onClick={() => setInterviewFeedback(null)}
                          className="px-6 py-2 border border-white/10 text-[10px] uppercase tracking-widest hover:bg-white hover:text-black transition-all"
                        >
                          Restart Interview
                        </button>
                      </div>
                    ) : interviewChat.length > 0 ? (
                      <div className="space-y-4">
                        <div className="h-[300px] overflow-y-auto custom-scrollbar space-y-4 mb-4 p-4 bg-black/20 rounded-sm border border-white/5">
                          {interviewChat.map((msg, i) => (
                            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                              <div className={`max-w-[80%] p-3 rounded-sm text-xs leading-relaxed ${
                                msg.role === 'user' ? 'bg-blue-500 text-white' : 'bg-white/10 text-white/80'
                              }`}>
                                {msg.text}
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            placeholder="Type your response..."
                            className="flex-1 bg-white/5 border border-white/10 rounded-sm px-4 py-3 text-xs focus:outline-none focus:border-blue-500 transition-colors"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && e.currentTarget.value) {
                                sendInterviewMessage(e.currentTarget.value);
                                e.currentTarget.value = '';
                              }
                            }}
                          />
                          <button className="px-6 bg-blue-500 text-white text-[10px] font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-colors">
                            Send
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="py-12 text-center border border-dashed border-white/10 rounded-sm">
                        <p className="text-[10px] text-white/30 uppercase tracking-widest mb-4">Select an internship to start a mock interview</p>
                        <div className="flex justify-center gap-4">
                          <div className="flex items-center gap-2 text-[10px] text-white/50">
                            <Zap className="w-3 h-3 text-orange-500" />
                            AI Recruiter
                          </div>
                          <div className="flex items-center gap-2 text-[10px] text-white/50">
                            <Database className="w-3 h-3 text-blue-500" />
                            Role-Specific Questions
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'Memory' && (
            <motion.div
              key="memory"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-6xl mx-auto"
            >
              <div className="mb-12">
                <p className="text-[10px] text-orange-500 uppercase tracking-[0.3em] mb-2">Nexus Context Memory Engine</p>
                <h2 className="text-4xl font-bold tracking-tighter uppercase mb-2">Your Knowledge Graph History</h2>
                <p className="text-white/50 text-sm">Review past struggles, mistakes, and how Nexus is personalizing your journey.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                  <div className="p-6 bg-white/5 border border-white/10 rounded-sm">
                    <h3 className="text-lg font-bold uppercase tracking-tight mb-6 flex items-center gap-3">
                      <History className="w-5 h-5 text-orange-500" />
                      Recent Struggles & Mistakes
                    </h3>
                    <div className="space-y-4">
                      {userMemory.map((item) => (
                        <div key={item.id} className="p-6 bg-white/5 border border-white/10 rounded-sm relative overflow-hidden group hover:bg-white/[0.08] transition-all">
                          <div className={`absolute left-0 top-0 bottom-0 w-1 ${item.type === 'mistake' ? 'bg-red-500' : 'bg-orange-500'}`} />
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-3">
                              <span className={`px-2 py-0.5 rounded-sm text-[8px] font-bold uppercase ${
                                item.type === 'mistake' ? 'bg-red-500/20 text-red-500' : 'bg-orange-500/20 text-orange-500'
                              }`}>
                                {item.type}
                              </span>
                              <h4 className="text-sm font-bold uppercase tracking-tight">{item.topic}</h4>
                            </div>
                            <span className="text-[10px] text-white/30 font-mono">{item.timestamp}</span>
                          </div>
                          <p className="text-xs text-white/60 leading-relaxed">{item.details}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="p-6 bg-white/5 border border-white/10 rounded-sm">
                    <h3 className="text-xs font-bold uppercase mb-6 tracking-widest text-white/40">Engine Optimization</h3>
                    <div className="space-y-6">
                      <div className="flex items-start gap-4">
                        <div className="p-2 bg-blue-500/10 rounded-md">
                          <Database className="w-4 h-4 text-blue-500" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase mb-1">Vector Context Loaded</p>
                          <p className="text-[9px] text-white/40 leading-tight">Nexus has indexed {userMemory.length} memory units to refine your next Micro Mastery session.</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-4">
                        <div className="p-2 bg-green-500/10 rounded-md">
                          <Zap className="w-4 h-4 text-green-500" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase mb-1">Adaptive Scaffolding</p>
                          <p className="text-[9px] text-white/40 leading-tight">Complexity for "Distributed Systems" has been auto-reduced by 15% to address recent gaps.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 bg-orange-500/10 border border-orange-500/20 rounded-sm">
                    <h3 className="text-xs font-bold uppercase mb-4 tracking-widest text-orange-500">Next Personalization</h3>
                    <p className="text-xs text-white/70 leading-relaxed mb-4">
                      Based on your struggle with **HNSW indexing**, your next session in "Vector Databases" will include a dedicated visual breakdown of graph navigation.
                    </p>
                    <button 
                      onClick={() => generateMicroSkills('Vector Databases')}
                      className="w-full py-2 bg-orange-500 text-black text-[10px] font-bold uppercase tracking-widest hover:bg-white transition-colors"
                    >
                      Start Personalized Unit
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'Mock Tests' && (
            <motion.div
              key="mock-tests"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-6xl mx-auto"
            >
              <div className="mb-12">
                <h2 className="text-4xl font-bold tracking-tighter uppercase mb-2">Mock Assessment Lab</h2>
                <p className="text-white/50 text-sm">Validate your knowledge graph through simulated industry challenges.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                <div className="lg:col-span-3 space-y-8">
                  {testStatus === 'idle' && (
                    <div className="p-12 bg-white/5 border border-white/10 rounded-sm text-center">
                      <div className="w-20 h-20 bg-orange-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-orange-500/20">
                        <Target className="w-10 h-10 text-orange-500" />
                      </div>
                      <h3 className="text-2xl font-bold uppercase tracking-tight mb-4">Ready for Assessment?</h3>
                      <p className="text-white/50 text-sm max-w-md mx-auto mb-8">
                        This test contains {MOCK_QUESTIONS.length} advanced questions covering System Architecture, RAG, and Vector DBs. You have 25 minutes to complete it.
                      </p>
                      <button 
                        onClick={handleStartTest}
                        className="px-12 py-4 bg-orange-500 text-black font-bold uppercase tracking-[0.2em] text-sm hover:bg-white transition-colors"
                      >
                        Begin Assessment
                      </button>
                    </div>
                  )}

                  {testStatus === 'running' && (
                    <div className="p-8 bg-white/5 border border-white/10 rounded-sm">
                      <div className="flex justify-between items-center mb-8">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-orange-500/20 rounded-md">
                            <Target className="w-5 h-5 text-orange-500" />
                          </div>
                          <h3 className="text-lg font-bold uppercase tracking-tight">Active Assessment: System Architecture</h3>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-white/40 uppercase tracking-widest">Time Remaining</p>
                          <p className={`text-xl font-mono font-bold ${timeLeft < 300 ? 'text-red-500 animate-pulse' : ''}`}>
                            {formatTime(timeLeft)}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-8">
                        <div className="p-6 bg-white/[0.02] border border-white/10 rounded-sm">
                          <p className="text-[10px] text-orange-500 font-mono mb-2 uppercase">Question {currentQuestionIdx + 1} of {MOCK_QUESTIONS.length}</p>
                          <p className="text-lg font-medium leading-tight mb-6">
                            {MOCK_QUESTIONS[currentQuestionIdx].text}
                          </p>
                          <div className="space-y-3">
                            {MOCK_QUESTIONS[currentQuestionIdx].options.map((option, i) => {
                              const isSelected = selectedAnswer === i;
                              const isCorrect = i === MOCK_QUESTIONS[currentQuestionIdx].correctAnswer;
                              const showFeedback = selectedAnswer !== null;
                              
                              let borderClass = 'border-white/10';
                              let bgClass = 'bg-white/5';
                              
                              if (showFeedback) {
                                if (isCorrect) {
                                  borderClass = 'border-green-500/50';
                                  bgClass = 'bg-green-500/10';
                                } else if (isSelected) {
                                  borderClass = 'border-red-500/50';
                                  bgClass = 'bg-red-500/10';
                                }
                              } else if (isSelected) {
                                borderClass = 'border-orange-500/50';
                                bgClass = 'bg-white/10';
                              }

                              return (
                                <button 
                                  key={i} 
                                  onClick={() => handleAnswerSelect(i)}
                                  disabled={showFeedback}
                                  className={`w-full p-4 ${bgClass} border ${borderClass} rounded-sm text-left text-sm hover:border-orange-500/50 transition-all flex items-center gap-4`}
                                >
                                  <div className={`w-6 h-6 rounded-full border ${isSelected ? 'border-orange-500' : 'border-white/20'} flex items-center justify-center text-[10px] font-bold`}>
                                    {String.fromCharCode(65 + i)}
                                  </div>
                                  {option}
                                  {showFeedback && isCorrect && <CheckCircle2 className="w-4 h-4 text-green-500 ml-auto" />}
                                  {showFeedback && isSelected && !isCorrect && <X className="w-4 h-4 text-red-500 ml-auto" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                        <div className="flex justify-end">
                          <button 
                            onClick={handleNextQuestion}
                            disabled={selectedAnswer === null}
                            className="px-8 py-3 bg-orange-500 text-black text-xs font-bold uppercase tracking-widest hover:bg-white transition-colors disabled:opacity-50"
                          >
                            {currentQuestionIdx === MOCK_QUESTIONS.length - 1 ? 'Finish Test' : 'Next Question'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {testStatus === 'finished' && (
                    <div className="p-12 bg-white/5 border border-white/10 rounded-sm text-center">
                      <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-500/20">
                        <Award className="w-10 h-10 text-green-500" />
                      </div>
                      <h3 className="text-2xl font-bold uppercase tracking-tight mb-2">Assessment Complete</h3>
                      <p className="text-white/40 text-[10px] uppercase tracking-widest mb-8">System Architecture Certification</p>
                      
                      <div className="grid grid-cols-3 gap-4 max-w-md mx-auto mb-12">
                        <div className="p-4 bg-white/5 border border-white/10 rounded-sm">
                          <p className="text-[10px] text-white/40 uppercase mb-1">Score</p>
                          <p className="text-2xl font-mono font-bold text-orange-500">{Math.round((testScore / MOCK_QUESTIONS.length) * 100)}%</p>
                        </div>
                        <div className="p-4 bg-white/5 border border-white/10 rounded-sm">
                          <p className="text-[10px] text-white/40 uppercase mb-1">Correct</p>
                          <p className="text-2xl font-mono font-bold">{testScore}/{MOCK_QUESTIONS.length}</p>
                        </div>
                        <div className="p-4 bg-white/5 border border-white/10 rounded-sm">
                          <p className="text-[10px] text-white/40 uppercase mb-1">Time</p>
                          <p className="text-2xl font-mono font-bold">{formatTime(1500 - timeLeft)}</p>
                        </div>
                      </div>

                      <div className="flex gap-4 justify-center">
                        <button 
                          onClick={handleStartTest}
                          className="px-8 py-4 bg-white text-black font-bold uppercase tracking-[0.2em] text-sm hover:bg-orange-500 transition-colors"
                        >
                          Retake Test
                        </button>
                        <button 
                          onClick={() => setActiveTab('Dashboard')}
                          className="px-8 py-4 border border-white/10 text-white font-bold uppercase tracking-[0.2em] text-sm hover:bg-white/5 transition-colors"
                        >
                          Return to Dashboard
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-6">
                  <div className="p-6 bg-white/5 border border-white/10 rounded-sm">
                    <h4 className="text-xs font-bold uppercase mb-6 tracking-widest text-white/40">Readiness Metrics</h4>
                    <div className="space-y-6">
                      <div>
                        <div className="flex justify-between text-[10px] uppercase tracking-wider mb-2">
                          <span>Accuracy</span>
                          <span className="text-green-500">88%</span>
                        </div>
                        <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                          <div className="bg-green-500 h-full w-[88%]" />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-[10px] uppercase tracking-wider mb-2">
                          <span>Speed</span>
                          <span className="text-blue-500">72%</span>
                        </div>
                        <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                          <div className="bg-blue-500 h-full w-[72%]" />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-[10px] uppercase tracking-wider mb-2">
                          <span>Consistency</span>
                          <span className="text-orange-500">95%</span>
                        </div>
                        <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                          <div className="bg-orange-500 h-full w-[95%]" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 bg-white/5 border border-white/10 rounded-sm">
                    <h4 className="text-xs font-bold uppercase mb-4 tracking-widest text-white/40">Past Performance</h4>
                    <div className="space-y-4">
                      {pastTests.map((test, i) => (
                        <div key={i} className="flex justify-between items-center p-3 bg-white/[0.02] border border-white/5 rounded-sm">
                          <div>
                            <p className="text-[10px] font-bold uppercase">{test.title}</p>
                            <p className="text-[8px] text-white/40 uppercase">{test.date}</p>
                          </div>
                          <span className="text-xs font-mono font-bold text-orange-500">{test.score}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'PRD' && (
            <motion.div
              key="prd"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-4xl mx-auto"
            >
              <div className="p-12 bg-white/5 border border-white/10 rounded-sm prose prose-invert prose-orange max-w-none">
                <ReactMarkdown>{PRD_CONTENT}</ReactMarkdown>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Adaptive UI Feedback Toast */}
      <AnimatePresence>
        {learningStyle !== 'Neutral' && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed bottom-8 right-8 p-4 bg-orange-500 text-black rounded-sm shadow-2xl flex items-center gap-3 z-[100]"
          >
            <div className="p-2 bg-black/10 rounded-full">
              <Info className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest">Adaptive UI Active</p>
              <p className="text-xs font-medium">Optimizing for {learningStyle} learning style.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
