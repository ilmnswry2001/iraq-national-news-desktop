
import React, { useEffect, useState } from 'react'
import { Categories } from './Categories'
import { Admin } from './Admin'
import { NewsList } from './NewsList'

declare global { interface Window { api: any } }

const GOVS = ['بغداد','البصرة','نينوى','الأنبار','ذي قار','القادسية','المثنى','ميسان','كربلاء','النجف','كركوك','ديالى','بابل','صلاح الدين','واسط','أربيل','دهوك','السليمانية']
const CATS = ['عاجل','سياسة','اقتصاد','تعليم','رياضة','طقس','نفط وطاقة']

export default function App(){
  const [category, setCategory] = useState('عاجل')
  const [gov, setGov] = useState<string | undefined>(undefined)
  const [q, setQ] = useState('')
  const [items, setItems] = useState<any[]>([])
  const [admin, setAdmin] = useState(false)

  async function load(){
    const rows = await window.api.listNews({ category: category==='عاجل' ? undefined : category, governorate: gov, q: q || undefined })
    setItems(rows)
  }
  useEffect(()=>{ load() }, [category, gov, q])

  return (
    <div className="p-4 space-y-4" dir="rtl">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">الأخبار الوطنية - العراق</h1>
        <div className="flex gap-2">
          <input placeholder="بحث متقدم..." value={q} onChange={e=>setQ(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-800 outline-none"/>
          <select value={gov || ''} onChange={e=>setGov(e.target.value || undefined)} className="px-3 py-2 rounded-xl bg-slate-800">
            <option value="">كل المحافظات</option>
            {GOVS.map(g=> <option key={g} value={g}>{g}</option>)}
          </select>
          <button className="btn" onClick={()=>setAdmin(a=>!a)}>{admin?'واجهة العرض':'لوحة التحكم'}</button>
        </div>
      </header>
      {admin ? <Admin onSaved={load}/> :
        <>
          <Categories categories={CATS} current={category} onChange={setCategory}/>
          <NewsList items={items}/>
        </>}
    </div>
  )
}
