
import { Component, input, signal } from '@angular/core';

@Component({
  selector: 'app-image-compare',
  template: `
    <div class="relative w-full aspect-video rounded-2xl overflow-hidden shadow-2xl bg-slate-200 group">
      @if (after()) {
        <!-- Generated Image (Bottom) -->
        <img [src]="after()" class="absolute inset-0 w-full h-full object-cover" alt="Redesign">
        
        <!-- Original Image (Top with clip-path) -->
        <div 
          class="absolute inset-0 w-full h-full overflow-hidden"
          [style.clip-path]="'inset(0 ' + (100 - sliderPos()) + '% 0 0)'">
          <img [src]="before()" class="absolute inset-0 w-full h-full object-cover" alt="Original">
        </div>

        <!-- Comparison Line -->
        <div 
          class="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)] z-20 pointer-events-none"
          [style.left.%]="sliderPos()">
          <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg border-4 border-slate-100">
             <svg class="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7l-4 4m0 0l4 4m-4-4h18m-10 4l4 4m0 0l4-4m-4 4V3" />
             </svg>
          </div>
        </div>

        <!-- Slider Input Overlay -->
        <input 
          type="range" 
          min="0" 
          max="100" 
          [value]="sliderPos()"
          (input)="onSliderChange($event)"
          class="absolute inset-0 w-full h-full opacity-0 cursor-col-resize z-30">
          
        <div class="absolute bottom-4 left-4 z-40 bg-black/50 text-white px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm pointer-events-none">
          Original
        </div>
        <div class="absolute bottom-4 right-4 z-40 bg-black/50 text-white px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm pointer-events-none">
          Redesign
        </div>
      } @else if (before()) {
        <img [src]="before()" class="w-full h-full object-cover opacity-60" alt="Original placeholder">
        <div class="absolute inset-0 flex items-center justify-center">
            <div class="bg-white/90 p-6 rounded-2xl shadow-xl text-center max-w-sm">
                <h3 class="text-xl font-bold text-slate-800 mb-2">Analyzing Space...</h3>
                <p class="text-slate-600">Select a style below to begin your makeover.</p>
            </div>
        </div>
      } @else {
        <div class="w-full h-full flex flex-col items-center justify-center border-4 border-dashed border-slate-300 m-2 rounded-xl">
           <svg class="w-16 h-16 text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
           </svg>
           <p class="text-slate-400 font-medium text-lg">Upload a photo to start designing</p>
        </div>
      }
    </div>
  `,
  host: { class: 'block w-full' }
})
export class ImageCompareComponent {
  before = input<string | null>(null);
  after = input<string | null>(null);
  sliderPos = signal(50);

  onSliderChange(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.sliderPos.set(parseInt(value));
  }
}
