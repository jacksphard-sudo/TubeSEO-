/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  TrendingUp, 
  BarChart3, 
  FileText, 
  Hash, 
  Globe, 
  ArrowUpRight, 
  Copy, 
  Check, 
  Loader2,
  Info,
  Youtube,
  Zap
} from 'lucide-react';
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
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { 
  getKeywordResearch, 
  getSEORecommendations, 
  getTopSearches, 
  type KeywordData, 
  type SEORecommendation, 
  type TrendingTopic 
} from './services/geminiService';
import { countries } from './constants';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [keyword, setKeyword] = useState('');
  const [country, setCountry] = useState('Worldwide');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [researchData, setResearchData] = useState<{
    mainKeyword: KeywordData;
    relatedKeywords: KeywordData[];
  } | null>(null);
  
  const [seoData, setSeoData] = useState<SEORecommendation | null>(null);
  const [trendingTopics, setTrendingTopics] = useState<TrendingTopic[]>([]);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    fetchTrending();
  }, [country]);

  const fetchTrending = async () => {
    try {
      const data = await getTopSearches(country);
      setTrendingTopics(data);
    } catch (err) {
      console.error('Failed to fetch trending topics', err);
    }
  };

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!keyword.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const [research, seo] = await Promise.all([
        getKeywordResearch(keyword, country),
        getSEORecommendations(keyword)
      ]);
      setResearchData(research);
      setSeoData(seo);
    } catch (err) {
      setError('Failed to fetch SEO data. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const chartData = researchData?.mainKeyword.trend.map((val, i) => ({
    month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
    value: val
  })) || [];

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white font-sans selection:bg-red-500/30">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
              <Youtube className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">TubeSEO</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-1 text-xs font-mono text-white/40 uppercase tracking-widest">
              <Globe className="w-3 h-3" />
              <span>Region: {country}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Search Section */}
        <section className="mb-12">
          <div className="max-w-3xl mx-auto text-center mb-10">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">
              Master YouTube SEO with <span className="text-red-500">AI Intelligence</span>
            </h2>
            <p className="text-white/60 text-lg">
              Research keywords, analyze trends, and generate optimized metadata in seconds.
            </p>
          </div>

          <form onSubmit={handleSearch} className="max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row gap-3 p-2 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-sm shadow-2xl">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                <input
                  type="text"
                  placeholder="Enter a keyword or topic..."
                  className="w-full bg-transparent border-none focus:ring-0 pl-12 pr-4 py-4 text-lg placeholder:text-white/20"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </div>
              
              <div className="w-full md:w-48 relative border-t md:border-t-0 md:border-l border-white/10">
                <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <select
                  className="w-full bg-transparent border-none focus:ring-0 pl-10 pr-8 py-4 appearance-none text-sm cursor-pointer"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                >
                  {countries.map(c => (
                    <option key={c.code} value={c.name} className="bg-[#1A1A1A]">{c.name}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={loading || !keyword.trim()}
                className="bg-red-600 hover:bg-red-500 disabled:opacity-50 disabled:hover:bg-red-600 text-white font-semibold px-8 py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-600/20"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5" />}
                Analyze
              </button>
            </div>
          </form>
        </section>

        {error && (
          <div className="max-w-4xl mx-auto mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-2">
            <Info className="w-4 h-4" />
            {error}
          </div>
        )}

        <AnimatePresence mode="wait">
          {!researchData && !loading && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              <div className="col-span-full mb-4">
                <h3 className="text-sm font-mono text-white/40 uppercase tracking-widest flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  Trending in {country} (Last 24h)
                </h3>
              </div>
              {trendingTopics.map((topic, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setKeyword(topic.topic);
                    // Trigger search manually after state update
                    setTimeout(() => handleSearch(), 0);
                  }}
                  className="p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-left group"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-medium text-red-500 bg-red-500/10 px-2 py-0.5 rounded-full">
                      {topic.category}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-white/20 group-hover:text-red-500 transition-colors" />
                  </div>
                  <p className="font-semibold text-white/90 mb-1 line-clamp-1">{topic.topic}</p>
                  <p className="text-xs text-green-400 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    +{topic.growth}
                  </p>
                </button>
              ))}
            </motion.div>
          )}

          {researchData && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              {/* Overview Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                  <p className="text-sm text-white/40 mb-1">Monthly Search Volume</p>
                  <h4 className="text-3xl font-bold">{researchData.mainKeyword.volume.toLocaleString()}</h4>
                  <div className="mt-4 h-1 w-full bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500" style={{ width: '70%' }} />
                  </div>
                </div>
                <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                  <p className="text-sm text-white/40 mb-1">SEO Difficulty</p>
                  <h4 className="text-3xl font-bold">{researchData.mainKeyword.difficulty}/100</h4>
                  <div className="mt-4 h-1 w-full bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className={cn(
                        "h-full transition-all duration-1000",
                        researchData.mainKeyword.difficulty < 30 ? "bg-green-500" : 
                        researchData.mainKeyword.difficulty < 70 ? "bg-yellow-500" : "bg-red-500"
                      )} 
                      style={{ width: `${researchData.mainKeyword.difficulty}%` }} 
                    />
                  </div>
                </div>
                <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                  <p className="text-sm text-white/40 mb-1">Competition</p>
                  <h4 className="text-3xl font-bold">{researchData.mainKeyword.competition}</h4>
                  <p className="text-xs text-white/30 mt-4">Based on ad density and creator saturation</p>
                </div>
              </div>

              {/* Chart & Related Keywords */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 p-6 bg-white/5 border border-white/10 rounded-2xl">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-red-500" />
                      Search Interest Over Time
                    </h3>
                    <div className="text-xs font-mono text-white/30 uppercase tracking-widest">12 Month Trend</div>
                  </div>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                        <XAxis 
                          dataKey="month" 
                          stroke="#ffffff30" 
                          fontSize={12} 
                          tickLine={false} 
                          axisLine={false} 
                        />
                        <YAxis hide />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #ffffff10', borderRadius: '8px' }}
                          itemStyle={{ color: '#EF4444' }}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="value" 
                          stroke="#EF4444" 
                          strokeWidth={3}
                          fillOpacity={1} 
                          fill="url(#colorValue)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                  <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                    <Search className="w-5 h-5 text-red-500" />
                    Related Keywords
                  </h3>
                  <div className="space-y-4">
                    {researchData.relatedKeywords.map((rk, i) => (
                      <div key={i} className="flex items-center justify-between group">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium group-hover:text-red-400 transition-colors cursor-pointer truncate" onClick={() => {
                            setKeyword(rk.keyword);
                            handleSearch();
                          }}>
                            {rk.keyword}
                          </p>
                          <p className="text-[10px] text-white/30 uppercase tracking-wider">Vol: {rk.volume.toLocaleString()}</p>
                        </div>
                        <div className={cn(
                          "text-[10px] px-2 py-0.5 rounded-full border shrink-0",
                          rk.difficulty < 30 ? "text-green-400 border-green-400/20 bg-green-400/5" :
                          rk.difficulty < 70 ? "text-yellow-400 border-yellow-400/20 bg-yellow-400/5" :
                          "text-red-400 border-red-400/20 bg-red-400/5"
                        )}>
                          {rk.difficulty}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* SEO Generator Section */}
              {seoData && (
                <div className="space-y-8">
                  <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-white/10" />
                    <h2 className="text-2xl font-bold tracking-tight">Optimization Tools</h2>
                    <div className="h-px flex-1 bg-white/10" />
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Titles */}
                    <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                      <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-red-500" />
                        High-CTR Video Titles
                      </h3>
                      <div className="space-y-3">
                        {seoData.titles.map((title, i) => (
                          <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-xl group hover:bg-white/10 transition-all">
                            <p className="text-sm text-white/80 pr-4">{title}</p>
                            <button 
                              onClick={() => copyToClipboard(title, `title-${i}`)}
                              className="text-white/20 hover:text-white transition-colors"
                            >
                              {copiedField === `title-${i}` ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Hashtags */}
                    <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                      <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                        <Hash className="w-5 h-5 text-red-500" />
                        Recommended Hashtags
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {seoData.hashtags.map((tag, i) => (
                          <button
                            key={i}
                            onClick={() => copyToClipboard(tag, `tag-${i}`)}
                            className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs hover:bg-red-500/10 hover:border-red-500/30 transition-all flex items-center gap-2 group"
                          >
                            {tag}
                            {copiedField === `tag-${i}` ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />}
                          </button>
                        ))}
                      </div>
                      <button 
                        onClick={() => copyToClipboard(seoData.hashtags.join(' '), 'all-tags')}
                        className="mt-6 w-full py-3 border border-white/10 rounded-xl text-sm font-medium hover:bg-white/5 transition-all flex items-center justify-center gap-2"
                      >
                        {copiedField === 'all-tags' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                        Copy All Hashtags
                      </button>
                    </div>

                    {/* Description */}
                    <div className="lg:col-span-2 p-6 bg-white/5 border border-white/10 rounded-2xl">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                          <FileText className="w-5 h-5 text-red-500" />
                          SEO Optimized Description
                        </h3>
                        <button 
                          onClick={() => copyToClipboard(seoData.description, 'desc')}
                          className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-xs hover:bg-white/10 transition-all flex items-center gap-2"
                        >
                          {copiedField === 'desc' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                          Copy Description
                        </button>
                      </div>
                      <div className="p-4 bg-black/40 border border-white/5 rounded-xl font-mono text-sm text-white/60 leading-relaxed whitespace-pre-wrap max-h-[400px] overflow-y-auto custom-scrollbar">
                        {seoData.description}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </div>
  );
}
