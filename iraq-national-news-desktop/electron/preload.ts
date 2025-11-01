
import { contextBridge, ipcRenderer } from 'electron'
contextBridge.exposeInMainWorld('api', {
  listNews: (filters:any) => ipcRenderer.invoke('news:list', filters),
  createNews: (payload:any) => ipcRenderer.invoke('news:create', payload),
  updateNews: (payload:any) => ipcRenderer.invoke('news:update', payload),
  deleteNews: (id:number) => ipcRenderer.invoke('news:delete', id)
})
export {}
