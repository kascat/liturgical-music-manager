<template>
  <div class="home-layout">
    <!-- Apresentação -->
    <section class="hero">
      <h1 class="hero-titulo">Canto Sacro</h1>
      <p class="hero-texto">
        Você encontra aqui cantos litúrgicos e o calendário do Ano Litúrgico para ajudar na
        preparação das celebrações. Consulte a liturgia e os cantos de cada dia, procure
        cantos específicos, ouça áudios e vídeos e veja partituras quando disponíveis.
        Monte a sua própria lista para imprimir ou baixar em Word.
      </p>
      <div class="hero-acoes">
        <NuxtLink :to="`/dia/${dataHoje}`" class="btn btn-secondary">
          <Icon name="mdi:calendar-today" /> Liturgia e cantos de hoje - {{ dataHojeFormatada }}
        </NuxtLink>
        <NuxtLink to="/calendario" class="btn btn-secondary">
          <Icon name="mdi:calendar-month-outline" /> Ver calendário litúrgico
        </NuxtLink>
        <NuxtLink to="/cantos" class="btn btn-primary">
          <Icon name="mdi:magnify" /> Procurar cantos específicos
        </NuxtLink>
      </div>
    </section>

    <AcessoRapidoDias :data-inicial="dataHoje" :dias-laterais="3" />

    <!-- Contribuição e direitos autorais -->
    <section class="contrib-section">
      <div class="contrib-card">
        <div class="contrib-item">
          <h2 class="contrib-titulo"><Icon name="mdi:hand-heart-outline" /> Contribua com o acervo</h2>
          <p class="contrib-texto">
            Você conhece um canto, uma partitura ou uma cifra que ainda não está aqui? Sua
            contribuição ajuda a ampliar este acervo e a servir a mais comunidades. Envie a
            partitura, a cifra, o nome do autor e as demais informações litúrgicas para
            <a href="mailto:canticodezacarias@gmail.com">canticodezacarias@gmail.com</a>.
          </p>
        </div>
        <div class="contrib-item">
          <h2 class="contrib-titulo"><Icon name="mdi:copyright" /> Direitos autorais</h2>
          <p class="contrib-texto">
            Todo o conteúdo presente neste site foi reunido ao longo do tempo a partir de
            fontes livres e públicas da internet, com finalidade litúrgica e sem fins
            lucrativos. Caso identifique algum canto, partitura ou material que fira os
            direitos autorais, escreva para
            <a href="mailto:canticodezacarias@gmail.com">canticodezacarias@gmail.com</a>
            informando os detalhes do conteúdo. Analisaremos a solicitação e o material será
            removido prontamente.
          </p>
        </div>
      </div>
    </section>

    <div class="home-grid">
      <!-- Próximos dias -->
      <section class="destaques-section">
        <h2 class="destaques-titulo"><Icon name="mdi:pin" /> Próximos dias</h2>
        <div v-if="loadingDestaques" class="loading-state">Carregando...</div>
        <div v-else-if="!destaques?.length" class="destaques-empty">Nenhum destaque nos próximos 30 dias.</div>
        <div v-else class="destaques-lista">
          <NuxtLink
            v-for="d in destaques"
            :key="d.id"
            :to="`/dia/${d.data}`"
            class="destaque-card"
          >
            <div class="destaque-img-wrap">
              <img v-if="d.imagemUrl" :src="d.imagemUrl" :alt="d.nome" class="destaque-img" />
              <div v-else class="destaque-img-default">
                <ImagemCruz :size="48" />
              </div>
            </div>
            <div class="destaque-info">
              <span class="destaque-nome">{{ d.nome }}</span>
              <span class="destaque-data">{{ formatarData(d.data) }}</span>
            </div>
          </NuxtLink>
        </div>
      </section>

      <!-- Coluna lateral -->
      <aside class="home-side">
        <div class="side-card">
          <h3 class="side-titulo"><Icon name="mdi:playlist-check" /> Como gerar uma lista</h3>
          <ol class="passos">
            <li>Abra o dia litúrgico desejado no calendário.</li>
            <li>Marque os cantos que você quer usar.</li>
            <li>Clique em <strong>Gerar lista</strong> e ajuste a ordem.</li>
            <li>Imprima ou baixe em <strong>Word (.docx)</strong>.</li>
          </ol>
        </div>
        <div class="side-card">
          <h3 class="side-titulo"><Icon name="mdi:compass-outline" /> Explore</h3>
          <div class="side-links">
            <NuxtLink to="/calendario" class="side-link">
              <Icon name="mdi:calendar-month-outline" /> Calendário litúrgico
            </NuxtLink>
            <NuxtLink to="/cantos" class="side-link">
              <Icon name="mdi:music-note" /> Buscar cantos
            </NuxtLink>
            <NuxtLink to="/listas" class="side-link">
              <Icon name="mdi:format-list-bulleted" /> Listas públicas
            </NuxtLink>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { hojeLocal, formatarDataCurta } from '~/utils/date'

