import { TestBed } from '@angular/core/testing';
import { MapaCorporalComponent } from './mapa-corporal.component';

describe('MapaCorporalComponent', () => {
  function criar() {
    const fixture = TestBed.createComponent(MapaCorporalComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const form = el.querySelector('form') as HTMLFormElement;
    return { fixture, el, form };
  }

  it('renderiza 10 regiões como caixas nativas', () => {
    const { el } = criar();
    expect(el.querySelectorAll('input[type="checkbox"][name="regiao"]').length).toBe(10);
  });

  it('anuncia regiões e especialidades marcadas', () => {
    const { fixture, el, form } = criar();
    (el.querySelector('#mc-ouvidos') as HTMLInputElement).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.status()).toBe(
      'Região marcada: Ouvidos e equilíbrio. Especialidades: Reabilitação vestibular e Zumbido (tinnitus).',
    );
    fixture.componentInstance.atualizar(form);
    expect(el.querySelector('.mc-status')?.textContent).toContain('Ouvidos e equilíbrio');
  });

  it('o clique no corpo marca a caixa correspondente', () => {
    const { fixture, el, form } = criar();
    const joelho = el.querySelector('[data-region="joelhos"]') as SVGElement;
    fixture.componentInstance.clicarNoCorpo({ target: joelho } as unknown as Event, form);
    expect((el.querySelector('#mc-joelhos') as HTMLInputElement).checked).toBeTrue();
  });

  it('leva a seleção para o pré-atendimento', () => {
    const { fixture, el, form } = criar();
    let texto = '';
    fixture.componentInstance.levarParaPreAtendimento.subscribe((t) => (texto = t));
    (el.querySelector('#mc-cabeca') as HTMLInputElement).click();
    fixture.componentInstance.levar(new Event('click'), form);
    expect(texto).toBe('Marquei no mapa: Cabeça (dor de cabeça ou enxaqueca).');
  });
});
