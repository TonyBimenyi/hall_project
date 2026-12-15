<template>
  <div class="blog">
    <ReusablePageHeader
      :kicker="$t('lux.blog.kicker')"
      :heading="$t('lux.blog.title')"
      :text="$t('lux.blog.intro')"
      image="https://images.unsplash.com/photo-1478146059778-26028b07395a?auto=format&fit=crop&w=2000&q=82"
    />

    <section class="lv-section">
      <div class="lv-container">
        <div class="blog__intro" data-reveal>
          <span class="lv-eyebrow">{{ $t('lux.blog.kicker') }}</span>
          <p class="lv-lead">{{ $t('lux.blog.intro') }}</p>
        </div>

        <div v-if="posts.length" class="blog__grid">
          <article
            v-for="(post, index) in posts"
            :key="post.title"
            class="post"
            :class="{ 'post--featured': index === 0 }"
            data-reveal
            :style="{ '--reveal-delay': `${Math.min(index, 5) * 0.07}s` }"
          >
            <div class="post__media lv-media">
              <img :src="post.image" :alt="post.title" loading="lazy" />
              <span class="post__cat">{{ post.category }}</span>
            </div>
            <div class="post__body">
              <div class="post__meta">
                <span>{{ post.date }}</span>
                <span class="post__dot"></span>
                <span>{{ post.readTime }} {{ $t('lux.blog.readTime') }}</span>
              </div>
              <h3>{{ post.title }}</h3>
              <p>{{ post.excerpt }}</p>
              <NuxtLink :to="localePath('/contact')" class="lv-link post__link">
                {{ $t('lux.common.contact') }}
                <i class="fas fa-arrow-right"></i>
              </NuxtLink>
            </div>
          </article>
        </div>

        <div v-else class="blog__empty lv-card" data-reveal>
          <i class="fas fa-feather-pointed"></i>
          <p>{{ $t('lux.blog.empty') }}</p>
        </div>
      </div>
    </section>

    <section class="blog__cta">
      <div class="lv-container blog__cta-inner" data-reveal>
        <div>
          <span class="lv-eyebrow">{{ $t('lux.blog.kicker') }}</span>
          <h2 class="lv-h2 blog__cta-title">{{ $t('lux.blog.ctaTitle') }}</h2>
          <p>{{ $t('lux.blog.ctaText') }}</p>
        </div>
        <div class="blog__cta-actions">
          <NuxtLink :to="localePath('/contact')" class="lv-btn lv-btn--gold">
            {{ $t('lux.nav.contact') }}
            <i class="fas fa-arrow-right"></i>
          </NuxtLink>
          <NuxtLink :to="localePath('/book')" class="lv-btn lv-btn--ghost">
            {{ $t('lux.common.bookNow') }}
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
const { t } = useI18n()
const localePath = useLocalePath()

const posts = computed(() => [
  {
    title: t('lux.blog.posts.oneTitle'),
    category: t('lux.blog.posts.oneCat'),
    date: t('lux.blog.posts.oneDate'),
    excerpt: t('lux.blog.posts.oneExcerpt'),
    readTime: 5,
    image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1400&q=82'
  },
  {
    title: t('lux.blog.posts.twoTitle'),
    category: t('lux.blog.posts.twoCat'),
    date: t('lux.blog.posts.twoDate'),
    excerpt: t('lux.blog.posts.twoExcerpt'),
    readTime: 6,
    image: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=82'
  },
  {
    title: t('lux.blog.posts.threeTitle'),
    category: t('lux.blog.posts.threeCat'),
    date: t('lux.blog.posts.threeDate'),
    excerpt: t('lux.blog.posts.threeExcerpt'),
    readTime: 4,
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1000&q=82'
  },
  {
    title: t('lux.blog.posts.fourTitle'),
    category: t('lux.blog.posts.fourCat'),
    date: t('lux.blog.posts.fourDate'),
    excerpt: t('lux.blog.posts.fourExcerpt'),
    readTime: 5,
    image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1000&q=82'
  },
  {
    title: t('lux.blog.posts.fiveTitle'),
    category: t('lux.blog.posts.fiveCat'),
    date: t('lux.blog.posts.fiveDate'),
    excerpt: t('lux.blog.posts.fiveExcerpt'),
    readTime: 3,
    image: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1000&q=82'
  },
  {
    title: t('lux.blog.posts.sixTitle'),
    category: t('lux.blog.posts.sixCat'),
    date: t('lux.blog.posts.sixDate'),
    excerpt: t('lux.blog.posts.sixExcerpt'),
    readTime: 4,
    image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1000&q=82'
  }
])
</script>

