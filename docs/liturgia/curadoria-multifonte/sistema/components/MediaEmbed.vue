<template>
  <div class="media-embed">
    <!-- YouTube -->
    <div v-if="source === 'youtube' && videoId" class="embed-wrap embed-video">
      <iframe
        :src="`https://www.youtube.com/embed/${videoId}`"
        frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen
      />
    </div>

    <!-- Google Drive (vídeo/áudio) -->
    <div v-else-if="source === 'drive' && driveId" class="embed-wrap embed-video">
      <iframe
        :src="`https://drive.google.com/file/d/${driveId}/preview`"
        frameborder="0"
        allow="autoplay"
        allowfullscreen
      />
    </div>

    <!-- Instagram (embed oficial — adapta retrato/paisagem) -->
    <div v-else-if="source === 'instagram'" class="embed-wrap embed-instagram">
      <blockquote
        class="instagram-media"
        :data-instgrm-permalink="cleanUrl"
        data-instgrm-version="14"
      ></blockquote>
    </div>

    <!-- Facebook (embed oficial via SDK — adapta retrato/paisagem) -->
    <div v-else-if="source === 'facebook'" class="embed-wrap embed-facebook">
      <div
        class="fb-video"
        :data-href="url"
        data-width="auto"
        data-show-text="false"
        data-allowfullscreen="true"
      ></div>
    </div>

    <!-- SoundCloud -->
    <div v-else-if="source === 'soundcloud'" class="embed-wrap embed-audio">
      <iframe
        :src="`https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%237c4d2f&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false`"
        frameborder="0"
        scrolling="no"
        allow="autoplay"
      />
    </div>

    <!-- Spotify -->
    <div v-else-if="source === 'spotify' && spotifyEmbed" class="embed-wrap embed-audio">
      <iframe
        :src="spotifyEmbed"
        frameborder="0"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
      />
    </div>

    <!-- Não suportado -->
    <div v-else class="embed-unsupported">
      <a :href="url" target="_blank" rel="noopener" class="embed-link">
        <Icon name="mdi:open-in-new" /> Abrir link externo
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { extrairDriveId } from '~/utils/media'

const props = defineProps<{ url: string }>()

// URL sem query string para Instagram
const cleanUrl = computed(() => {
  try {
    const u = new URL(props.url)
    return `${u.origin}${u.pathname}`
  } catch { return props.url }
})

const source = computed(() => {
  const u = props.url
  if (u.includes('youtube.com') || u.includes('youtu.be')) return 'youtube'
  if (u.includes('drive.google.com')) return 'drive'
  if (u.includes('instagram.com')) return 'instagram'
  if (u.includes('facebook.com') || u.includes('fb.watch')) return 'facebook'
  if (u.includes('soundcloud.com')) return 'soundcloud'
  if (u.includes('spotify.com')) return 'spotify'
  return null
})

const videoId = computed(() => {
  if (source.value !== 'youtube') return null
  return props.url.match(
    /(?:youtu\.be\/|youtube\.com(?:\/embed\/|\/v\/|\/watch\?v=|\/shorts\/|\/live\/))([\w\-]{11})/
  )?.[1] ?? null
})

const driveId = computed(() => {
  if (source.value !== 'drive') return null
  return extrairDriveId(props.url)
})

const spotifyEmbed = computed(() => {
  if (source.value !== 'spotify') return null
  // Ex: https://open.spotify.com/track/xxx → https://open.spotify.com/embed/track/xxx
  return props.url.replace('open.spotify.com/', 'open.spotify.com/embed/')
})

function loadScript(id: string, src: string): Promise<void> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined') { resolve(); return }
    if (document.getElementById(id)) { resolve(); return }
    const s = document.createElement('script')
    s.id = id
    s.src = src
    s.async = true
    s.defer = true
    s.crossOrigin = 'anonymous'
    s.onload = () => resolve()
    s.onerror = () => resolve()
    document.body.appendChild(s)
  })
}

async function renderFacebook() {
  if (!document.getElementById('fb-root')) {
    const root = document.createElement('div')
    root.id = 'fb-root'
    document.body.prepend(root)
  }
  await loadScript('facebook-jssdk', 'https://connect.facebook.net/pt_BR/sdk.js#xfbml=1&version=v19.0')
  const FB = (window as any).FB
  if (FB?.XFBML) FB.XFBML.parse()
}

async function renderInstagram() {
  await loadScript('instagram-embed-js', 'https://www.instagram.com/embed.js')
  const instgrm = (window as any).instgrm
  if (instgrm?.Embeds) instgrm.Embeds.process()
}

function renderEmbed() {
  if (!import.meta.client) return
  if (source.value === 'facebook') renderFacebook()
  else if (source.value === 'instagram') renderInstagram()
}

onMounted(renderEmbed)
watch(() => props.url, renderEmbed)
</script>

<style scoped>
.media-embed { width: 100%; }

.embed-wrap { width: 100%; border-radius: var(--radius-md); overflow: hidden; background: #000; }

.embed-video {
  position: relative;
  padding-bottom: 56.25%; /* 16:9 */
  height: 0;
}
.embed-video iframe {
  position: absolute;
  top: 0; left: 0;
  width: 100%; height: 100%;
}

/* Instagram e Facebook usam o embed oficial (altura adapta ao vídeo) */
.embed-instagram,
.embed-facebook { background: transparent; display: flex; justify-content: center; width: 100%; max-width: 100%; overflow: hidden; }
.embed-instagram .instagram-media { margin: 0 auto !important; min-width: 0 !important; max-width: 100% !important; }
.embed-facebook .fb-video { width: 100%; }
.embed-instagram :deep(iframe),
.embed-facebook :deep(iframe) { max-width: 100% !important; min-width: 0 !important; }

.embed-audio { background: transparent; }
.embed-audio iframe { width: 100%; height: 166px; border-radius: var(--radius-md); }

.embed-unsupported {
  padding: 0.75rem;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
}
.embed-link {
  font-size: 0.875rem;
  color: var(--color-primary);
}
</style>
