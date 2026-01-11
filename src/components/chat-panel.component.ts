
import { Component, inject, signal } from '@angular/core';
import { AiService } from '../services/ai.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-chat-panel',
  imports: [FormsModule],
  template: `
    <div class="bg-white rounded-2xl shadow-xl flex flex-col h-[500px] border border-slate-100">
      <div class="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-2xl">
        <h3 class="font-bold text-slate-800 flex items-center gap-2">
          <svg class="w-5 h-5 text-indigo-600" fill="currentColor" viewBox="0 0 20 20"><path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" /><path d="M15 7v2a4 4 0 01-4 4H9.828l-1.766 1.767c.28.149.59.233.938.233h2l3 3v-3h2a2 2 0 002-2V9a2 2 0 00-2-2h-1z" /></svg>
          Design Assistant
        </h3>
        <span class="text-xs text-slate-400 font-medium">Powered by Gemini</span>
      </div>

      <div class="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30">
        @for (msg of history(); track $index) {
          <div [class]="msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'">
            <div [class]="msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-800 border border-slate-100 shadow-sm'" 
                 class="max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed">
              {{ msg.text }}
              
              @if (msg.shopping && msg.shopping.length > 0) {
                <div class="mt-3 pt-3 border-t border-slate-100">
                  <p class="font-bold text-xs uppercase tracking-wider text-slate-500 mb-2">Shoppable Items:</p>
                  <div class="space-y-2">
                    @for (item of msg.shopping; track $index) {
                      <div class="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer">
                        <div>
                          <p class="font-semibold text-slate-800">{{ item.item }}</p>
                          <p class="text-[10px] text-slate-500 line-clamp-1">{{ item.reason }}</p>
                        </div>
                        <svg class="w-4 h-4 text-indigo-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                      </div>
                    }
                  </div>
                </div>
              }
            </div>
          </div>
        }
        @if (aiService.state().loading) {
            <div class="flex justify-start">
                <div class="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-3">
                    <div class="flex space-x-1">
                        <div class="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                        <div class="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                        <div class="w-2 h-2 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    </div>
                    <span class="text-xs text-slate-400 font-medium">Reimagining space...</span>
                </div>
            </div>
        }
      </div>

      <div class="p-4 bg-white border-t border-slate-100 rounded-b-2xl">
        <form (submit)="sendMessage()" class="flex gap-2">
          <input 
            type="text" 
            [(ngModel)]="userInput" 
            name="message"
            placeholder="e.g. 'Make the rug blue' or 'Add more plants'"
            class="flex-1 bg-slate-100 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            [disabled]="aiService.state().loading || !aiService.state().originalImage">
          <button 
            type="submit"
            class="bg-indigo-600 text-white p-2 rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            [disabled]="!userInput.trim() || aiService.state().loading || !aiService.state().originalImage">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
          </button>
        </form>
      </div>
    </div>
  `
})
export class ChatPanelComponent {
  aiService = inject(AiService);
  userInput = '';
  history = signal<{role: 'user' | 'ai', text: string, shopping?: any[]}[]>([
    { role: 'ai', text: 'Hi! I can help you refine your design. Just tell me what you\'d like to change!' }
  ]);

  async sendMessage() {
    if (!this.userInput.trim()) return;
    
    const text = this.userInput;
    this.userInput = '';
    this.history.update(h => [...h, { role: 'user', text }]);

    const response = await this.aiService.chatRefine(text);
    if (response) {
      this.history.update(h => [...h, { 
        role: 'ai', 
        text: response.advice, 
        shopping: response.shopping 
      }]);
    } else {
      this.history.update(h => [...h, { role: 'ai', text: 'Sorry, I had trouble processing that request.' }]);
    }
  }
}
