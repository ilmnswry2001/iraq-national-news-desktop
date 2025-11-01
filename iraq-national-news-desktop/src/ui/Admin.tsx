
import React, { useState } from 'react'
declare global { interface Window { api: any } }
const CATS = ['سياسة','اقتصاد','تعليم','رياضة','طقس','نفط وطاقة']
const GOVS = ['','بغداد','البصرة','نينوى','الأنبار','ذي قار','القادسية','المثنى','ميسان','كربلاء','النجف','كركوك','ديالى','بابل','صلاح الدين','واسط','أربيل','دهوك','السليمانية']

export function Admin({ onSaved }:{ onSaved: ()=>void }){
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [category, setCategory] = useState('سياسة')
  const [gov, setGov] = useState('')
  const [isBreaking, setBreaking] = useState(false)

  async function save(){
    await window.api.createNews({ title, body, category, governorate: gov || null, is_breaking: isBreaking })
    setTitle(''); setBody(''); setGov(''); setBreaking(false)
    onSaved()
  }
  return (
    <div className="card">
      <h2 className="text-xl font-bold mb-3">إدارة الأخبار</h2>
      <div className="grid md:grid-cols-2 gap-3">
        <input className="px-3 py-2 rounded-xl bg-slate-800" placeholder="العنوان" value={title} onChange={e=>setTitle(e.target.value)}/>
        <select className="px-3 py-2 rounded-xl bg-slate-800" value={category} onChange={e=>setCategory(e.target.value)}>
          {CATS.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="px-3 py-2 rounded-xl bg-slate-800" value={gov} onChange={e=>setGov(e.target.value)}>
          {GOVS.map(g => <option key={g} value={g}>{g || 'كل المحافظات'}</option>)}
        </select>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={isBreaking} onChange={e=>setBreaking(e.target.checked)}/> خبر عاجل
        </label>
        <textarea className="px-3 py-2 rounded-xl bg-slate-800 md:col-span-2 min-h-[140px]" placeholder="المتن" value={body} onChange={e=>setBody(e.target.value)} />
        <button className="btn md:col-span-2" onClick={save}>حفظ</button>
      </div>
    </div>
  )
}