<style scoped>
.blog {
  background: var(--lv-cream);
}

.blog__intro {
  display: grid;
  gap: 0.8rem;
  justify-items: start;
  max-width: 720px;
  margin-bottom: clamp(2rem, 4vw, 3.2rem);
}

.blog__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(1.2rem, 2.4vw, 2rem);
}

.post {
  display: grid;
  grid-template-rows: auto 1fr;
  background: #fff;
  border: 1px solid var(--lv-line-soft);
  border-radius: 22px;
  overflow: hidden;
  transition: transform 0.5s var(--lv-ease), box-shadow 0.5s var(--lv-ease);
}

.post:hover {
  transform: translateY(-5px);
  box-shadow: var(--lv-shadow);
}

.post--featured {
  grid-column: span 2;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  grid-template-rows: 1fr;
}

.post__media {
  position: relative;
  border-radius: 0;
  min-height: 250px;
}

.post--featured .post__media {
  min-height: 380px;
}

.post__cat {
  position: absolute;
  top: 1rem;
  left: 1rem;
  padding: 0.38rem 0.75rem;
  border-radius: 999px;
  background: rgba(250, 247, 241, 0.94);
  color: var(--lv-ink);
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.post__body {
  display: grid;
  align-content: center;
  justify-items: start;
  gap: 0.8rem;
  padding: clamp(1.3rem, 2.4vw, 2rem);
}

.post__meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.55rem;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--lv-muted);
}

.post__dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--lv-gold);
}

.post__body h3 {
  font-size: clamp(1.35rem, 2vw, 1.75rem);
  line-height: 1.1;
}

.post--featured .post__body h3 {
  font-size: clamp(1.8rem, 2.8vw, 2.4rem);
}

.post__body p {
  color: var(--lv-muted);
  font-size: 0.9rem;
  line-height: 1.8;
}

.post__link {
  margin-top: 0.4rem;
}

.blog__empty {
  display: grid;
  justify-items: center;
  gap: 1rem;
  padding: 3rem 1.5rem;
  text-align: center;
  color: var(--lv-muted);
}

.blog__empty i {
  font-size: 1.8rem;
  color: var(--lv-gold);
}

/* CTA --------------------------------------------------------------------- */
.blog__cta {
  padding-block: clamp(4rem, 7vw, 6rem);
  background:
    linear-gradient(90deg, rgba(10, 18, 15, 0.9), rgba(10, 18, 15, 0.72)),
    url('https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=2000&q=85') center / cover;
  color: var(--lv-cream);
}

.blog__cta-inner {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 2rem;
  flex-wrap: wrap;
}

.blog__cta-inner > div:first-child {
  display: grid;
  gap: 0.8rem;
  max-width: 620px;
}

.blog__cta-inner .lv-eyebrow {
  color: var(--lv-gold-light);
}

.blog__cta-title {
  color: var(--lv-cream);
  font-size: clamp(2rem, 3.8vw, 3.2rem);
}

.blog__cta-inner p {
  color: rgba(250, 247, 241, 0.72);
  line-height: 1.8;
}

.blog__cta-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
}

@media (max-width: 1000px) {
  .blog__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .post--featured {
    grid-column: span 2;
  }
}

@media (max-width: 720px) {
  .blog__grid {
    grid-template-columns: 1fr;
  }

  .post--featured {
    grid-column: auto;
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
  }

  .post--featured .post__media {
    min-height: 240px;
  }
}
</style>
