
import React from 'react'
export function NewsList({ items }:{ items:any[] }){
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {items.map(n => (
        <article key={n.id} className="card">
          <div className="text-xs opacity-70">{new Date(n.published_at).toLocaleString('ar-IQ')}</div>
          <h3 className="text-lg font-bold mt-1">{n.title}</h3>
          <p className="mt-2 line-clamp-5">{n.body}</p>
          <div className="mt-3 flex items-center gap-2 text-sm opacity-80">
            <span>{n.category}</span>
            {n.governorate ? <><span>·</span><span>{n.governorate}</span></> : null}
            {n.is_breaking ? <><span>·</span><span className="text-red-400">عاجل</span></> : null}
          </div>
          {n.audio_path ? <audio className="w-full mt-3" controls src={n.audio_path}/> : null}
        </article>
      ))}
    </div>
  )
}
