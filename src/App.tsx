import React, { useState, useEffect } from 'react';
import { 
  Activity, Database, GitMerge, Brain, BarChart3, 
  ChevronDown, FileText, Server, Layers, Users, 
  Clock, AlertCircle, ArrowRight, CheckCircle2, 
  Search, Sliders, PlayCircle, TrendingUp, Network,
  ExternalLink
} from 'lucide-react';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, Legend, ReferenceLine 
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

// --- Mock Data for Visualizations ---

const FEATURE_IMPORTANCE_DATA = [
  { feature: 'Prior Admits', importance: 0.35 },
  { feature: 'Age Group', importance: 0.22 },
  { feature: 'Charlson Index', importance: 0.18 },
  { feature: 'Length of Stay', importance: 0.12 },
  { feature: 'Emergency Dept', importance: 0.08 },
  { feature: 'Lab: Albumin', importance: 0.05 },
];

const ROC_DATA = [
  { fpr: 0, tpr: 0 },
  { fpr: 0.1, tpr: 0.55 },
  { fpr: 0.2, tpr: 0.75 },
  { fpr: 0.3, tpr: 0.85 },
  { fpr: 0.5, tpr: 0.92 },
  { fpr: 0.8, tpr: 0.97 },
  { fpr: 1, tpr: 1 },
];

const LOS_DISTRIBUTION = [
  { day: '0-2', patients: 1200, readmitted: 50 },
  { day: '3-5', patients: 2500, readmitted: 300 },
  { day: '6-10', patients: 1800, readmitted: 450 },
  { day: '11-20', patients: 800, readmitted: 320 },
  { day: '21+', patients: 400, readmitted: 210 },
];

// --- Sub-Components ---

const SectionHeading = ({ title, subtitle, icon: Icon }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.6 }}
    className="mb-12 text-center"
  >
    <div className="flex items-center justify-center gap-2 mb-3">
      {Icon && <Icon className="text-blue-600" size={24} />}
      <h2 className="text-3xl md:text-4xl font-bold text-slate-900">{title}</h2>
    </div>
    <p className="text-slate-600 max-w-2xl mx-auto text-lg">{subtitle}</p>
  </motion.div>
);

const NavItem = ({ section, label, activeSection, scrollToSection }) => (
  <button
    onClick={() => scrollToSection(section)}
    className={`relative px-4 py-2 text-sm font-medium transition-all duration-300 rounded-full ${
      activeSection === section
        ? 'text-blue-600 bg-blue-50'
        : 'text-slate-600 hover:bg-slate-100 hover:text-blue-600'
    }`}
  >
    {label}
    {activeSection === section && (
      <motion.div 
        layoutId="active-pill"
        className="absolute inset-0 rounded-full border-2 border-blue-600"
        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
      />
    )}
  </button>
);

