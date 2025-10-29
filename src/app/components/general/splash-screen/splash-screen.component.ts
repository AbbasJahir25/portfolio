import { Component, ElementRef, ViewChild, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-splash-screen',
  templateUrl: './splash-screen.component.html',
  styleUrls: ['./splash-screen.component.scss'],
  standalone: false
})
export class SplashScreenComponent implements OnInit, OnDestroy {
  @ViewChild('lottieContainer', { static: true }) lottieContainer!: ElementRef;
  @Output() animationCompleted = new EventEmitter<void>();

  isHidden = false;
  loadingText = 'Loading...';
  
  private minimumLoadingTime = 1000; // Reduced loading time
  private startTime = Date.now();
  private splashTimeout?: number;
  private fallbackTimeout?: number;

  constructor(private translate: TranslateService) {}

  ngOnInit(): void {
    this.setupTranslations();
    this.initLottieAnimation();
    this.startSplashTimer();

    // Fallback in case something goes wrong
    this.fallbackTimeout = window.setTimeout(() => {
      console.log('Forcing splash screen hide due to timeout');
      this.hideSplashScreen();
    }, 5000); // Force hide after 5 seconds
  }

  ngOnDestroy(): void {
    if (this.splashTimeout) {
      clearTimeout(this.splashTimeout);
    }
    if (this.fallbackTimeout) {
      clearTimeout(this.fallbackTimeout);
    }
  }

  private setupTranslations(): void {
    this.translate.get('Loading').subscribe((text: string) => {
      this.loadingText = text || 'Loading...';
    });
  }

  private initLottieAnimation(): void {
    try {
      // Create a simple loading spinner with CSS instead of Lottie
      const spinner = document.createElement('div');
      spinner.style.width = '40px';
      spinner.style.height = '40px';
      spinner.style.border = '4px solid #f3f3f3';
      spinner.style.borderTop = '4px solid #64ffda';
      spinner.style.borderRadius = '50%';
      spinner.style.animation = 'spin 1s linear infinite';
      
      // Add keyframe animation
      const style = document.createElement('style');
      style.textContent = `
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `;
      document.head.appendChild(style);
      
      // Clear container and add spinner
      this.lottieContainer.nativeElement.innerHTML = '';
      this.lottieContainer.nativeElement.appendChild(spinner);
      
    } catch (error) {
      console.warn('Error initializing loading animation:', error);
      // Even if animation fails, ensure splash screen will hide
      setTimeout(() => this.startSplashTimer(), 1000);
    }
  }

  private startSplashTimer(): void {
    // Wait minimum time and then check if we can hide the splash
    this.splashTimeout = window.setTimeout(() => {
      this.checkIfReadyToHide();
    }, this.minimumLoadingTime);
  }

  private checkIfReadyToHide(): void {
    // Check if DOM is fully loaded
    if (document.readyState === 'complete') {
      this.hideSplashScreen();
    } else {
      // If not complete, wait a bit more
      window.addEventListener('load', () => {
        this.hideSplashScreen();
      }, { once: true });
      
      // Fallback after 2 seconds
      setTimeout(() => {
        this.hideSplashScreen();
      }, 2000);
    }
  }

  private hideSplashScreen(): void {
    if (this.isHidden) return; // Avoid multiple calls
    
    this.isHidden = true;
    console.log('[SplashScreen] Hiding splash screen and emitting animationCompleted');
    // Emit event after exit animation ends
    setTimeout(() => {
      this.animationCompleted.emit();
      console.log('[SplashScreen] animationCompleted emitted');
    }, 800); // Match CSS transition duration
  }
}