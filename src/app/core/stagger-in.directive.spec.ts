import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnimationController } from '@ionic/angular';

import { StaggerInDirective } from './stagger-in.directive';

// AnimationController se reemplaza por un doble que registra la cadena de
// configuración: el Web Animations API no existe en jsdom.
const animation = {
  addElement: vi.fn().mockReturnThis(),
  fromTo: vi.fn().mockReturnThis(),
  duration: vi.fn().mockReturnThis(),
  delay: vi.fn().mockReturnThis(),
  easing: vi.fn().mockReturnThis(),
  play: vi.fn(),
};
const create = vi.fn(() => animation);

@Component({
  standalone: true,
  imports: [StaggerInDirective],
  template: '<div appStaggerIn [staggerIn]="80"></div>',
})
class HostComponent {}

describe('StaggerInDirective', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [{ provide: AnimationController, useValue: { create } }],
    });
  });

  it('desliza el elemento con el retraso indicado', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();

    expect(create).toHaveBeenCalled();
    expect(animation.delay).toHaveBeenCalledWith(80);
    expect(animation.play).toHaveBeenCalled();
  });

  it('no anima cuando el usuario pidió reducir movimiento', () => {
    const original = window.matchMedia;
    window.matchMedia = vi.fn().mockReturnValue({ matches: true } as MediaQueryList);
    try {
      const fixture = TestBed.createComponent(HostComponent);
      fixture.detectChanges();

      expect(create).not.toHaveBeenCalled();
    } finally {
      window.matchMedia = original;
    }
  });
});