const dataHoje = hojeLocal()
const dataHojeFormatada = formatarDataCurta(dataHoje)

const { data: destaques, pending: loadingDestaques } = await useFetch('/api/destaques/proximos')

function formatarData(data: string) {
  const d = new Date(data + 'T00:00:00')
  return d.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' })
}
</script>

<style scoped>
.home-layout { max-width: 1100px; margin: 0 auto; padding: 1.5rem 1rem 3rem; }

/* Apresentação */
.hero { background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 1.75rem; margin-bottom: 1.75rem; }
.hero-titulo { font-family: var(--font-display); font-size: 1.8rem; margin: 0 0 0.5rem; color: var(--color-primary); }
.hero-texto { font-size: 0.95rem; line-height: 1.6; color: var(--text-secondary); margin: 0 0 1.25rem; max-width: 60ch; text-align: justify; }
.hero-acoes { display: flex; flex-wrap: wrap; gap: 0.6rem; }

/* Contribuição e direitos autorais */
.contrib-section { margin-bottom: 1.75rem; }
.contrib-card {
  background: var(--color-primary-soft);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: 1.5rem 1.75rem;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem 2rem;
}
.contrib-item { min-width: 0; }
.contrib-titulo { display: flex; align-items: center; gap: 0.4rem; font-family: var(--font-display); font-size: 1rem; margin: 0 0 0.5rem; color: var(--color-primary); }
.contrib-texto { font-size: 0.875rem; line-height: 1.6; color: var(--text-secondary); margin: 0; text-align: justify; }
.contrib-texto a { font-weight: 600; word-break: break-word; }

/* Layout principal */
.home-grid { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 1.5rem; align-items: start; }

/* Destaques */
.destaques-titulo { font-family: var(--font-display); font-size: 1.1rem; margin: 0 0 1rem; color: var(--text-secondary); display: flex; align-items: center; gap: 0.4rem; }
.loading-state, .destaques-empty { color: var(--text-muted); font-size: 0.875rem; padding: 0.5rem 0; }

.destaques-lista { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.75rem; }

.destaque-card {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 0.75rem;
  text-decoration: none;
  color: var(--text-primary);
  transition: all 0.15s;
}
.destaque-card:hover { box-shadow: var(--shadow-md); transform: translateY(-1px); text-decoration: none; }

.destaque-img-wrap { width: 112px; height: 112px; border-radius: 8px; overflow: hidden; flex-shrink: 0; background: var(--bg-hover); }
.destaque-img { width: 100%; height: 100%; object-fit: cover; display: block; }
.destaque-img-default { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: var(--text-muted); font-size: 2rem; }

.destaque-info { display: flex; flex-direction: column; gap: 0.2rem; min-width: 0; }
.destaque-nome { font-size: 0.9rem; font-weight: 600; color: var(--text-primary); }
.destaque-data { font-size: 0.78rem; color: var(--text-muted); text-transform: capitalize; }

/* Coluna lateral */
.home-side { display: flex; flex-direction: column; gap: 1rem; }
.side-card { background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 1rem; }
.side-titulo { display: flex; align-items: center; gap: 0.4rem; font-family: var(--font-display); font-size: 0.95rem; margin: 0 0 0.6rem; color: var(--text-secondary); }
.passos { margin: 0; padding-left: 1.1rem; display: flex; flex-direction: column; gap: 0.35rem; font-size: 0.82rem; color: var(--text-secondary); line-height: 1.4; }
.side-links { display: flex; flex-direction: column; gap: 0.2rem; }
.side-link { display: flex; align-items: center; gap: 0.45rem; padding: 0.45rem 0.5rem; border-radius: var(--radius-sm); font-size: 0.82rem; color: var(--text-secondary); text-decoration: none; }
.side-link:hover { background: var(--bg-hover); color: var(--text-primary); text-decoration: none; }

@media (max-width: 900px) {
  .home-grid { grid-template-columns: 1fr; }
  .contrib-card { grid-template-columns: 1fr; gap: 1.25rem; }
}
@media (max-width: 700px) {
  .destaques-lista { grid-template-columns: 1fr; }
  .hero-acoes { flex-direction: column; }
  .hero-acoes .btn { width: 100%; justify-content: center; }
}
</style>
