import { ChangeDetectionStrategy, Component, output, signal } from '@angular/core';

interface Regiao {
  id: string;
  titulo: string;
  detalhe: string;
  especialidades: readonly string[];
}

// Mapa corporal de sintomas: estudo do Creative Lab da Cafeína Dev (/lab/interaction/#symptom-map),
// portado para o site. O formulário nativo e o :has() do CSS funcionam no HTML pré-renderizado;
// o Angular só soma o clique no corpo, o status anunciado e o envio para o pré-atendimento.
export const REGIOES: readonly Regiao[] = [
  { id: 'cabeca', titulo: 'Cabeça', detalhe: 'dor de cabeça ou enxaqueca', especialidades: ['Enxaquecas e cefaleias'] },
  { id: 'ouvidos', titulo: 'Ouvidos e equilíbrio', detalhe: 'tontura, vertigem ou zumbido', especialidades: ['Reabilitação vestibular', 'Zumbido (tinnitus)'] },
  { id: 'rosto', titulo: 'Rosto e mandíbula', detalhe: 'bruxismo, estalos ou paralisia', especialidades: ['DTM (disfunção temporomandibular)', 'Paralisia facial'] },
  { id: 'pescoco', titulo: 'Pescoço e ombros', detalhe: 'dor ou rigidez', especialidades: ['Traumato-ortopedia'] },
  { id: 'coluna', titulo: 'Coluna e lombar', detalhe: 'dor nas costas', especialidades: ['Traumato-ortopedia'] },
  { id: 'maos', titulo: 'Mãos e punhos', detalhe: 'dor nas articulações', especialidades: ['Reumatologia', 'Traumato-ortopedia'] },
  { id: 'quadril', titulo: 'Quadril', detalhe: 'dor ou limitação ao andar', especialidades: ['Traumato-ortopedia', 'Gerontologia'] },
  { id: 'joelhos', titulo: 'Joelhos', detalhe: 'dor, inchaço ou pós-cirurgia', especialidades: ['Traumato-ortopedia'] },
  { id: 'pes', titulo: 'Pernas e pés', detalhe: 'fraqueza, desequilíbrio ou quedas', especialidades: ['Gerontologia', 'Neurologia adulta'] },
  { id: 'corpo', titulo: 'Corpo todo', detalhe: 'dor difusa, fraqueza ou formigamento', especialidades: ['Reumatologia', 'Neurologia adulta'] },
];

export const ESPECIALIDADES = [
  { id: 'cefaleia', nome: 'Enxaquecas e cefaleias' },
  { id: 'vestibular', nome: 'Reabilitação vestibular' },
  { id: 'zumbido', nome: 'Zumbido (tinnitus)' },
  { id: 'dtm', nome: 'DTM (disfunção temporomandibular)' },
  { id: 'facial', nome: 'Paralisia facial' },
  { id: 'ortopedia', nome: 'Traumato-ortopedia' },
  { id: 'reumato', nome: 'Reumatologia' },
  { id: 'geronto', nome: 'Gerontologia' },
  { id: 'neuro', nome: 'Neurologia adulta' },
] as const;

const lista = (itens: readonly string[]) =>
  itens.length <= 1
    ? (itens[0] ?? '')
    : `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}`;

@Component({
  selector: 'app-mapa-corporal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mapa-corporal.component.html',
  styleUrl: './mapa-corporal.component.css',
})
export class MapaCorporalComponent {
  readonly regioes = REGIOES;
  readonly especialidades = ESPECIALIDADES;
  readonly status = signal('');
  readonly levarParaPreAtendimento = output<string>();

  private marcadas(form: HTMLFormElement): Regiao[] {
    const ids = new Set(
      Array.from(form.querySelectorAll<HTMLInputElement>('input[name="regiao"]:checked'), (i) => i.value),
    );
    return this.regioes.filter((r) => ids.has(r.id));
  }

  atualizar(form: HTMLFormElement) {
    const marcadas = this.marcadas(form);
    if (!marcadas.length) {
      this.status.set('Nenhuma região marcada.');
      return;
    }
    const specs = [...new Set(marcadas.flatMap((r) => r.especialidades))];
    this.status.set(
      `${marcadas.length === 1 ? 'Região marcada' : 'Regiões marcadas'}: ${lista(marcadas.map((r) => r.titulo))}. Especialidades: ${lista(specs)}.`,
    );
  }

  limpar(form: HTMLFormElement) {
    requestAnimationFrame(() => this.atualizar(form));
  }

  // O corpo espelha o formulário: o clique marca a caixa correspondente, sem tirar o foco.
  clicarNoCorpo(event: Event, form: HTMLFormElement) {
    const regiao = (event.target as Element | null)?.closest('[data-region]')?.getAttribute('data-region');
    const input = regiao
      ? form.querySelector<HTMLInputElement>(`input[name="regiao"][value="${regiao}"]`)
      : null;
    if (!input) return;
    input.checked = !input.checked;
    this.atualizar(form);
  }

  levar(event: Event, form: HTMLFormElement) {
    const marcadas = this.marcadas(form);
    if (!marcadas.length) return; // sem seleção, o link só leva ao agendamento
    event.preventDefault();
    this.levarParaPreAtendimento.emit(
      `Marquei no mapa: ${lista(marcadas.map((r) => `${r.titulo} (${r.detalhe})`))}.`,
    );
  }
}
