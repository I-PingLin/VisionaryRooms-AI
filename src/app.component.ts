
import { Component, inject } from '@angular/core';
import { AiService } from './services/ai.service';
import { ImageCompareComponent } from './components/image-compare.component';
import { ChatPanelComponent } from './components/chat-panel.component';

@Component({
  selector: 'app-root',
  imports: [ImageCompareComponent, ChatPanelComponent],
  template: `
    <div class="min-h-screen bg-[#f1f5f9] pb-20">
      <!-- Header -->
      <header class="bg-white/70 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200">
        <div class="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
            </div>
            <div>
              <h1 class="text-xl font-bold text-slate-900 leading-tight">VisionaryRooms AI</h1>
              <p class="text-[10px] text-slate-500 uppercase tracking-[0.2em] font-semibold">Intelligent Interior Consultant</p>
            </div>
          </div>

          <div class="flex items-center gap-4">
             @if (!aiService.state().originalImage) {
                <label class="cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-full font-semibold transition-all shadow-md active:scale-95 flex items-center gap-2">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                    Upload Room
                    <input type="file" (change)="onFileSelected($event)" accept="image/*" class="hidden">
                </label>
             } @else {
                <button (click)="reset()" class="text-slate-500 hover:text-slate-800 font-medium text-sm flex items-center gap-1 transition-colors">
                   <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                   Start Over
                </button>
             }
          </div>
        </div>
      </header>

      <main class="max-w-7xl mx-auto px-6 mt-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <!-- Main Display -->
          <div class="lg:col-span-8 space-y-8">
            <app-image-compare 
              [before]="aiService.state().originalImage" 
              [after]="aiService.state().generatedImage">
            </app-image-compare>

            <!-- Style Carousel -->
            @if (aiService.state().originalImage) {
              <div class="space-y-4">
                <div class="flex items-center justify-between">
                  <h2 class="text-lg font-bold text-slate-800">Choose your vibe</h2>
                  <span class="text-xs font-medium text-slate-400">Select a style to generate</span>
                </div>
                
                <div class="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                  @for (style of styles; track style.id) {
                    <button 
                      (click)="aiService.generateDesign(style.name)"
                      [class]="aiService.state().currentStyle === style.name ? 'ring-2 ring-indigo-500 bg-white' : 'bg-white hover:border-indigo-300'"
                      class="flex-shrink-0 group w-36 h-48 rounded-2xl border border-slate-200 overflow-hidden transition-all shadow-sm flex flex-col items-center">
                      <div class="w-full h-32 overflow-hidden">
                        <img [src]="style.img" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500">
                      </div>
                      <div class="flex-1 flex items-center justify-center p-2">
                        <span class="text-sm font-bold text-slate-700">{{ style.name }}</span>
                      </div>
                    </button>
                  }
                </div>
              </div>
            }
          </div>

          <!-- Interaction Sidebar -->
          <div class="lg:col-span-4">
            <app-chat-panel></app-chat-panel>
            
            <div class="mt-6 p-6 rounded-2xl bg-indigo-50 border border-indigo-100 shadow-sm">
                <h4 class="font-bold text-indigo-900 mb-2 flex items-center gap-2">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    Pro Tip
                </h4>
                <p class="text-xs text-indigo-800 leading-relaxed">
                    Try detailed commands in chat like "Keep the wall color but change the flooring to dark oak" or "Add a large velvet green sofa". Gemini will interpret your spatial layout and apply the changes!
                </p>
            </div>
          </div>
        </div>
      </main>

      @if (aiService.state().loading) {
        <div class="fixed inset-0 bg-white/60 backdrop-blur-sm z-[60] flex items-center justify-center">
           <div class="bg-white p-8 rounded-3xl shadow-2xl border border-slate-100 flex flex-col items-center max-w-sm w-full mx-4">
              <div class="relative w-24 h-24 mb-6">
                <div class="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
                <div class="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
              </div>
              <h3 class="text-xl font-bold text-slate-800 mb-2">Architecting Your Space</h3>
              <p class="text-slate-500 text-center text-sm leading-relaxed">
                Our AI is analyzing the lighting, geometry, and textures to create your reimagined home...
              </p>
           </div>
        </div>
      }
    </div>
  `
})
export class AppComponent {
  aiService = inject(AiService);

  styles = [
    { id: 'mcm', name: 'Mid-Century Modern', img: 'https://picsum.photos/id/10/300/400' },
    { id: 'scan', name: 'Scandinavian', img: 'https://picsum.photos/id/20/300/400' },
    { id: 'ind', name: 'Industrial Loft', img: 'https://picsum.photos/id/1/300/400' },
    { id: 'jap', name: 'Japandi', img: 'https://picsum.photos/id/21/300/400' },
    { id: 'boho', name: 'Bohemian', img: 'https://picsum.photos/id/22/300/400' },
    { id: 'min', name: 'Minimalist', img: 'https://picsum.photos/id/23/300/400' }
  ];

  async onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e: any) => {
      const base64 = e.target.result;
      await this.aiService.analyzeRoom(base64);
    };
    reader.readAsDataURL(file);
  }

  reset() {
    this.aiService.state.set({
      originalImage: null,
      generatedImage: null,
      currentStyle: 'Modern',
      description: '',
      loading: false,
      error: null
    });
  }
}
