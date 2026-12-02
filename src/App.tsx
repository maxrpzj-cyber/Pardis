/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Sparkles,
  MessageSquare,
  Image as ImageIcon,
  Kanban,
  Users,
  Settings,
  Send,
  Copy,
  Download,
  CheckCircle2,
  Zap,
  BarChart3,
  Plus,
  Trash2,
  RefreshCw,
  FileText,
  Key,
  ShieldCheck,
  Cpu,
  ArrowRight,
  TrendingUp,
  Clock,
  Check,
  Menu,
  X
} from 'lucide-react';

type TabType = 'dashboard' | 'content' | 'chat' | 'image' | 'crm' | 'settings';

interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

interface TaskItem {
  id: string;
  title: string;
  status: 'todo' | 'in_progress' | 'completed';
  priority: 'high' | 'medium' | 'low';
  assignee: string;
}

interface ClientItem {
  id: string;
  name: string;
  company: string;
  email: string;
  status: 'فعال' | 'در انتظار پیگیری' | 'مشتری ویژه';
  value: string;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [apiKeyStatus, setApiKeyStatus] = useState<boolean | null>(null);

  // Content Generator State
  const [contentType, setContentType] = useState('seo_blog');
  const [contentTone, setContentTone] = useState('رسمی');
  const [contentPrompt, setContentPrompt] = useState('');
  const [generatedContent, setGeneratedContent] = useState('');
  const [isGeneratingContent, setIsGeneratingContent] = useState(false);

  // Chat Assistant State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { role: 'model', content: 'سلام! من دستیار هوشمند پردیس هستم. امروز چطور می‌توانم در کسب‌وکار یا پروژه‌های شما کمک کنم؟' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatting, setIsChatting] = useState(false);

