import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function App() {
  const [query, setQuery] = useState('');
  const [languages, setLanguages] = useState(['fa','es','de']);
  const [translations, setTranslations] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const touchStartX = useRef(null);

  useEffect(() => {
    const h = localStorage.getItem('pd_history');
    if (h) setHistory(JSON.parse(h));
  }, []);

  useEffect(() => {
    localStorage.setItem('pd_history', JSON.stringify(history));
  }, [history]);

  async function handleSearch(e) {
    e?.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    const results = [];
    for (const lang of languages) {
      try {
        const res = await fetch(`${API_BASE}/api/translate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: query, target: lang })
        });
        const data = await res.json();
        results.push({ lang, text: data.translatedText || JSON.stringify(data) });
      } catch (err) {
        results.push({ lang, text: 'خطا در ترجمه' });
      }
    }
    setTranslations(results);
    setActiveIndex(0);
    setHistory(h => [{ id: Date.now(), q: query, results }, ...h].slice(0, 50));
    setLoading(false);
  }

  function prevSlide() { setActiveIndex(i => Math.max(0, i - 1)); }
  function nextSlide() { setActiveIndex(i => Math.min(translations.length - 1, i + 1)); }

  function handleTouchStart(e) { touchStartX.current = e.touches ? e.touches[0].clientX : e.clientX; }
  function handleTouchEnd(e) {
    if (touchStartX.current == null) return;
    const x = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
    const diff = x - touchStartX.current;
    const thresh = 50;
    if (diff > thresh) prevSlide();
    else if (diff < -thresh) nextSlide();
    touchStartX.current = null;
  }

  function addLang(l) { l = l.toLowerCase(); if (!l) return; if (languages.includes(l)) return; setLanguages(s => [...s, l]); }
  function removeLang(l) { setLanguages(s => s.filter(x => x !== l)); }

  return (
    <div className="app">
      <header className="header">
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <svg width="48" height="48" viewBox="0 0 64 64" fill="none" aria-hidden>
            <defs>
              <linearGradient id="lg1" x1="0" x2="1"><stop offset="0%" stopColor="#66b2ff"/><stop offset="100%" stopColor="#8bd3ff"/></linearGradient>
            </defs>
            <circle cx="22" cy="22" r="18" fill="url(#lg1)"/>
            <path d="M10 36c6-4 12-4 18 0v8c-6-4-12-4-18 0z" fill="#fff" opacity="0.95" transform="translate(0,2)"/>
            <path d="M38 36c-6-4-12-4-18 0v8c6-4 12-4 18 0z" fill="#fff" opacity="0.95" transform="translate(0,2)"/>
          </svg>
          <div>
            <div className="title">فرهنگ‌لغت تعاملی</div>
            <div style={{fontSize:12, color:'rgba(255,255,255,0.8)'}}>نسخهٔ رایگان با Google Translate (سرور امن)</div>
          </div>
        </div>

        <aside className="history">
          <div style={{display:'flex', justifyContent:'space-between', marginBottom:8}}>
            <div style={{fontWeight:600}}>تاریخچه</div>
            <button onClick={() => { setHistory([]); localStorage.removeItem('pd_history'); }} style={{background:'none', color:'white', border:'none', textDecoration:'underline', cursor:'pointer'}}>پاک کن</button>
          </div>
          <div style={{maxHeight:180, overflow:'auto'}}>
            {history.length===0 ? <div style={{color:'rgba(255,255,255,0.7)'}}>تاریخچه خالی است</div> : history.map(h => (
              <div key={h.id} style={{marginBottom:10}}>
                <div style={{fontSize:13, color:'rgba(255,255,255,0.9)'}}>{h.q}</div>
                <div style={{fontSize:11, color:'rgba(255,255,255,0.6)'}}>{h.results.map(r=>r.lang).join(', ')}</div>
              </div>
            ))}
          </div>
        </aside>
      </header>

      <form className="form" onSubmit={handleSearch}>
        <input className="input" value={query} onChange={e=>setQuery(e.target.value)} placeholder="کلمه یا جمله..." />
        <button className="btn" type="submit" disabled={loading}>{loading ? 'در حال ترجمه...' : 'ترجمه کن'}</button>
        <div style={{display:'flex', gap:8}}>
          <button type="button" onClick={()=>addLang('fa')} style={{background:'rgba(255,255,255,0.03)', borderRadius:8, padding:'8px 10px', color:'white'}}>افزودن فارسی</button>
          <button type="button" onClick={()=>addLang('en')} style={{background:'rgba(255,255,255,0.03)', borderRadius:8, padding:'8px 10px', color:'white'}}>افزودن انگلیسی</button>
        </div>
      </form>

      <div className="book">
        <div className="panel">
          <h3 style={{margin:0, marginBottom:8, color:'white', fontSize:14}}>متن</h3>
          <div style={{whiteSpace:'pre-wrap', minHeight:240}}>{query || 'متنی وارد نشده'}</div>
        </div>

        <div className="panel" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd} onMouseDown={(e)=>touchStartX.current=e.clientX} onMouseUp={handleTouchEnd}>
          <h3 style={{margin:0, marginBottom:8, color:'white', fontSize:14}}>ترجمه — اسلایدها</h3>

          <div style={{position:'relative', height:260}}>
            {translations.length===0 ? <div style={{color:'rgba(255,255,255,0.7)', padding:20}}>هنوز ترجمه‌ای تولید نشده — دکمهٔ «ترجمه کن» را بزنید.</div> :
              translations.map((t,i)=>(
                <motion.div key={t.lang} initial={{opacity:0, x: i>activeIndex ? 100 : -100}} animate={{opacity: i===activeIndex ? 1 : 0, x: i===activeIndex ? 0 : i>activeIndex ? 100 : -100}} transition={{duration:0.45}} className="slide" style={{display: i===activeIndex ? 'flex' : 'none'}}>
                  <div className="lang">{t.lang}</div>
                  <div className="text">{t.text}</div>
                </motion.div>
              ))
            }
            <button className="controls left" onClick={prevSlide} style={{border:'none', cursor:'pointer'}}>‹</button>
            <button className="controls right" onClick={nextSlide} style={{border:'none', cursor:'pointer'}}>›</button>
          </div>

          <div className="langs">
            {languages.map(l => (
              <div key={l} className="lang-card">
                <div style={{fontWeight:600, color:'white'}}>{l}</div>
                <div style={{fontSize:12, color:'rgba(255,255,255,0.8)', marginTop:6}}>{translations.find(t=>t.lang===l)?.text || '—'}</div>
                <div style={{marginTop:8, display:'flex', gap:6}}>
                  <button onClick={()=>setActiveIndex(Math.max(0, translations.findIndex(t=>t.lang===l)))} style={{background:'rgba(255,255,255,0.03)', padding:'6px 8px', borderRadius:6, color:'white', border:'none'}}>نمایش</button>
                  <button onClick={()=>removeLang(l)} style={{background:'rgba(255,255,255,0.03)', padding:'6px 8px', borderRadius:6, color:'white', border:'none'}}>حذف</button>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>

      <footer style={{marginTop:24, color:'rgba(255,255,255,0.7)', fontSize:12}}>راهنما: برای نسخهٔ تولیدی، کلید Google API را در تنظیمات سرور قرار دهید (فایل .env در پوشه server).</footer>
    </div>
  );
}
