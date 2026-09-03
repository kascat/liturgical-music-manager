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

    <!-- Instagram -->
    <div v-else-if="source === 'instagram'" class="embed-wrap embed-instagram">
      <iframe
        :src="`${cleanUrl}embed/`"
        frameborder="0"
        scrolling="no"
        allowfullscreen
      />
    </div>

    <!-- Facebook -->
    <div v-else-if="source === 'facebook'" class="embed-wrap embed-video">
      <iframe
        :src="`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false`"
        frameborder="0"
        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
        allowfullscreen
      />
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
  return props.url.match(/\/d\/([a-zA-Z0-9_-]+)/)?.[1] ?? null
})

const spotifyEmbed = computed(() => {
  if (source.value !== 'spotify') return null
  // Ex: https://open.spotify.com/track/xxx → https://open.spotify.com/embed/track/xxx
  return props.url.replace('open.spotify.com/', 'open.spotify.com/embed/')
})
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

.embed-instagram {
  min-height: 540px;
}
.embed-instagram iframe { width: 100%; min-height: 540px; }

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