  // Image Generator State
  const [imagePrompt, setImagePrompt] = useState('');
  const [imageStyle, setImageStyle] = useState('واقع‌گرایانه و سینمایی');
  const [generatedImage, setGeneratedImage] = useState('');
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  // Kanban / Tasks State
  const [tasks, setTasks] = useState<TaskItem[]>([
    { id: '1', title: 'طراحی کمپین دیجیتال مارکتینگ عید', status: 'in_progress', priority: 'high', assignee: 'سارا رضایی' },
    { id: '2', title: 'بهینه‌سازی سئو صفحات محصول', status: 'todo', priority: 'medium', assignee: 'علی احمدی' },
    { id: '3', title: 'جلسه هماهنگی با تیم فروش', status: 'completed', priority: 'high', assignee: 'رضا کریمی' },
  ]);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  // CRM State
  const [clients, setClients] = useState<ClientItem[]>([
    { id: '1', name: 'شرکت فناوران پارس', company: 'فناوران پارس', email: 'info@pars-tech.ir', status: 'مشتری ویژه', value: '۱۲۰,۰۰۰,۰۰۰ تومان' },
    { id: '2', name: 'استارتاپ آرمان نو', company: 'آرمان نو', email: 'contact@armannew.com', status: 'فعال', value: '۴۵,۰۰۰,۰۰۰ تومان' },
    { id: '3', name: 'گروه بازرگانی سپهر', company: 'سپهر تجارت', email: 'sales@sepehrtr.ir', status: 'در انتظار پیگیری', value: '۸۰,۰۰۰,۰۰۰ تومان' },
  ]);

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => setApiKeyStatus(data.hasApiKey))
      .catch(() => setApiKeyStatus(false));
  }, []);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Generate Content
  const handleGenerateContent = async () => {
    if (!contentPrompt.trim()) return;
    setIsGeneratingContent(true);
    try {
      const systemInstruction = `شما یک کپی‌رایتر و متخصص دیجیتال مارکتینگ حرفه‌ای به زبان فارسی هستید. نوع محتوا: ${contentType}، لحن: ${contentTone}. پاسخ خود را ساختاریافته و باکیفیت بالا بنویسید.`;
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: contentPrompt, systemInstruction })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setGeneratedContent(data.result);
    } catch (err: any) {
      setGeneratedContent(`خطا در تولید محتوا: ${err.message || 'مشکل در ارتباط با سرور'}`);
    } finally {
      setIsGeneratingContent(false);
    }
  };

  // Chat Message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatting) return;

    const userMsg = chatInput.trim();
    setChatInput('');
    const newMessages: ChatMessage[] = [...chatMessages, { role: 'user', content: userMsg }];
    setChatMessages(newMessages);
    setIsChatting(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          systemInstruction: 'شما دستیار هوش مصنوعی هوشمند و صمیمی سامانه پردیس هستید. به زبان فارسی روان و کاربردی پاسخ دهید.'
        })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setChatMessages([...newMessages, { role: 'model', content: data.reply }]);
    } catch (err: any) {
      setChatMessages([...newMessages, { role: 'model', content: 'متأسفانه در پاسخ‌گویی خطایی رخ داد. لطفاً دوباره تلاش کنید.' }]);
    } finally {
      setIsChatting(false);
    }
  };

  // Generate Image
  const handleGenerateImage = async () => {
    if (!imagePrompt.trim()) return;
    setIsGeneratingImage(true);
    try {
      const fullPrompt = `${imagePrompt}, سبک: ${imageStyle}, باکیفیت عالی، جزئیات دقیق`;
      const res = await fetch('/api/ai/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: fullPrompt })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setGeneratedImage(data.imageUrl);
    } catch (err: any) {
      alert(`خطا در تولید تصویر: ${err.message}`);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    setTasks([
      ...tasks,
      { id: Date.now().toString(), title: newTaskTitle, status: 'todo', priority: 'medium', assignee: 'کاربر سیستم' }
    ]);
    setNewTaskTitle('');
  };

  const updateTaskStatus = (id: string, status: 'todo' | 'in_progress' | 'completed') => {
    setTasks(tasks.map(t => t.id === id ? { ...t, status } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row font-['Vazirmatn']" dir="rtl">
      {/* Mobile Menu Backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`
        fixed md:static inset-y-0 right-0 z-50 w-72 bg-slate-900 border-l border-slate-800 flex flex-col
        transition-transform duration-300 ease-in-out md:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg bg-gradient-to-l from-indigo-400 via-violet-300 to-white bg-clip-text text-transparent">
                پردیس AI
              </h1>
              <span className="text-xs text-slate-400">پلتفرم جامع هوش مصنوعی</span>
            </div>
          </div>
          <button 
            onClick={() => setSidebarOpen(false)} 
            className="md:hidden text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {[
            { id: 'dashboard', label: 'داشبورد مدیریت', icon: LayoutDashboard },
            { id: 'content', label: 'تولید محتوای هوشمند', icon: Sparkles },
            { id: 'chat', label: 'دستیار هوشمند چت', icon: MessageSquare },
            { id: 'image', label: 'استودیوی تصویر', icon: ImageIcon },
            { id: 'crm', label: 'پروژه‌ها و CRM', icon: Kanban },
            { id: 'settings', label: 'تنظیمات و کلیدها', icon: Settings },
          ].map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as TabType);
                  setSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200
                  ${isActive 
                    ? 'bg-gradient-to-l from-indigo-600/90 to-violet-600/90 text-white shadow-lg shadow-indigo-600/25' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'}
                `}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer - API Status */}
        <div className="p-4 m-4 rounded-2xl bg-slate-950/60 border border-slate-800/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-indigo-400" />
              موتور هوش مصنوعی
            </span>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
              apiKeyStatus ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
            }`}>
              {apiKeyStatus ? 'متصل و فعال' : 'در حال بررسی'}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            قدرت‌گرفته از مدل‌های پیشرفته گوگل جمنای با قابلیت پردازش ابری امن.
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md px-6 flex items-center justify-between z-30">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="md:hidden text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800/60 border border-slate-700/50"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                {activeTab === 'dashboard' && 'نمای کلی داشبورد'}
                {activeTab === 'content' && 'تولید محتوای هوشمند با هوش مصنوعی'}
                {activeTab === 'chat' && 'دستیار هوشمند و مکالمه پیشرفته'}
                {activeTab === 'image' && 'استودیوی تولید تصویر هوش مصنوعی'}
                {activeTab === 'crm' && 'مدیریت وظایف و ارتباط با مشتریان (CRM)'}
                {activeTab === 'settings' && 'تنظیمات سامانه و مدیریت کلیدها'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
              <Zap className="w-3.5 h-3.5 text-indigo-400" />
              نسخه سازمانی ۱.۵
            </span>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
              پ
            </div>
          </div>
        </header>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-8 space-y-6">
          
          {/* 1. DASHBOARD TAB */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Welcome Banner */}
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-indigo-900/40 via-violet-900/30 to-slate-900 border border-indigo-500/20 p-8">
                <div className="absolute -left-10 -bottom-10 w-60 h-60 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 max-w-2xl">
                  <span className="inline-block px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-medium mb-4 border border-indigo-500/30">
                    خوش آمدید، مدیر عزیز
                  </span>
                  <h3 className="text-2xl lg:text-3xl font-bold text-white mb-3">
                    پلتفرم هوشمند پردیس، شتاب‌دهنده کسب‌وکار شما
                  </h3>
                  <p className="text-slate-300 text-sm leading-relaxed mb-6">
                    با استفاده از فناوری‌های پیشرفته هوش مصنوعی، محتوا تولید کنید، پروژه‌های خود را مدیریت کنید و با مشتریان ارتباط موثرتری داشته باشید.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <button 
                      onClick={() => setActiveTab('content')}
                      className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition shadow-lg shadow-indigo-600/30 flex items-center gap-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      شروع تولید محتوا
                    </button>
                    <button 
                      onClick={() => setActiveTab('chat')}
                      className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm transition border border-slate-700 flex items-center gap-2"
                    >
                      <MessageSquare className="w-4 h-4" />
                      گفتگو با دستیار هوشمند
                    </button>
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { title: 'درخواست‌های هوش مصنوعی', value: '۱,۴۲۸', change: '+۱۲٪ این ماه', icon: Sparkles, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
                  { title: 'پروژه‌های فعال', value: '۱۲', change: '۳ پروژه جدید', icon: Kanban, color: 'text-violet-400', bg: 'bg-violet-500/10' },
                  { title: 'مشتریان و لیدها', value: '۸۶', change: '+۸٪ رشد', icon: Users, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                  { title: 'بهره‌وری سیستم', value: '۹۹.۸٪', change: 'پایدار', icon: TrendingUp, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
                ].map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <div key={i} className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-sm text-slate-400 font-medium">{stat.title}</span>
                        <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                          <Icon className={`w-5 h-5 ${stat.color}`} />
                        </div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
                        <span className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                          {stat.change}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Recent Activity / Quick Launch */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80">
                  <div className="flex items-center justify-between mb-6">
                    <h4 className="font-bold text-base text-white flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-indigo-400" />
                      ابزارهای پرکاربرد پردیس
                    </h4>
                    <span className="text-xs text-slate-400">انتخاب سریع</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { title: 'نویسنده هوشمند مقالات سئو', desc: 'تولید مقاله کامل بلاگ با کلمات کلیدی هدفمند', tab: 'content', icon: FileText },
                      { title: 'چت هوش مصنوعی پیشرفته', desc: 'پاسخگویی به سوالات، کدنویسی و ایده‌پردازی', tab: 'chat', icon: MessageSquare },
                      { title: 'استودیوی خلق تصاویر گرافیکی', desc: 'تبدیل متن به تصاویر فوق‌العاده با هوش مصنوعی', tab: 'image', icon: ImageIcon },
                      { title: 'مدیریت وظایف تیم (Kanban)', desc: 'پیگیری و سازماندهی پروژه‌ها در لحظه', tab: 'crm', icon: Kanban },
                    ].map((tool, idx) => {
                      const Icon = tool.icon;
                      return (
                        <div 
                          key={idx}
                          onClick={() => setActiveTab(tool.tab as TabType)}
                          className="p-4 rounded-xl bg-slate-950/50 border border-slate-800 hover:border-indigo-500/50 transition cursor-pointer group flex items-start gap-4"
                        >
                          <div className="w-10 h-10 rounded-lg bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition shrink-0">
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <h5 className="font-semibold text-sm text-slate-200 group-hover:text-indigo-300 transition">{tool.title}</h5>
                            <p className="text-xs text-slate-400 mt-1 leading-relaxed">{tool.desc}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* System Status Card */}
                <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex flex-col justify-between">
                  <div>
                    <h4 className="font-bold text-base text-white mb-4 flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-emerald-400" />
                      وضعیت امنیت و اتصال
                    </h4>
                    <div className="space-y-4">
                      <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                        <span className="text-xs text-slate-300">کلید API جمنای</span>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${apiKeyStatus ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                          {apiKeyStatus ? 'تنظیم شده' : 'پیش‌فرض'}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                        <span className="text-xs text-slate-300">رمزنگاری داده‌ها</span>
                        <span className="text-xs text-emerald-400 font-medium">SSL / AES-256</span>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                        <span className="text-xs text-slate-300">پشتیبان‌گیری ابری</span>
                        <span className="text-xs text-indigo-400 font-medium">خودکار</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-800 text-center">
                    <span className="text-[11px] text-slate-500">تمامی سرویس‌ها بدون قطعی فعال هستند.</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. CONTENT GENERATOR TAB */}
          {activeTab === 'content' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Controls Form */}
              <div className="lg:col-span-5 space-y-4 p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80">
                <h3 className="font-bold text-base text-white flex items-center gap-2 mb-2">
                  <Sparkles className="w-5 h-5 text-indigo-400" />
                  تنظیمات تولید محتوا
                </h3>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">نوع محتوا</label>
                  <select 
                    value={contentType}
                    onChange={(e) => setContentType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition"
                  >
                    <option value="seo_blog">مقاله سئو شده وبلاگ</option>
                    <option value="instagram_caption">کپشن اینستاگرام و شبکه‌های اجتماعی</option>
                    <option value="email_marketing">ایمیل مارکتینگ و خبرنامه</option>
                    <option value="ad_copy">متن تبلیغاتی فروش (Ad Copy)</option>
                    <option value="product_description">توضیحات محصول فروشگاهی</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">لحن نگارش</label>
                  <select 
                    value={contentTone}
                    onChange={(e) => setContentTone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition"
                  >
                    <option value="رسمی">رسمی و حرفه‌ای</option>
                    <option value="دوستانه">دوستانه و صمیمی</option>
                    <option value="بازاریابی">ترغیب‌کننده و بازاریابی</option>
                    <option value="طنز">خلاقانه و پرانرژی</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">موضوع یا کلمات کلیدی مورد نظر</label>
                  <textarea 
                    rows={4}
                    value={contentPrompt}
                    onChange={(e) => setContentPrompt(e.target.value)}
                    placeholder="مثال: مزایای استفاده از هوش مصنوعی در حسابداری و مدیریت مالی کسب‌وکارها..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition resize-none"
                  />
                </div>

                <button
                  onClick={handleGenerateContent}
                  disabled={isGeneratingContent || !contentPrompt.trim()}
                  className="w-full py-3 rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium text-sm transition shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isGeneratingContent ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      در حال تولید محتوا با هوش مصنوعی...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      تولید محتوا
                    </>
                  )}
                </button>
              </div>

              {/* Output Preview */}
              <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex flex-col">
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
                  <h4 className="font-bold text-sm text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-indigo-400" />
                    خروجی محتوا
                  </h4>
                  {generatedContent && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopy(generatedContent)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 transition border border-slate-700"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        {copied ? 'کپی شد!' : 'کپی متن'}
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex-1 min-h-[350px] bg-slate-950/80 border border-slate-800 rounded-xl p-5 overflow-y-auto">
                  {generatedContent ? (
                    <div className="whitespace-pre-wrap text-sm text-slate-200 leading-relaxed">
                      {generatedContent}
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 p-8">
                      <Sparkles className="w-12 h-12 mb-3 text-slate-700" />
                      <p className="text-sm">موضوع خود را وارد کرده و روی دکمه تولید محتوا کلیک کنید.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 3. CHAT ASSISTANT TAB */}
          {activeTab === 'chat' && (
            <div className="flex flex-col h-[calc(100vh-12rem)] rounded-2xl bg-slate-900/60 border border-slate-800/80 overflow-hidden">
              <div className="p-4 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">دستیار هوشمند پردیس</h3>
                    <span className="text-xs text-emerald-400 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      آماده پاسخگویی
                    </span>
                  </div>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {chatMessages.map((msg, idx) => (
                  <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center text-xs font-bold ${
                      msg.role === 'user' 
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' 
                        : 'bg-slate-800 text-indigo-400 border border-slate-700'
                    }`}>
                      {msg.role === 'user' ? 'شما' : 'هوش'}
                    </div>
                    <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-indigo-600 text-white rounded-tl-none'
                        : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tr-none'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                ))}
                {isChatting && (
                  <div className="flex gap-3 items-center">
                    <div className="w-9 h-9 rounded-xl bg-slate-800 text-indigo-400 border border-slate-700 flex items-center justify-center">
                      هوش
                    </div>
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl rounded-tr-none px-4 py-3 text-sm text-slate-400 flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
                      در حال پردازش پاسخ...
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-800 bg-slate-900/80 flex items-center gap-3">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="سوال یا درخواست خود را اینجا بنویسید..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || isChatting}
                  className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition shadow-lg shadow-indigo-600/30 flex items-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4 rotate-180" />
                  ارسال
                </button>
              </form>
            </div>
          )}

          {/* 4. IMAGE STUDIO TAB */}
          {activeTab === 'image' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 space-y-4 p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80">
                <h3 className="font-bold text-base text-white flex items-center gap-2 mb-2">
                  <ImageIcon className="w-5 h-5 text-indigo-400" />
                  استودیوی خلق تصویر
                </h3>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">سبک هنری و خروجی</label>
                  <select 
                    value={imageStyle}
                    onChange={(e) => setImageStyle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition"
                  >
                    <option value="واقع‌گرایانه و سینمایی">واقع‌گرایانه و سینمایی (Cinematic)</option>
                    <option value="انیمیشن سه‌بعدی پیکسار">انیمیشن سه‌بعدی (3D Pixar)</option>
                    <option value="نقاشی دیجیتال مفهومی">نقاشی دیجیتال مفهومی (Digital Art)</option>
                    <option value="مینیمال و مدرن">مینیمال و مدرن (Minimalist)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">توصیف تصویر مورد نظر (به فارسی یا انگلیسی)</label>
                  <textarea 
                    rows={4}
                    value={imagePrompt}
                    onChange={(e) => setImagePrompt(e.target.value)}
                    placeholder="مثال: نمای مدرن از یک دفتر کار لوکس در تهران با نورپردازی نئونی و چشم‌انداز برج میلاد..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition resize-none"
                  />
                </div>

                <button
                  onClick={handleGenerateImage}
                  disabled={isGeneratingImage || !imagePrompt.trim()}
                  className="w-full py-3 rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium text-sm transition shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isGeneratingImage ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      در حال خلق تصویر با هوش مصنوعی...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      تولید تصویر
                    </>
                  )}
                </button>
              </div>

              <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex flex-col items-center justify-center min-h-[400px]">
                {generatedImage ? (
                  <div className="space-y-4 w-full flex flex-col items-center">
                    <div className="relative rounded-2xl overflow-hidden border border-slate-800 max-w-md w-full shadow-2xl">
                      <img src={generatedImage} alt="Generated AI" className="w-full h-auto object-cover" />
                    </div>
                    <a
                      href={generatedImage}
                      download="pardis-ai-image.jpg"
                      className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium flex items-center gap-2 transition border border-slate-700"
                    >
                      <Download className="w-4 h-4" />
                      دانلود تصویر
                    </a>
                  </div>
                ) : (
                  <div className="text-center text-slate-500 p-8">
                    <ImageIcon className="w-16 h-16 mb-3 text-slate-700 mx-auto" />
                    <p className="text-sm">توصیف تصویر خود را وارد کنید تا هوش مصنوعی آن را خلق کند.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 5. CRM & KANBAN TAB */}
          {activeTab === 'crm' && (
            <div className="space-y-8">
              {/* Kanban Tasks */}
              <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-base text-white flex items-center gap-2">
                      <Kanban className="w-5 h-5 text-indigo-400" />
                      مدیریت وظایف و پروژه‌ها
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">سازماندهی وظایف تیم به صورت بورد کانبان</p>
                  </div>
                  <form onSubmit={addTask} className="flex gap-2">
                    <input
                      type="text"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="عنوان وظیفه جدید..."
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      افزودن
                    </button>
                  </form>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { id: 'todo', title: 'برنامه‌ریزی شده', bg: 'border-slate-800 bg-slate-950/40' },
                    { id: 'in_progress', title: 'در حال انجام', bg: 'border-indigo-500/20 bg-indigo-950/10' },
                    { id: 'completed', title: 'تکمیل شده', bg: 'border-emerald-500/20 bg-emerald-950/10' },
                  ].map(col => (
                    <div key={col.id} className={`p-4 rounded-2xl border ${col.bg} space-y-3`}>
                      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                        <span className="font-bold text-sm text-slate-200">{col.title}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-semibold">
                          {tasks.filter(t => t.status === col.id).length}
                        </span>
                      </div>
                      <div className="space-y-3">
                        {tasks.filter(t => t.status === col.id).map(task => (
                          <div key={task.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                            <h5 className="text-sm font-semibold text-slate-100">{task.title}</h5>
                            <div className="flex items-center justify-between text-xs text-slate-400">
                              <span>مسئول: {task.assignee}</span>
                              <div className="flex items-center gap-1">
                                {col.id !== 'todo' && (
                                  <button 
                                    onClick={() => updateTaskStatus(task.id, col.id === 'completed' ? 'in_progress' : 'todo')}
                                    className="p-1 hover:bg-slate-800 rounded text-slate-300"
                                    title="مرحله قبل"
                                  >
                                    قبلی
                                  </button>
                                )}
                                {col.id !== 'completed' && (
                                  <button 
                                    onClick={() => updateTaskStatus(task.id, col.id === 'todo' ? 'in_progress' : 'completed')}
                                    className="p-1 hover:bg-slate-800 rounded text-indigo-400 font-medium"
                                    title="مرحله بعد"
                                  >
                                    بعدی
                                  </button>
                                )}
                                <button 
                                  onClick={() => deleteTask(task.id)}
                                  className="p-1 hover:bg-red-500/10 rounded text-red-400"
                                  title="حذف"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Clients CRM Table */}
              <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-base text-white flex items-center gap-2">
                      <Users className="w-5 h-5 text-indigo-400" />
                      مدیریت ارتباط با مشتریان (CRM)
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">فهرست مشتریان کلیدی و قراردادها</p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-right text-sm">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-medium text-xs">
                        <th className="pb-3 px-4">نام مشتری</th>
                        <th className="pb-3 px-4">شرکت</th>
                        <th className="pb-3 px-4">ایمیل</th>
                        <th className="pb-3 px-4">وضعیت</th>
                        <th className="pb-3 px-4">ارزش قرارداد</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {clients.map(client => (
                        <tr key={client.id} className="hover:bg-slate-800/30 transition">
                          <td className="py-3 px-4 font-semibold text-slate-200">{client.name}</td>
                          <td className="py-3 px-4 text-slate-400">{client.company}</td>
                          <td className="py-3 px-4 text-slate-400">{client.email}</td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                              client.status === 'مشتری ویژه' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                              client.status === 'فعال' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                              'bg-slate-800 text-slate-300'
                            }`}>
                              {client.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-bold text-indigo-400">{client.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 6. SETTINGS TAB */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl space-y-6">
              <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-6">
                <div>
                  <h3 className="font-bold text-base text-white flex items-center gap-2 mb-1">
                    <Key className="w-5 h-5 text-indigo-400" />
                    تنظیمات اتصال و کلیدهای امنیتی
                  </h3>
                  <p className="text-xs text-slate-400">سامانه پردیس به صورت خودکار از کلیدهای سیستم استفاده می‌کند.</p>
                </div>

                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <label className="block text-xs font-medium text-slate-300">وضعیت کلید API جمنای</label>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-400">اتصال به سرویس ابری گوگل</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        apiKeyStatus ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}>
                        {apiKeyStatus ? 'متصل و عملیاتی' : 'استفاده از حالت پیش‌فرض'}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <label className="block text-xs font-medium text-slate-300">نسخه هسته هوش مصنوعی</label>
                    <p className="text-sm text-slate-400">Google Gemini 2.5 Flash / Imagen 3.0</p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <label className="block text-xs font-medium text-slate-300">زبان پیش‌فرض سامانه</label>
                    <p className="text-sm text-slate-400">فارسی (IR) - راست به چپ</p>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
