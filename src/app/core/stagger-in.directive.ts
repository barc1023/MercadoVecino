import { Directive, ElementRef, inject, input, type OnInit } from '@angular/core';
import { AnimationController } from '@ionic/angular';

// Desliza el elemento hacia su lugar al aparecer; `staggerIn` recibe el retraso
// en ms para que las filas de una lista se animen en cascada. Si el usuario
// pidió reducir movimiento no se anima nada.
@Directive({
  selector: '[appStaggerIn]',
  standalone: true,
})
export class StaggerInDirective implements OnInit {
  private readonly element = inject(ElementRef<HTMLElement>);
  private readonly animationController = inject(AnimationController);
  readonly staggerIn = input(0);

  ngOnInit(): void {
    if (this.prefersReducedMotion()) return;
    this.animationController
      .create()
      .addElement(this.element.nativeElement)
      .fromTo('transform', 'translateY(14px)', 'translateY(0)')
      .fromTo('opacity', '0', '1')
      .duration(260)
      .delay(this.staggerIn())
      .easing('ease-out')
      .play();
  }

  private prefersReducedMotion(): boolean {
    return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
}
