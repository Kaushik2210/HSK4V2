import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  CheckCircle2, ChevronRight, XCircle, Trophy, BrainCircuit, GraduationCap, 
  ChevronLeft, AlertCircle, BookMarked, Volume2, Play, Loader2, Headphones, Layers, Layout, Search, BarChart3
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { HSK4_VOCAB } from './data/hskVocab';
import { HSK4_READING_PART2_DATA } from './data/hskReadingPart2';

// Framer Motion Page Transition Variants (Slide sideways like a mobile app)
const slideVariants = {
  initial: (direction) => ({ x: direction > 0 ? '100%' : '-100%', opacity: 0 }),
  animate: { x: 0, opacity: 1, transition: { type: "spring", stiffness: 300, damping: 30 } },
  exit: (direction) => ({ x: direction < 0 ? '100%' : '-100%', opacity: 0, transition: { duration: 0.2 } })
};

const App = () => {
  // Navigation State
  // views: home -> selectSet -> [study, reading, listening] -> results
  const [viewHistory, setViewHistory] = useState(['home']);
  const view = viewHistory[viewHistory.length - 1];
  const direction = useRef(1); // 1 = forward, -1 = backward
  
  const [selectedMode, setSelectedMode] = useState(null); // 'study', 'reading', 'listening'
  const [selectedSet, setSelectedSet] = useState(null);
  
  // Quiz State
  const [sessionScore, setSessionScore] = useState(0);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [examState, setExamState] = useState({ answers: {}, isShowingFeedback: false });
  const [studyCardIdx, setStudyCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);

  // Persistence
  const [solvedCount, setSolvedCount] = useState(() => parseInt(localStorage.getItem('hsk4_solved_pro') || '0'));
  useEffect(() => localStorage.setItem('hsk4_solved_pro', solvedCount.toString()), [solvedCount]);

  // Navigate forward
  const navigate = (newView) => {
    direction.current = 1;
    setViewHistory(prev => [...prev, newView]);
  };

  // Navigate backward
  const goBack = () => {
    if (viewHistory.length > 1) {
      direction.current = -1;
      setViewHistory(prev => prev.slice(0, -1));
    }
  };

  const fetchAudio = (text) => {
    if (!('speechSynthesis' in window)) {
      alert("Browser doesn't support text to speech!");
      return;
    }
    
    setIsAudioLoading(true);
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.85;
    
    const voices = window.speechSynthesis.getVoices();
    const chVoices = voices.filter(v => v.lang.includes('zh'));
    if (chVoices.length > 0) {
        const premiumVoice = chVoices.find(v => v.name.includes('Google') || v.name.includes('Microsoft Yaoyao') || v.name.includes('Microsoft Kangkang'));
        utterance.voice = premiumVoice || chVoices[0];
    }
    
    utterance.onend = () => setIsAudioLoading(false);
    utterance.onerror = () => setIsAudioLoading(false);
    
    window.speechSynthesis.speak(utterance);
    setTimeout(() => setIsAudioLoading(false), 2500);
  };

  const availableSets = useMemo(() => Array.from(new Set(HSK4_VOCAB.map(v => v.set))).sort((a,b) => a - b), []);
  const currentSetWords = useMemo(() => HSK4_VOCAB.filter(v => v.set === selectedSet), [selectedSet]);

  const readingQuestions = useMemo(() => {
    if (!currentSetWords.length) return [];
    
    const vocabQs = currentSetWords.map(word => {
      const otherWords = HSK4_VOCAB.filter(v => v.word !== word.word).sort(() => 0.5 - Math.random()).slice(0, 3);
      const options = [word.english, ...otherWords.map(v => v.english)].sort(() => 0.5 - Math.random());
      return {
        type: 'vocab',
        text: `Meaning of "${word.word}" (${word.pinyin})?`,
        options,
        answer: word.english,
        explanation: `${word.word} means ${word.english} (${word.pinyin})`
      };
    });

    const orderingQsRaw = HSK4_READING_PART2_DATA.filter(q => q.set === selectedSet);
    const orderingQs = orderingQsRaw.map(q => {
      const allPerms = ["A B C", "A C B", "B A C", "B C A", "C A B", "C B A"];
      const wrongOptions = allPerms.filter(p => p !== q.answer).sort(() => 0.5 - Math.random()).slice(0, 3);
      const options = [q.answer, ...wrongOptions].sort(() => 0.5 - Math.random());
      
      return {
        type: 'ordering',
        sentences: q.sentences,
        text: "Arrange the sentences in a logical order:",
        options,
        answer: q.answer,
        explanation: q.explanation
      };
    });

    return [...vocabQs, ...orderingQs].sort(() => 0.5 - Math.random());
  }, [currentSetWords, selectedSet]);

  const listeningQuestions = useMemo(() => {
    if (!currentSetWords.length) return [];
    return currentSetWords.map(word => {
      const otherWords = HSK4_VOCAB.filter(v => v.word !== word.word).sort(() => 0.5 - Math.random()).slice(0, 3);
      const options = [word.english, ...otherWords.map(v => v.english)].sort(() => 0.5 - Math.random());
      return {
        transcript: word.word, 
        text: "Listen to the audio. Which word is it?",
        options,
        answer: word.english,
        explanation: `The audio was ${word.word} (${word.pinyin}), which is ${word.english}.`
      };
    }).sort(() => 0.5 - Math.random());
  }, [currentSetWords]);

  const activeQuestions = view === 'reading' ? readingQuestions : listeningQuestions;

  const handleExamAnswer = (ans) => {
    if (examState.isShowingFeedback) return;
    const q = activeQuestions[currentIdx];
    const isCorrect = ans === q.answer;

    if (isCorrect) setSessionScore(prev => prev + 1);
    setSolvedCount(prev => prev + 1);
    
    setExamState(prev => ({ 
      ...prev, answers: { ...prev.answers, [currentIdx]: ans }, isShowingFeedback: true 
    }));
  };

  const resetQuizState = () => {
    setCurrentIdx(0);
    setSessionScore(0);
    setExamState({ answers: {}, isShowingFeedback: false });
  };

  // --- RENDERING MOBILE VIEWS ---
  
  const renderHome = () => (
    <motion.div custom={direction.current} variants={slideVariants} initial="initial" animate="animate" exit="exit" className="flex flex-col h-full overflow-y-auto no-scrollbar pb-24 relative p-6">
      <header className="text-center pt-8 pb-10 flex flex-col items-center">
        {/* Glowing Headphones Icon from Screenshot */}
        <div className="w-20 h-20 bg-indigo-600 rounded-full flex items-center justify-center mb-6 shadow-[0_8px_20px_rgba(79,70,229,0.4)]">
          <Headphones className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">HSK 4 Master Pro</h1>
        <p className="text-gray-500 mt-2 font-medium text-sm">Now with Interactive Listening & AI Audio</p>
      </header>
      
      {/* 3 Main Action Cards */}
      <div className="flex flex-col gap-4">
        <button onClick={() => { setSelectedMode('listening'); navigate('selectSet'); }} className="flex items-center gap-5 p-5 bg-white border border-gray-100 hover:border-indigo-200 rounded-3xl transition-all shadow-soft group text-left">
          <div className="p-4 bg-indigo-100/70 text-indigo-600 rounded-[1rem] group-hover:scale-105 transition-transform">
            <Volume2 className="w-7 h-7" />
          </div>
          <div className="flex-1">
            <span className="block font-black text-lg text-gray-900 leading-tight">Listening Challenge</span>
            <span className="text-xs text-gray-400 font-medium">Audio passages & comprehension</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-300" />
        </button>

        <button onClick={() => { setSelectedMode('reading'); navigate('selectSet'); }} className="flex items-center gap-5 p-5 bg-white border border-gray-100 hover:border-blue-200 rounded-3xl transition-all shadow-soft group text-left">
          <div className="p-4 bg-blue-50 text-blue-500 rounded-[1rem] group-hover:scale-105 transition-transform">
            <BookMarked className="w-7 h-7" />
          </div>
          <div className="flex-1">
            <span className="block font-black text-lg text-gray-900 leading-tight">Reading Master</span>
            <span className="text-xs text-gray-400 font-medium">All 3 Reading parts practice</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-300" />
        </button>

        <button onClick={() => { setSelectedMode('study'); navigate('selectSet'); }} className="flex items-center gap-5 p-5 bg-white border border-gray-100 hover:border-orange-200 rounded-3xl transition-all shadow-soft group text-left">
          <div className="p-4 bg-orange-50 text-orange-500 rounded-[1rem] group-hover:scale-105 transition-transform">
            <BrainCircuit className="w-7 h-7" />
          </div>
          <div className="flex-1">
            <span className="block font-black text-lg text-gray-900 leading-tight">Study Mode</span>
            <span className="text-xs text-gray-400 font-medium">Word cards & definitions</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-300" />
        </button>
      </div>

      {/* Target Mastery Widget (Dark) */}
      <div className="mt-8 bg-[#111827] rounded-[2rem] p-6 shadow-xl relative overflow-hidden">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-5 h-5 text-gray-400" />
            <span className="font-extrabold uppercase tracking-widest text-xs text-gray-200">TARGET MASTERY</span>
          </div>
          <Trophy className="w-5 h-5 text-gray-500" />
        </div>
        
        <div className="flex justify-between text-xs mb-3 items-end">
          <span className="text-gray-400 font-medium">Solved Questions</span>
          <span className="text-indigo-400 font-black text-sm">{solvedCount} solved</span>
        </div>
        <div className="w-full bg-gray-800 h-3.5 rounded-full overflow-hidden border border-gray-700/50">
          <div 
            className="bg-indigo-600 h-full transition-all duration-1000 shadow-[0_0_10px_rgba(79,70,229,0.8)] relative" 
            style={{ width: `${Math.min(100, (solvedCount/600)*100)}%` }}
          >
            <div className="absolute inset-0 bg-white/20 w-full h-full"></div>
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderSelectSet = () => (
    <motion.div custom={direction.current} variants={slideVariants} initial="initial" animate="animate" exit="exit" className="flex flex-col h-full p-6 pb-24 relative overflow-y-auto no-scrollbar">
      <header className="flex items-center gap-4 py-4 mb-4">
        <button onClick={goBack} className="w-10 h-10 flex items-center justify-center bg-gray-50 hover:bg-gray-100 rounded-full transition-colors text-gray-600">
           <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="flex-1">
          <h2 className="text-2xl font-black text-gray-900">Select Set</h2>
          <p className="text-sm text-gray-500 font-medium capitalize">{selectedMode} Module</p>
        </div>
      </header>
      
      <div className="grid grid-cols-2 gap-4">
        {availableSets.map(setNum => (
          <button 
            key={setNum}
            onClick={() => {
               setSelectedSet(setNum); 
               resetQuizState();
               setStudyCardIdx(0);
               setFlipped(false);
               navigate(selectedMode); 
            }}
            className="p-5 flex flex-col items-center bg-white border border-gray-100 hover:border-indigo-400 hover:shadow-soft rounded-3xl transition-all group"
          >
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center font-black text-xl mb-3 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              {setNum}
            </div>
            <span className="font-bold text-gray-800 text-sm">Review Set {setNum}</span>
            <span className="text-xs text-gray-400 mt-1">{HSK4_VOCAB.filter(v => v.set === setNum).length} Words</span>
          </button>
        ))}
      </div>
    </motion.div>
  );

  const renderQuiz = () => {
    const q = activeQuestions[currentIdx];
    if (!q) return null;
    
    const userChoice = examState.answers[currentIdx];
    const isShowingFeedback = examState.isShowingFeedback;
    const isCorrect = userChoice === q.answer;

    return (
      <motion.div custom={direction.current} variants={slideVariants} initial="initial" animate="animate" exit="exit" className="flex flex-col h-full p-6 pb-24 overflow-y-auto no-scrollbar bg-gray-50/30">
        <header className="flex items-center justify-between py-4 mb-6">
           <button onClick={goBack} className="p-2 border border-gray-200 text-gray-500 rounded-full hover:bg-gray-100">
             <ChevronLeft className="w-5 h-5" />
           </button>
           <div className="flex gap-2">
             <span className={`px-3 py-1 rounded-full text-[10px] font-black tracking-widest text-white uppercase ${view === 'listening' ? 'bg-indigo-500' : 'bg-blue-500'}`}>
               Set {selectedSet} - Q{currentIdx + 1}
             </span>
             <span className="flex items-center gap-1 bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-black">
               <Trophy className="w-3 h-3" /> {sessionScore}
             </span>
           </div>
        </header>

        <div className="flex-1 bg-white rounded-3xl p-6 md:p-8 shadow-soft border border-gray-100 mb-6 relative">
          {view === 'listening' && (
            <div className="flex flex-col items-center mb-8">
              <button 
                onClick={() => fetchAudio(q.transcript)}
                disabled={isAudioLoading}
                className="w-24 h-24 bg-indigo-50 border-4 border-indigo-100 rounded-full flex items-center justify-center hover:bg-indigo-100 transition-all shadow-md group relative"
              >
                {isAudioLoading ? <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" /> : <Play className="w-10 h-10 text-indigo-600 fill-indigo-600 ml-2" />}
              </button>
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest mt-4">Hear the Audio</span>
            </div>
          )}

          <div className="text-center mb-8">
             <h2 className="text-2xl font-black text-gray-800 leading-tight">
                {q.text}
             </h2>
          </div>

          {q.type === 'ordering' && (
            <div className="flex flex-col gap-4 mb-8 bg-indigo-50/50 p-6 rounded-3xl border border-indigo-100/50 text-left">
               <div className="flex gap-4 items-start">
                  <span className="w-8 h-8 flex-shrink-0 bg-white border border-indigo-200 text-indigo-600 rounded-xl flex items-center justify-center font-black shadow-sm">A</span>
                  <span className="text-gray-700 text-[15px] font-bold mt-1 leading-snug">{q.sentences.A}</span>
               </div>
               <div className="flex gap-4 items-start">
                  <span className="w-8 h-8 flex-shrink-0 bg-white border border-indigo-200 text-indigo-600 rounded-xl flex items-center justify-center font-black shadow-sm">B</span>
                  <span className="text-gray-700 text-[15px] font-bold mt-1 leading-snug">{q.sentences.B}</span>
               </div>
               <div className="flex gap-4 items-start">
                  <span className="w-8 h-8 flex-shrink-0 bg-white border border-indigo-200 text-indigo-600 rounded-xl flex items-center justify-center font-black shadow-sm">C</span>
                  <span className="text-gray-700 text-[15px] font-bold mt-1 leading-snug">{q.sentences.C}</span>
               </div>
            </div>
          )}

          <div className="flex flex-col gap-3">
            {q.options.map((opt) => {
              let btnStyle = "bg-white border-gray-200 text-gray-700 hover:bg-gray-50";
              
              if (isShowingFeedback) {
                if (opt === q.answer) btnStyle = "border-green-500 bg-green-50 text-green-700 shadow-[0_0_15px_rgba(22,163,74,0.2)] z-10 scale-[1.02]";
                else if (userChoice === opt) btnStyle = "border-red-400 bg-red-50 text-red-600 opacity-90 scale-[0.98]";
                else btnStyle = "opacity-40 border-gray-100 bg-gray-50";
              }
              
              return (
                <button 
                  key={opt} 
                  disabled={isShowingFeedback} 
                  onClick={() => handleExamAnswer(opt)} 
                  className={`p-5 rounded-2xl border-2 transition-all font-bold text-[15px] relative text-left ${btnStyle}`}
                >
                  {opt}
                  {isShowingFeedback && opt === q.answer && <CheckCircle2 className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 text-green-600" />}
                  {isShowingFeedback && userChoice === opt && opt !== q.answer && <XCircle className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 text-red-500" />}
                </button>
              );
            })}
          </div>

          <AnimatePresence>
            {isShowingFeedback && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`mt-6 p-5 rounded-2xl relative overflow-hidden ${isCorrect ? 'bg-green-100/50 border border-green-200' : 'bg-red-100/50 border border-red-200'}`}
              >
                <div className="flex items-center gap-2 mb-2">
                  {isCorrect ? <CheckCircle2 className="w-5 h-5 text-green-600" /> : <AlertCircle className="w-5 h-5 text-red-600" />}
                  <span className={`font-black uppercase tracking-wider text-sm ${isCorrect ? 'text-green-800' : 'text-red-800'}`}>
                    {isCorrect ? 'Perfect' : 'Review'}
                  </span>
                </div>
                <p className={`font-medium text-sm leading-relaxed ${isCorrect ? 'text-green-800' : 'text-red-800'}`}>{q.explanation}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button 
          onClick={() => isShowingFeedback && ((currentIdx === activeQuestions.length - 1) ? navigate('results') : setExamState({ answers: {}, isShowingFeedback: false }) || setCurrentIdx(prev => prev + 1))} 
          disabled={!isShowingFeedback} 
          className={`py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 transition-all ${isShowingFeedback ? 'bg-indigo-600 text-white shadow-[0_8px_30px_rgba(79,70,229,0.3)] hover:scale-[1.02] active:scale-95' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
        >
          {currentIdx === activeQuestions.length - 1 ? 'See Results' : 'Next Question'} 
          <ChevronRight className="w-5 h-5" />
        </button>
      </motion.div>
    );
  };

  const renderStudyMode = () => {
    const card = currentSetWords[studyCardIdx];
    if (!card) return null;

    return (
      <motion.div custom={direction.current} variants={slideVariants} initial="initial" animate="animate" exit="exit" className="flex flex-col h-full p-6 pb-24 overflow-y-auto no-scrollbar bg-gray-50/50">
        <header className="flex items-center justify-between py-4 mb-4">
           <button onClick={goBack} className="p-2 border border-gray-200 text-gray-500 rounded-full hover:bg-gray-100 bg-white">
             <ChevronLeft className="w-5 h-5" />
           </button>
           <span className="font-black text-sm text-gray-400 bg-white border border-gray-100 px-4 py-1.5 rounded-full shadow-sm tracking-widest uppercase">
             Card {studyCardIdx + 1}/{currentSetWords.length}
           </span>
           <div className="w-9"></div> {/* spacer to center title */}
        </header>

        <div className="flex-1 perspective-1000 mb-8 relative" style={{ perspective: '1200px' }}>
          <motion.div 
            onClick={() => setFlipped(!flipped)} 
            initial={false}
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 25 }}
            className="w-full h-full cursor-pointer relative transform-style-3d shadow-soft rounded-[2.5rem] bg-white border border-gray-100"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Front */}
            <div className={`absolute w-full h-full flex flex-col items-center justify-center text-center p-8 bg-white rounded-[2.5rem]`} style={{ backfaceVisibility: 'hidden' }}>
              <span className="text-xs font-black text-gray-300 tracking-[0.2em] mb-4 uppercase">Chinese</span>
              <h2 className="text-[5rem] md:text-[6rem] font-black text-gray-800 mb-6 leading-none">{card.word}</h2>
              <span className="text-2xl text-indigo-500 font-bold">{card.pinyin}</span>
              <p className="absolute bottom-8 text-[11px] text-gray-400 font-bold uppercase tracking-[0.2em]">Tap to flip</p>
            </div>
            
            {/* Back */}
            <div className={`absolute w-full h-full flex flex-col items-center justify-center bg-indigo-600 rounded-[2.5rem] text-center p-8 border border-indigo-700`} style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
              <span className="text-xs font-black text-indigo-300 tracking-[0.2em] mb-4 uppercase">Meaning</span>
              <h2 className="text-4xl md:text-5xl font-black text-white px-2 leading-snug">{card.english}</h2>
            </div>
          </motion.div>
        </div>

        <div className="flex items-center gap-3 w-full justify-between">
          <button 
            className={`flex-1 py-5 rounded-[1.5rem] font-black text-[15px] transition-all border ${studyCardIdx === 0 ? 'bg-gray-100 border-gray-100 text-gray-300' : 'bg-white border-gray-200 text-gray-700 shadow-sm active:scale-95'}`} 
            disabled={studyCardIdx === 0}
            onClick={() => { setStudyCardIdx(prev => prev - 1); setFlipped(false); }}
          >
            Prev
          </button>
          
          <button 
            className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-[1.5rem] flex items-center justify-center hover:bg-indigo-100 transition-colors shadow-sm active:scale-95 flex-shrink-0"
            onClick={() => fetchAudio(card.word)}
            disabled={isAudioLoading}
          >
            {isAudioLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Volume2 className="w-6 h-6" />}
          </button>

          <button 
            className={`flex-1 py-5 rounded-[1.5rem] font-black text-[15px] transition-all shadow-md ${studyCardIdx === currentSetWords.length - 1 ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-500 hover:shadow-lg active:scale-95'}`} 
            disabled={studyCardIdx === currentSetWords.length - 1}
            onClick={() => { setStudyCardIdx(prev => prev + 1); setFlipped(false); }}
          >
            Next
          </button>
        </div>
      </motion.div>
    );
  };

  const renderResults = () => (
    <motion.div custom={direction.current} variants={slideVariants} initial="initial" animate="animate" exit="exit" className="flex flex-col items-center justify-center p-8 text-center h-full no-scrollbar pb-24">
      <motion.div 
        initial={{ scale: 0, rotate: -45 }} 
        animate={{ scale: 1, rotate: 12 }} 
        transition={{ type: "spring", bounce: 0.6, duration: 1 }}
        className="w-40 h-40 bg-gradient-to-tr from-yellow-400 to-orange-400 rounded-[3rem] flex items-center justify-center shadow-[0_15px_40px_rgba(234,179,8,0.3)] mb-10"
      >
        <Trophy className="w-20 h-20 text-white -rotate-12 drop-shadow-md" />
      </motion.div>
      
      <h2 className="text-5xl font-black text-gray-900 leading-tight mb-4">Complete!</h2>
      
      <p className="text-gray-500 font-bold text-xl flex items-center justify-center gap-3 bg-white px-6 py-3 rounded-[1.5rem] border border-gray-100 shadow-sm">
        Score <span className="text-indigo-600 text-3xl font-black">{sessionScore}</span> / {activeQuestions.length}
      </p>

      <div className="mt-12 w-full space-y-3">
        <button onClick={() => goBack()} className="w-full py-5 bg-indigo-600 text-white rounded-[1.5rem] font-black text-lg shadow-[0_8px_30px_rgba(79,70,229,0.3)] active:scale-95 transition-all">
          Study Another Set
        </button>
        <button onClick={() => setViewHistory(['home'])} className="w-full py-5 bg-white text-gray-600 border border-gray-200 rounded-[1.5rem] font-bold text-lg hover:bg-gray-50 active:scale-95 transition-all">
          Home Dashboard
        </button>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center font-sans">
      {/* Mobile constraint frame to match screenshot vibe sitting on purple background */}
      <div className="w-full h-[100dvh] md:h-[94vh] md:max-w-[420px] bg-white md:rounded-[3.5rem] md:shadow-2xl flex flex-col relative overflow-hidden md:border-[12px] md:border-indigo-900/30">
        
        <AnimatePresence mode='wait' custom={direction.current}>
          {view === 'home' && renderHome()}
          {view === 'selectSet' && renderSelectSet()}
          {(view === 'reading' || view === 'listening') && renderQuiz()}
          {view === 'study' && renderStudyMode()}
          {view === 'results' && renderResults()}
        </AnimatePresence>

        {/* Bottom Nav Bar - Overlaying fixed at bottom of App Container */}
        <div className="absolute bottom-0 w-full bg-white/95 backdrop-blur-md border-t border-gray-100 px-8 py-5 flex justify-between items-center z-50">
          <button onClick={() => setViewHistory(['home'])} className="relative group">
            <div className={`p-4 rounded-[1.2rem] transition-all ${view === 'home' ? 'bg-indigo-600 shadow-[0_4px_15px_rgba(79,70,229,0.4)] scale-110' : 'bg-transparent group-hover:bg-gray-100'}`}>
               <Layout className={`w-6 h-6 ${view === 'home' ? 'text-white' : 'text-gray-400'}`} />
            </div>
          </button>
          <button className="relative group p-4 rounded-[1.2rem] transition-all hover:bg-gray-100 bg-transparent">
             <Headphones className="w-6 h-6 text-gray-300" />
          </button>
          <button className="relative group p-4 rounded-[1.2rem] transition-all hover:bg-gray-100 bg-transparent">
             <Search className="w-6 h-6 text-gray-300" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;
