
import React from 'react'
export function Categories({ categories, current, onChange }:{ categories:string[], current:string, onChange:(c:string)=>void}){
  return (
    <div className="flex gap-2 flex-wrap">
      {categories.map(c => (
        <button key={c} className={"tab " + (c===current?'bg-indigo-700':'')} onClick={()=>onChange(c)}>{c}</button>
      ))}
    </div>
  )
}