// --- 1. Patient Journey Graph Visualization (SVG Animation) ---
const PatientJourneyGraph = () => {
  const [activeNode, setActiveNode] = useState(0);
  
  // Simulate a patient moving through nodes
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveNode((prev) => (prev + 1) % 5);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const nodes = [
    { id: 0, x: 50, y: 150, label: 'Emergency', color: '#3b82f6' },
    { id: 1, x: 200, y: 50, label: 'ICU', color: '#ef4444' },
    { id: 2, x: 200, y: 250, label: 'Med-Surg', color: '#10b981' },
    { id: 3, x: 350, y: 150, label: 'Step-Down', color: '#f59e0b' },
    { id: 4, x: 500, y: 150, label: 'Discharge', color: '#6366f1' },
  ];

  // Edges define the flow
  const edges = [
    { from: 0, to: 1 }, { from: 0, to: 2 },
    { from: 1, to: 3 }, { from: 2, to: 3 },
    { from: 3, to: 4 }
  ];

  return (
    <div className="bg-slate-900 rounded-xl p-6 shadow-xl border border-slate-800 w-full h-[350px] flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute top-4 left-4 text-slate-400 text-xs uppercase tracking-wider font-bold flex items-center gap-2">
        <Network size={14} /> Patient Flow Simulation
      </div>
      
      <svg width="100%" height="100%" viewBox="0 0 550 300" className="max-w-2xl">
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="28" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="#475569" />
          </marker>
        </defs>

        {/* Edges */}
        {edges.map((edge, i) => {
          const start = nodes[edge.from];
          const end = nodes[edge.to];
          return (
            <motion.line
              key={i}
              x1={start.x} y1={start.y}
              x2={end.x} y2={end.y}
              stroke="#334155"
              strokeWidth="2"
              markerEnd="url(#arrowhead)"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5, delay: i * 0.2 }}
            />
          );
        })}

        {/* Animated Patient Dot */}
        <motion.circle
          r="6"
          fill="#fff"
          animate={{
            cx: nodes[activeNode].x,
            cy: nodes[activeNode].y,
          }}
          transition={{ type: "spring", stiffness: 60, damping: 15 }}
        />

        {/* Nodes */}
        {nodes.map((node) => (
          <g key={node.id}>
            <motion.circle
              cx={node.x} cy={node.y} r="20"
              fill={activeNode === node.id ? node.color : '#1e293b'}
              stroke={node.color}
              strokeWidth={activeNode === node.id ? 4 : 2}
              whileHover={{ scale: 1.2 }}
            />
            <text x={node.x} y={node.y + 35} textAnchor="middle" fill="#94a3b8" fontSize="12" fontWeight="600">
              {node.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

// --- 2. Interactive Prediction Simulator ---
const PredictionSimulator = () => {
  const [age, setAge] = useState(65);
  const [priorAdmits, setPriorAdmits] = useState(1);
  const [comorbidities, setComorbidities] = useState(2);
  const [los, setLos] = useState(5);
  const [riskScore, setRiskScore] = useState(0);

  // Simple heuristic for demo purposes
  useEffect(() => {
    const baseRisk = 10;
    const ageFactor = (age - 40) * 0.5;
    const priorFactor = priorAdmits * 12;
    const comorbFactor = comorbidities * 5;
    const losFactor = los > 14 ? 15 : los * 0.5;
    
    let total = baseRisk + ageFactor + priorFactor + comorbFactor + losFactor;
    total = Math.min(Math.max(total, 5), 99); // Clamp between 5% and 99%
    setRiskScore(total.toFixed(1));
  }, [age, priorAdmits, comorbidities, los]);

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200">
      <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Brain size={20} className="text-purple-600" /> Live Risk Simulator
          </h3>
          <p className="text-xs text-slate-500">Adjust parameters to estimate readmission risk</p>
        </div>
        <div className="text-right">
          <div className={`text-3xl font-black ${riskScore > 50 ? 'text-rose-500' : riskScore > 25 ? 'text-amber-500' : 'text-emerald-500'}`}>
            {riskScore}%
          </div>
          <div className="text-xs font-bold uppercase text-slate-400">Probability</div>
        </div>
      </div>

      <div className="space-y-5">
        <div>
          <div className="flex justify-between text-sm mb-2 font-medium text-slate-700">
            <span>Patient Age</span>
            <span>{age} yrs</span>
          </div>
          <input 
            type="range" min="18" max="100" value={age} 
            onChange={(e) => setAge(Number(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
          />
        </div>
        
        <div>
          <div className="flex justify-between text-sm mb-2 font-medium text-slate-700">
            <span>Prior Admissions (Last Year)</span>
            <span>{priorAdmits}</span>
          </div>
          <input 
            type="range" min="0" max="10" value={priorAdmits} 
            onChange={(e) => setPriorAdmits(Number(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-50 p-3 rounded-lg">
            <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Comorbidities</label>
            <div className="flex items-center gap-2">
              <button onClick={() => setComorbidities(Math.max(0, comorbidities - 1))} className="w-6 h-6 bg-white rounded border hover:bg-slate-100">-</button>
              <span className="font-mono font-bold w-4 text-center">{comorbidities}</span>
              <button onClick={() => setComorbidities(comorbidities + 1)} className="w-6 h-6 bg-white rounded border hover:bg-slate-100">+</button>
            </div>
          </div>
          <div className="bg-slate-50 p-3 rounded-lg">
            <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Length of Stay</label>
            <div className="flex items-center gap-2">
              <button onClick={() => setLos(Math.max(1, los - 1))} className="w-6 h-6 bg-white rounded border hover:bg-slate-100">-</button>
              <span className="font-mono font-bold w-4 text-center">{los}</span>
              <button onClick={() => setLos(los + 1)} className="w-6 h-6 bg-white rounded border hover:bg-slate-100">+</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- 3. Interactive Pipeline Stepper ---
const InteractivePipeline = () => {
  const [activeStep, setActiveStep] = useState(0);
  const steps = [
    { title: "Ingestion", icon: Server, desc: "Raw CSVs -> Data Lake" },
    { title: "Processing", icon: GitMerge, desc: "Spark Cleaning & Joins" },
    { title: "Features", icon: Layers, desc: "Graph & Clinical Aggregates" },
    { title: "Modeling", icon: Brain, desc: "XGBoost Training" }
  ];

  return (
    <div className="w-full">
      <div className="flex justify-between mb-8 relative">
        {/* Connecting Line */}
        <div className="absolute top-6 left-0 w-full h-1 bg-slate-200 -z-10"></div>
        <div className="absolute top-6 left-0 h-1 bg-blue-500 transition-all duration-500 -z-10" style={{ width: `${(activeStep / (steps.length - 1)) * 100}%` }}></div>

        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isActive = idx === activeStep;
          const isCompleted = idx < activeStep;
          
          return (
            <button 
              key={idx}
              onClick={() => setActiveStep(idx)}
              className="group flex flex-col items-center focus:outline-none"
            >
              <div className={`w-12 h-12 rounded-full flex items-center justify-center border-4 transition-all duration-300 ${
                isActive ? 'bg-blue-600 border-blue-200 text-white scale-110' : 
                isCompleted ? 'bg-blue-500 border-blue-500 text-white' : 
                'bg-white border-slate-200 text-slate-400 group-hover:border-blue-300'
              }`}>
                <Icon size={20} />
              </div>
              <div className="mt-3 text-center">
                <div className={`text-sm font-bold ${isActive ? 'text-blue-800' : 'text-slate-600'}`}>{step.title}</div>
              </div>
            </button>
          );
        })}
      </div>

      <motion.div 
        key={activeStep}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-50 rounded-xl p-6 border border-slate-200"
      >
        <h4 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
          <PlayCircle size={18} className="text-blue-500"/> Current Stage: {steps[activeStep].title}
        </h4>
        <p className="text-slate-600 mb-4">{steps[activeStep].desc}</p>
        
        <div className="grid grid-cols-2 gap-4 text-sm">
           <div className="bg-white p-3 rounded border border-slate-100">
             <span className="block text-xs font-bold text-slate-400 uppercase">Input</span>
             {idxToInput(activeStep)}
           </div>
           <div className="bg-white p-3 rounded border border-slate-100">
             <span className="block text-xs font-bold text-slate-400 uppercase">Output</span>
             {idxToOutput(activeStep)}
           </div>
        </div>
      </motion.div>
    </div>
  );
};

// Helpers for stepper content
const idxToInput = (i) => ['Raw CSVs (PhysioNet)', 'Silver Tables', 'Patient Journeys', 'Feature Matrix'][i];
const idxToOutput = (i) => ['Bronze Parquet', 'Cleaned Silver Data', 'Gold Features', 'Trained Model (.pkl)'][i];

// --- Main Application ---

export default function PatientOutcomesCaseStudy() {
  const [activeSection, setActiveSection] = useState('hero');
  const [scrolled, setScrolled] = useState(false);
  const [dataFilter, setDataFilter] = useState('los'); // 'los' or 'features'

  // Handle Scroll for Navbar
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
      const sections = ['hero', 'problem', 'data', 'pipeline', 'model', 'results'];
      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top >= -150 && rect.top <= 300) {
            setActiveSection(section);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 overflow-x-hidden">
      
      {/* Floating Progress Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/90 backdrop-blur-lg shadow-md py-2' : 'bg-transparent py-6'
      }`}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => scrollToSection('hero')}>
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
              <Activity size={20} />
            </div>
            <span className={`font-bold text-lg tracking-tight ${scrolled ? 'text-slate-800' : 'text-slate-900'}`}>
              MediPredict<span className="text-blue-600">.AI</span>
            </span>
          </div>
          
          <div className="hidden md:flex items-center gap-2 bg-slate-100/80 p-1.5 rounded-full backdrop-blur-md border border-white/20 shadow-inner">
            <NavItem section="problem" label="Problem" activeSection={activeSection} scrollToSection={scrollToSection} />
            <NavItem section="data" label="Data" activeSection={activeSection} scrollToSection={scrollToSection} />
            <NavItem section="pipeline" label="Pipeline" activeSection={activeSection} scrollToSection={scrollToSection} />
            <NavItem section="model" label="Model" activeSection={activeSection} scrollToSection={scrollToSection} />
            <NavItem section="results" label="Impact" activeSection={activeSection} scrollToSection={scrollToSection} />
          </div>

          <button 
             onClick={() => window.open('https://physionet.org/content/mimiciv/3.1/', '_blank')}
             className="hidden lg:flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20"
          >
             View Dataset <ArrowRight size={14} />
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="hero" className="relative pt-32 pb-20 px-6 min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Background Animations */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-blue-50/50 -skew-x-12 transform origin-top-right -z-10"></div>
        <motion.div 
          animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
          transition={{ duration: 20, repeat: Infinity, repeatType: "reverse" }}
          className="absolute top-20 left-10 w-72 h-72 bg-indigo-200/30 rounded-full blur-3xl -z-10"
        />
        <motion.div 
          animate={{ scale: [1, 1.2, 1], rotate: [0, -5, 5, 0] }}
          transition={{ duration: 15, repeat: Infinity, repeatType: "reverse" }}
          className="absolute bottom-20 right-10 w-96 h-96 bg-blue-200/30 rounded-full blur-3xl -z-10"
        />

        <div className="max-w-5xl mx-auto text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 text-blue-700 text-sm font-semibold mb-8 border border-blue-100 shadow-sm backdrop-blur-sm"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            MIMIC-IV Case Study
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight mb-6 leading-[1.1]"
          >
            Enhancing Patient Journeys <br className="hidden md:block" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
              Reducing Readmissions
            </span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            A scalable Data Lakehouse solution predicting 30-day ICU readmission risks using 50GB+ of real-world clinical data.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col md:flex-row items-center justify-center gap-4"
          >
            <button onClick={() => scrollToSection('problem')} className="px-8 py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-500/30 transition-all w-full md:w-auto">
              Explore Analysis
            </button>
            <button onClick={() => scrollToSection('model')} className="px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold hover:bg-slate-50 hover:border-slate-300 transition-all w-full md:w-auto flex items-center justify-center gap-2">
              <PlayCircle size={18} /> Try Simulator
            </button>
          </motion.div>
        </div>
      </section>

      {/* Problem & Objective */}
      <section id="problem" className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-3xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                <AlertCircle className="text-rose-500" />
                The Challenge
              </h2>
              <p className="text-lg text-slate-600 mb-6 leading-relaxed">
                Unplanned hospital readmissions cost billions and jeopardize patient health. Identifying high-risk patients *before* discharge allows hospitals to intervene proactively.
              </p>
              
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 mb-8">
                 <h4 className="font-bold text-slate-800 mb-4">Project Goals</h4>
                 <ul className="space-y-3">
                    {['Predict 30-day readmission probability', 'Identify bottlenecks in patient transfer flow', 'Process 500K+ admissions efficiently'].map((item, i) => (
                      <li key={i} className="flex items-center gap-3 text-slate-700">
                        <CheckCircle2 size={18} className="text-blue-500 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                 </ul>
              </div>
            </motion.div>

            <motion.div
               initial={{ opacity: 0, scale: 0.9 }}
               whileInView={{ opacity: 1, scale: 1 }}
               viewport={{ once: true }}
               transition={{ duration: 0.8 }}
            >
              <PatientJourneyGraph />
              <p className="text-center text-xs text-slate-400 mt-4">Figure 1: Modeling patient flow across hospital units</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Data & Interactive Charts */}
      <section id="data" className="py-20 px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <SectionHeading 
            title="Data Source & Exploration" 
            subtitle="Leveraging massive real-world clinical data for predictive accuracy."
            icon={Database}
          />
          
          {/* NEW: Dataset Metadata Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 mb-12"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Dataset Profile</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                     <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><Database size={20}/></div>
                     <div>
                       <div className="font-semibold text-slate-900">MIMIC-IV (v3.1)</div>
                       <div className="text-sm text-slate-500">Medical Information Mart for Intensive Care</div>
                     </div>
                  </div>
                  <div className="flex items-start gap-3">
                     <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg"><Server size={20}/></div>
                     <div>
                       <div className="font-semibold text-slate-900">Source: PhysioNet</div>
                       <div className="text-sm text-slate-500">MIT Laboratory for Computational Physiology</div>
                       <a href="https://physionet.org/content/mimiciv/3.1/" target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline flex items-center gap-1 mt-1">
                         View Repository <ArrowRight size={12}/>
                       </a>
                     </div>
                  </div>
                </div>
              </div>
              
              <div className="bg-slate-50 rounded-xl p-6 border border-slate-100">
                <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Scale & Coverage</h4>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-black text-slate-800">364k</div>
                    <div className="text-xs text-slate-500 font-medium">Unique Patients</div>
                  </div>
                  <div>
                    <div className="text-2xl font-black text-blue-600">546k</div>
                    <div className="text-xs text-slate-500 font-medium">Admissions</div>
                  </div>
                  <div>
                    <div className="text-2xl font-black text-rose-500">94k</div>
                    <div className="text-xs text-slate-500 font-medium">ICU Stays</div>
                  </div>
                </div>
                <div className="mt-4 text-xs text-center text-slate-400">
                   Globally recognized academic repository for healthcare datasets.
                </div>
              </div>
            </div>
          </motion.div>

          {/* Data Controls */}
          <div className="flex justify-center mb-10">
            <div className="bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm flex gap-2">
              <button 
                onClick={() => setDataFilter('los')}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                  dataFilter === 'los' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                Length of Stay (LOS)
              </button>
              <button 
                onClick={() => setDataFilter('features')}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                  dataFilter === 'features' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                Feature Importance
              </button>
            </div>
          </div>

          {/* Charts Area */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8 h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {dataFilter === 'los' ? (
                <AreaChart data={LOS_DISTRIBUTION}>
                  <defs>
                    <linearGradient id="colorPatients" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} 
                  />
                  <Legend />
                  <Area type="monotone" dataKey="patients" stroke="#6366f1" fillOpacity={1} fill="url(#colorPatients)" name="Total Patients" />
                  <Area type="monotone" dataKey="readmitted" stroke="#f43f5e" fill="transparent" strokeWidth={2} name="Readmitted (30-days)" />
                </AreaChart>
              ) : (
                <BarChart data={FEATURE_IMPORTANCE_DATA} layout="vertical" margin={{ left: 40 }}>
                   <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" />
                   <XAxis type="number" hide />
                   <YAxis dataKey="feature" type="category" width={100} tick={{fontSize: 12, fill: '#475569'}} axisLine={false} tickLine={false} />
                   <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{ borderRadius: '12px' }} />
                   <Bar dataKey="importance" fill="#3b82f6" radius={[0, 6, 6, 0]} barSize={30} name="Importance Score" />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
          <p className="text-center text-sm text-slate-500 mt-4">
            {dataFilter === 'los' 
              ? 'Distribution showing high readmission rates for stays between 3-10 days.' 
              : 'XGBoost feature importance highlights "Prior Admissions" as the top predictor.'}
          </p>
        </div>
      </section>

      {/* Pipeline */}
      <section id="pipeline" className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <SectionHeading 
             title="Pipeline Architecture" 
             subtitle="End-to-end data flow from Ingestion to Model Serving"
             icon={GitMerge} 
          />
          <InteractivePipeline />
        </div>
      </section>

      {/* Model & Simulation */}
      <section id="model" className="py-20 px-6 bg-slate-900 text-white relative overflow-hidden">
        {/* Decorative grid */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            
            {/* Left: Simulator */}
            <div>
              <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
                <Sliders className="text-blue-400" />
                Prediction Simulator
              </h2>
              <p className="text-slate-400 mb-8">
                Test the model's inference logic interactively. Adjust clinical parameters to see how the model assesses readmission risk in real-time.
              </p>
              <PredictionSimulator />
            </div>

            {/* Right: Performance Metrics */}
            <div>
              <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
                <TrendingUp className="text-emerald-400" />
                Model Performance
              </h2>
              <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 h-[400px]">
                <h4 className="text-sm font-bold text-slate-400 uppercase mb-4">ROC Curve (AUC = 0.82)</h4>
                <ResponsiveContainer width="100%" height="90%">
                  <LineChart data={ROC_DATA}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="fpr" label={{ value: 'False Positive Rate', position: 'insideBottom', offset: -5, fill: '#94a3b8', fontSize: 12 }} tick={{fill: '#64748b'}} />
                    <YAxis label={{ value: 'True Positive Rate', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 12 }} tick={{fill: '#64748b'}} />
                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff' }} />
                    <Line type="monotone" dataKey="tpr" stroke="#10b981" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
                    <ReferenceLine segment={[{x: 0, y: 0}, {x: 1, y: 1}]} stroke="#64748b" strokeDasharray="4 4" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Impact & Footer */}
      <section id="results" className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <SectionHeading title="Business Impact" subtitle="Translating model predictions into tangible healthcare outcomes." />
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {[
              { title: "Cost Reduction", desc: "Reducing uncompensated care from readmission penalties.", color: "bg-blue-50 text-blue-700" },
              { title: "Better Outcomes", desc: "Proactive interventions for high-risk patients.", color: "bg-emerald-50 text-emerald-700" },
              { title: "Workflow", desc: "Optimized bed management via discharge planning.", color: "bg-purple-50 text-purple-700" }
            ].map((card, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -5 }}
                className={`p-8 rounded-2xl ${card.color}`}
              >
                <h4 className="font-bold text-lg mb-2">{card.title}</h4>
                <p className="text-sm opacity-90">{card.desc}</p>
              </motion.div>
            ))}
          </div>
          
          <div className="border-t border-slate-100 pt-10">
             <p className="text-slate-400 text-sm">
               Case Study Prototype • Built with React, Recharts, & Framer Motion • Data Source: PhysioNet
             </p>
          </div>
        </div>
      </section>
    </div>
  );
}

