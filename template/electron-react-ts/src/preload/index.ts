import { contextBridge, ipcRenderer } from 'electron';

export type Note = { id: number; text: string };

const api = {
  listNotes: (): Promise<Note[]> => ipcRenderer.invoke('notes:list'),
  addNote: (text: string): Promise<void> => ipcRenderer.invoke('notes:add', text),
};

export type Api = typeof api;
contextBridge.exposeInMainWorld('api', api);
