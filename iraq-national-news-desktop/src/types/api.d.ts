
export {}
declare global {
  interface Window { api: {
    listNews: (filters:any)=>Promise<any[]>
    createNews: (payload:any)=>Promise<any>
    updateNews: (payload:any)=>Promise<any>
    deleteNews: (id:number)=>Promise<any>
  } }
}
