<!-- pages/admin/controle.vue -->
<template>
  <div class="ctrl">

    <!-- ═════════ HEADER ═════════ -->
    <header class="hero">
      <span class="hero-glow" aria-hidden="true"></span>
      <span class="hero-grid" aria-hidden="true"></span>
      <div class="hero-top">
        <div class="hero-title">
          <span class="hero-badge"><i class="fas fa-clipboard-check"></i></span>
          <div>
            <span class="hero-eyebrow">Contrôle &amp; qualité</span>
            <h1>Contrôle et qualité</h1>
            <p>Checklists du jour, fiches qualité et rapport de gestion</p>
          </div>
        </div>
        <div v-show="view === 'controle'" class="hero-actions no-print">
          <button class="btn btn-brass" type="button" :disabled="saving" @click="saveControle">
            <i :class="saving ? 'fas fa-spinner fa-spin' : 'fas fa-floppy-disk'"></i>
            {{ saving ? 'Enregistrement...' : 'Enregistrer' }}
          </button>
          <button class="btn btn-ghost" @click="resetAll"><i class="fas fa-rotate-left"></i> Réinitialiser</button>
          <button class="btn btn-brass" @click="printPage"><i class="fas fa-print"></i> Imprimer</button>
        </div>
      </div>

      <div class="hero-progress">
        <div class="hero-gauge">
          <svg viewBox="0 0 120 120" role="img" aria-label="Progression globale">
            <circle class="gauge-track" cx="60" cy="60" r="52" />
            <circle class="gauge-fill" cx="60" cy="60" r="52" :style="{ strokeDasharray: gaugeDash }" />
          </svg>
          <span class="hero-gauge-label">
            <strong>{{ globalPct }}%</strong>
            <small>complété</small>
          </span>
        </div>

        <div class="hero-progress-main">
          <div class="hp-figures">
            <div><strong>{{ totalDone }}</strong><span>validés</span></div>
            <div><strong>{{ totalPending }}</strong><span>en attente</span></div>
            <div><strong>{{ totalChecklists }}</strong><span>points de contrôle</span></div>
          </div>
          <div class="hp-bar">
            <div class="hp-track"><div class="hp-fill" :style="{ width: globalPct + '%' }"></div></div>
            <b>{{ globalPct }}%</b>
          </div>
        </div>
      </div>
    </header>

    <!-- ═════════ VUES : CONTRÔLE / HISTORIQUE ═════════ -->
    <nav class="view-tabs no-print" aria-label="Vues du contrôle">
      <button
        type="button"
        :class="['view-tab', { active: view === 'controle' }]"
        :aria-pressed="view === 'controle'"
        @click="view = 'controle'"
      >
        <i class="fas fa-list-check"></i>
        Contrôle
      </button>
      <button
        type="button"
        :class="['view-tab', { active: view === 'historique' }]"
        :aria-pressed="view === 'historique'"
        @click="view = 'historique'"
      >
        <i class="fas fa-clock-rotate-left"></i>
        Historique
        <span class="view-tab__count">{{ historyRecords.length }}</span>
      </button>
    </nav>

    <!-- ═════════ META ═════════ -->
    <section v-show="view === 'controle'" class="panel meta">
      <label class="meta-item">
        <span class="meta-icon"><i class="fas fa-calendar-day"></i></span>
        <span class="meta-copy">
          <small>Date</small>
          <input v-model="form.date" type="date" class="meta-input" />
        </span>
      </label>

      <span class="meta-divider" aria-hidden="true"></span>

      <div class="meta-item">
        <span class="meta-avatar">{{ controleurInitials }}</span>
        <span class="meta-copy">
          <small>Contrôleur</small>
          <strong>{{ controleurName }}</strong>
        </span>
      </div>

      <span class="meta-divider" aria-hidden="true"></span>

      <label class="meta-item">
        <span class="meta-icon"><i class="fas fa-clock"></i></span>
        <span class="meta-copy">
          <small>Session</small>
          <select v-model="form.session" class="meta-input">
            <option value="matin">Matin</option>
            <option value="apres_midi">Après-midi</option>
            <option value="soir">Soir</option>
            <option value="journee">Journée complète</option>
          </select>
        </span>
      </label>
    </section>

    <section v-show="view === 'historique'" class="panel history no-print">
      <header class="history-head">
        <div>
          <h2>Historique des contrôles</h2>
          <p>Rechercher les contrôles par date ou par contrôleur.</p>
        </div>
      </header>

      <div class="history-body">
      <form class="history-filters" @submit.prevent="fetchHistory">
        <label class="field">
          <span><i class="fas fa-calendar-day"></i> Date</span>
          <input v-model="historyFilters.date" type="date" class="input" />
        </label>
        <label class="field grow">
          <span><i class="fas fa-user-pen"></i> Contrôleur</span>
          <input v-model="historyFilters.controleur" type="search" class="input" placeholder="Nom du contrôleur" />
        </label>
        <div class="history-filter-actions">
          <button class="btn btn-brass" type="submit" :disabled="loadingHistory">
            <i class="fas fa-magnifying-glass"></i> Rechercher
          </button>
          <button class="btn btn-outline" type="button" :disabled="loadingHistory" @click="clearHistoryFilters">
            Effacer
          </button>
          <button class="btn btn-outline history-refresh" type="button" :disabled="loadingHistory" @click="fetchHistory">
            <i :class="loadingHistory ? 'fas fa-spinner fa-spin' : 'fas fa-rotate'"></i>
            Actualiser
          </button>
        </div>
      </form>

      <p v-if="loadingHistory" class="history-empty">Chargement de l’historique…</p>
      <p v-else-if="!historyRecords.length" class="history-empty">Aucun contrôle trouvé.</p>
      <div v-else class="history-list">
        <details v-for="record in historyRecords" :key="record.id" class="history-record">
          <summary>
            <span class="history-record-date">{{ record.date }}</span>
            <span>{{ record.controleur || 'Contrôleur inconnu' }}</span>
            <span class="history-session">{{ sessionLabel(record.session) }}</span>
            <i class="fas fa-chevron-down"></i>
          </summary>
          <div class="history-details">
            <div v-for="(groups, section) in record.data?.checklists || {}" :key="section" class="history-section">
              <h3>{{ sectionLabel(section) }}</h3>
              <div v-for="(items, group) in groups" :key="group" class="history-group">
                <h4>{{ group }}</h4>
                <ul>
                  <li v-for="(item, index) in items" :key="index">
                    <i :class="item.done ? 'fas fa-circle-check history-done' : 'far fa-circle'"></i>
                    {{ item.label }}
                  </li>
                </ul>
              </div>
            </div>
            <div v-if="record.data?.chambres?.length" class="history-section">
              <h3>Chambres</h3>
              <p v-for="room in record.data.chambres" :key="room.number">
                <strong>{{ room.number }} :</strong>
                {{ Object.values(room.checks || {}).filter(Boolean).length }} / {{ Object.keys(room.checks || {}).length }} points validés
              </p>
            </div>
            <div v-if="record.data?.qualite" class="history-section">
              <h3>Qualité et propreté</h3>
              <p v-if="record.data.qualite.appreciation">
                Appréciation : {{ record.data.qualite.appreciation }}
              </p>
              <p v-for="(zone, key) in record.data.qualite.zones || {}" :key="key">
                <strong>{{ key }} :</strong> {{ zone.etat || 'Non renseigné' }}
                <span v-if="zone.obs"> — {{ zone.obs }}</span>
              </p>
              <p v-for="(etat, zone) in record.data.qualite.proprete || {}" :key="zone">
                <strong>{{ zone }} :</strong> {{ etat || 'Non renseigné' }}
              </p>
            </div>
            <div v-if="record.data?.satisfaction" class="history-section">
              <h3>Satisfaction</h3>
              <p>Note : {{ record.data.satisfaction.note || 'Non renseignée' }}</p>
              <p v-if="record.data.satisfaction.service">Service : {{ record.data.satisfaction.service }}</p>
              <p v-if="record.data.satisfaction.remarques">Remarques : {{ record.data.satisfaction.remarques }}</p>
              <p v-if="record.data.satisfaction.responsable">Responsable : {{ record.data.satisfaction.responsable }}</p>
            </div>
            <div v-if="record.data?.rapport" class="history-section">
              <h3>Rapport</h3>
              <p v-for="field in rapportFields" :key="field.key">
                <strong>{{ field.label }} :</strong> {{ record.data.rapport[field.key] || '—' }}
              </p>
              <p v-if="record.data.rapport.situation">
                <strong>Situation :</strong> {{ record.data.rapport.situation }}
              </p>
              <p v-if="record.data.rapport.decisions">
                <strong>Décisions :</strong> {{ record.data.rapport.decisions }}
              </p>
            </div>
          </div>
        </details>
      </div>
      </div>
    </section>

    <!-- ═════════ ZONE STRIP (navigation + progression) ═════════ -->
    <div v-show="view === 'controle'" class="ctrl-pane">
    <nav class="strip no-print" aria-label="Zones de contrôle">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        :class="['strip-tab', { active: activeTab === tab.id, complete: progressOf(tab.id).pct === 100 }]"
        :title="`${tab.label} · ${tab.owner}`"
        :aria-current="activeTab === tab.id ? 'page' : undefined"
        @click="activeTab = tab.id"
      >
        <i :class="progressOf(tab.id).pct === 100 ? 'fas fa-circle-check' : tab.icon"></i>
        <span class="st-label">{{ tab.label }}</span>
        <span class="st-count">{{ progressOf(tab.id).done }}/{{ progressOf(tab.id).total }}</span>
        <span class="st-bar"><span :style="{ width: progressOf(tab.id).pct + '%' }"></span></span>
      </button>
    </nav>

    <!-- ═════════ SECTION HEAD ═════════ -->
    <div class="section-head">
      <span class="sh-icon"><i :class="current.icon"></i></span>
      <div class="sh-text">
        <h2>{{ current.title }}</h2>
        <p>{{ activeProgress.done }} sur {{ activeProgress.total }} points renseignés</p>
      </div>
      <span class="sh-owner">
        <i class="fas fa-user-check"></i>
        Assigné à <strong>{{ current.owner }}</strong>
      </span>
      <button
        v-if="activeTab === 'housekeeping'"
        class="btn btn-outline sh-action no-print"
        type="button"
        @click="toggleHousekeepingAll"
      >
        <i :class="housekeepingAllDone ? 'fas fa-square-minus' : 'fas fa-check-double'"></i>
        {{ housekeepingAllDone ? 'Tout décocher' : 'Tout cocher' }}
      </button>
      <div
        class="sh-progress"
        :class="{ full: activeProgress.pct === 100 }"
        :style="{ '--pct': activeProgress.pct }"
        :aria-label="`${activeProgress.pct}% complété`"
      >
        <span>{{ activeProgress.pct }}%</span>
      </div>
    </div>

    <!-- ═════════ HOUSEKEEPING : CHAMBRES ═════════ -->
    <section v-if="activeTab === 'housekeeping'" class="block">
      <h3 class="block-title">Chambres</h3>
      <div class="rooms">
        <article v-for="room in hkRooms" :key="room.number" class="panel room" :class="hkRoomStatus(room)">
          <header>
            <span class="room-number">{{ room.number }}</span>
            <span :class="['chip', hkRoomStatus(room)]">
              <i :class="hkRoomStatusIcon(room)"></i> {{ hkRoomStatusLabel(room) }}
            </span>
          </header>

          <div class="room-progress">
            <div class="room-ring" :style="{ '--pct': roomPct(room) }">
              <span>{{ roomPct(room) }}%</span>
            </div>
            <div class="room-progress-copy">
              <strong>{{ roomDone(room) }}<span>/{{ hkRoomItems.length }}</span></strong>
              <small>points validés</small>
            </div>
            <button
              class="room-all no-print"
              type="button"
              :title="roomAllDone(room) ? 'Tout décocher' : 'Tout cocher'"
              @click="toggleRoom(room)"
            >
              <i :class="roomAllDone(room) ? 'fas fa-square-minus' : 'fas fa-check-double'"></i>
            </button>
          </div>

          <label v-for="item in hkRoomItems" :key="item" :class="['tick', { done: room.checks[item] }]">
            <input v-model="room.checks[item]" type="checkbox" />
            <span class="box"><i class="fas fa-check"></i></span>
            <span class="tick-label">{{ item }}</span>
          </label>
        </article>
      </div>
    </section>

    <!-- ═════════ CHECKLISTS (toutes les zones à cases) ═════════ -->
    <section v-if="current.groups" class="block">
      <h3 v-if="activeTab === 'housekeeping'" class="block-title">Parties communes</h3>
      <div v-if="activeTab === 'housekeeping'" class="space-manager no-print">
        <div class="panel space-add">
          <label class="field grow">
            <span><i class="fas fa-map-location-dot"></i> Ajouter un espace extérieur</span>
            <input
              v-model="newSpaceName"
              class="input"
              type="text"
              placeholder="Ex. Terrasse jardin"
              @keyup.enter="addSpace"
            />
          </label>
          <button class="btn btn-brass" type="button" @click="addSpace">
            <i class="fas fa-plus"></i> Ajouter
          </button>
        </div>
        <div v-if="customSpaces.length" class="space-chips">
          <span v-for="space in customSpaces" :key="space" class="space-chip">
            {{ space }}
            <button type="button" :aria-label="`Retirer ${space}`" @click="removeSpace(space)">
              <i class="fas fa-xmark"></i>
            </button>
          </span>
        </div>
      </div>
      <div class="groups">
        <article v-for="[gk, gt] in current.groups" :key="gk" class="panel group">
          <header>
            <h4>{{ gt }}</h4>
            <span class="g-count">{{ groupDone(activeTab, gk) }}/{{ checklists[activeTab][gk].length }}</span>
            <button class="g-all no-print" type="button" @click="setGroup(activeTab, gk)">
              <i :class="groupDone(activeTab, gk) === checklists[activeTab][gk].length ? 'fas fa-square-minus' : 'fas fa-check-double'"></i>
              {{ groupDone(activeTab, gk) === checklists[activeTab][gk].length ? 'Tout décocher' : 'Tout cocher' }}
            </button>
          </header>
          <div class="mini-track"><span :style="{ width: groupPct(activeTab, gk) + '%' }"></span></div>
          <button
            v-for="(item, idx) in checklists[activeTab][gk]"
            :key="idx"
            type="button"
            :class="['tick', { done: item.done }]"
            :aria-pressed="item.done"
            @click="item.done = !item.done"
          >
            <span class="box"><i class="fas fa-check"></i></span>
            <span class="tick-label">{{ item.label }}</span>
          </button>
        </article>
      </div>
    </section>

    <!-- ═════════ QUALITÉ ═════════ -->
    <template v-if="activeTab === 'qualite'">
      <section class="block">
        <h3 class="block-title">Contrôle qualité journalier</h3>
        <div class="rows">
          <div v-for="zone in qualiteZones" :key="zone.key" class="panel row" :class="qualiteForm[zone.key].etat">
            <span class="row-zone">{{ zone.label }}</span>
            <div class="seg">
              <label :class="['seg-opt ok', { on: qualiteForm[zone.key].etat === 'ok' }]">
                <input type="radio" :name="`zone_${zone.key}`" value="ok" v-model="qualiteForm[zone.key].etat" />
                <i class="fas fa-circle-check"></i> OK
              </label>
              <label :class="['seg-opt nok', { on: qualiteForm[zone.key].etat === 'nok' }]">
                <input type="radio" :name="`zone_${zone.key}`" value="nok" v-model="qualiteForm[zone.key].etat" />
                <i class="fas fa-circle-xmark"></i> Non OK
              </label>
            </div>
            <input type="text" v-model="qualiteForm[zone.key].obs" class="input" placeholder="Observations" />
          </div>
        </div>

        <div class="panel pills-bar">
          <strong>Appréciation globale</strong>
          <div class="pills">
            <label v-for="lvl in appreciations" :key="lvl.value" :class="['pill', lvl.cls, { on: qualiteGlobal === lvl.value }]">
              <input type="radio" :value="lvl.value" v-model="qualiteGlobal" />
              <i :class="lvl.icon"></i> {{ lvl.label }}
            </label>
          </div>
        </div>
      </section>

      <section class="block">
        <h3 class="block-title">Contrôle de propreté détaillé</h3>
        <div class="prop-grid">
          <div v-for="zone in propreteZones" :key="zone" :class="['panel prop', propreteForm[zone]]">
            <span class="prop-zone">{{ zone }}</span>
            <div class="seg small">
              <label :class="['seg-opt ok', { on: propreteForm[zone] === 'conforme' }]">
                <input type="radio" :name="`prp_${zone}`" value="conforme" v-model="propreteForm[zone]" />
                Conforme
              </label>
              <label :class="['seg-opt nok', { on: propreteForm[zone] === 'non_conforme' }]">
                <input type="radio" :name="`prp_${zone}`" value="non_conforme" v-model="propreteForm[zone]" />
                Non conforme
              </label>
            </div>
          </div>
        </div>
      </section>
    </template>

    <!-- ═════════ SATISFACTION ═════════ -->
    <section v-if="activeTab === 'satisfaction'" class="block">
      <div class="panel form-card">
        <div class="form-row">
          <strong>Note du client</strong>
          <div class="pills big">
            <label v-for="lvl in satisfactionLevels" :key="lvl.value" :class="['pill', lvl.cls, { on: satForm.note === lvl.value }]">
              <input type="radio" :value="lvl.value" v-model="satForm.note" />
              <i :class="lvl.icon"></i> {{ lvl.label }}
            </label>
          </div>
        </div>
        <label class="form-row">
          <strong>Service reçu</strong>
          <input type="text" v-model="satForm.service" class="input" placeholder="Décrivez le service reçu" />
        </label>
        <label class="form-row">
          <strong>Remarques du client</strong>
          <textarea v-model="satForm.remarques" class="input" rows="3" placeholder="Remarques éventuelles"></textarea>
        </label>
        <label class="form-row">
          <strong>Responsable</strong>
          <input type="text" v-model="satForm.responsable" class="input" placeholder="Nom du responsable" />
        </label>
      </div>
    </section>

    <!-- ═════════ RAPPORT ═════════ -->
    <section v-if="activeTab === 'rapport'" class="block">
      <div class="figures">
        <label v-for="f in rapportFields" :key="f.key" class="panel figure">
          <span class="fig-icon"><i :class="f.icon"></i></span>
          <input type="number" v-model="rapportForm[f.key]" class="fig-input" min="0" :max="f.max" placeholder="0" />
          <span class="fig-label">{{ f.label }}</span>
        </label>
      </div>
      <div class="panel form-card">
        <div class="form-row">
          <strong>Situation globale</strong>
          <div class="pills">
            <label v-for="sit in situations" :key="sit.value" :class="['pill', sit.cls, { on: rapportForm.situation === sit.value }]">
              <input type="radio" :value="sit.value" v-model="rapportForm.situation" />
              <i :class="sit.icon"></i> {{ sit.label }}
            </label>
          </div>
        </div>
        <label class="form-row">
          <strong>Décisions prises</strong>
          <textarea v-model="rapportForm.decisions" class="input" rows="4" placeholder="Décisions et actions à mener"></textarea>
        </label>
      </div>
    </section>

    </div>

    <!-- ═════════ FICHE IMPRIMABLE (invisible à l'écran) ═════════ -->
    <ControlePrint :data="printData" />

  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { api } from '~/composables/useApi'
import { notify } from '~/composables/useNotification'
import { useUser } from '~/composables/useUser'

definePageMeta({ layout: 'admin' })

// ─── Meta ────────────────────────────────────────────────────────────────────
const today = new Date().toISOString().slice(0, 10)
const form = reactive({ date: today, controleur: '', session: 'journee' })
const saving = ref(false)
const currentUser = ref({})
const controleurName = computed(() => (
  `${currentUser.value.first_name || ''} ${currentUser.value.last_name || ''}`.trim() ||
  currentUser.value.full_name ||
  currentUser.value.username ||
  currentUser.value.email ||
  'Utilisateur connecté'
))
const controleurInitials = computed(() => {
  const parts = controleurName.value.split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  return parts.slice(0, 2).map(part => part[0]).join('').toUpperCase()
})
const historyFilters = reactive({ date: '', controleur: '' })
const historyRecords = ref([])
const loadingHistory = ref(false)

const fetchHistory = async () => {
  if (loadingHistory.value) return
  loadingHistory.value = true
  try {
    const { data } = await api.get('controles/', {
      params: {
        ...(historyFilters.date ? { date: historyFilters.date } : {}),
        ...(historyFilters.controleur.trim() ? { controleur: historyFilters.controleur.trim() } : {}),
      },
    })
    historyRecords.value = Array.isArray(data) ? data : (data.results || [])
  } catch (error) {
    notify(error?.response?.data?.detail || 'Impossible de charger l’historique des contrôles', 'danger')
  } finally {
    loadingHistory.value = false
  }
}

const clearHistoryFilters = () => {
  historyFilters.date = ''
  historyFilters.controleur = ''
  fetchHistory()
}

const sessionLabel = (session) => ({
  matin: 'Matin',
  apres_midi: 'Après-midi',
  soir: 'Soir',
  journee: 'Journée complète',
})[session] || session || '—'
const sectionLabel = (section) => tabs.find(tab => tab.id === section)?.label || section

// ─── Onglets ─────────────────────────────────────────────────────────────────
const tabs = [
  { id: 'salle', label: 'Événements', icon: 'fas fa-champagne-glasses', owner: 'Events Manager', title: "Événements et salle de réception",
    groups: [['avant', 'Avant événement'], ['pendant', 'Pendant événement'], ['apres', 'Après événement']] },
  { id: 'reception', label: 'Réception', icon: 'fas fa-concierge-bell', owner: 'Réceptionniste', title: 'Réception',
    groups: [['ouverture', 'Ouverture'], ['accueil', 'Accueil client'], ['journee', 'Durant la journée'], ['fermeture', 'Fermeture']] },
  { id: 'housekeeping', label: 'Housekeeping', icon: 'fas fa-broom', owner: 'Équipe housekeeping', title: 'Housekeeping et propreté',
    groups: [['communs', 'Espaces communs'], ['controle_final', 'Contrôle final']] },
  { id: 'cuisine', label: 'Cuisine', icon: 'fas fa-utensils', owner: 'Cuisine', title: 'Cuisine et restauration',
    groups: [['avant', 'Avant service'], ['pendant', 'Pendant service'], ['apres', 'Après service']] },
  { id: 'securite', label: 'Sécurité', icon: 'fas fa-shield-halved', owner: 'Sécurité', title: 'Sécurité',
    groups: [['surveillance', 'Surveillance'], ['incidents', 'Incidents']] },
  { id: 'gerant', label: 'Gérant', icon: 'fas fa-user-tie', owner: 'Gérant', title: 'Gérant, contrôle quotidien',
    groups: [['daily', 'Points à valider']] },
  { id: 'qualite', label: 'Qualité', icon: 'fas fa-clipboard-check', owner: 'Gérant · Qualité', title: 'Fiches qualité et propreté' },
  { id: 'satisfaction', label: 'Satisfaction', icon: 'fas fa-face-smile', owner: 'Réception', title: 'Satisfaction client' },
  { id: 'rapport', label: 'Rapport', icon: 'fas fa-file-lines', owner: 'Gérant', title: 'Rapport journalier de gestion' },
]
const activeTab = ref('salle')
const view = ref('controle')
const current = computed(() => tabs.find(t => t.id === activeTab.value) || tabs[0])

// ─── Checklists ──────────────────────────────────────────────────────────────
const L = (labels) => labels.map(label => ({ label, done: false }))

const checklists = reactive({
  salle: {
    avant:   L(['Toilettes nettoyées', 'Sonorisation testée', 'Chaises propres', 'Tables installées', 'Décoration prête', 'Boissons disponibles']),
    pendant: L(['Accueil organisé', 'Personnel présent et au service des clients', 'Porte Jardin fermée', 'Suivi du déroulement', 'Ronde de nettoyage Toilettes']),
    apres:   L(['Nettoyage complet', 'Inventaire matériel', 'Inventaire boissons', "Rapport d'événement"]),
  },
  reception: {
    ouverture: L(['Poste propre et organisé', 'Registre de réservation à jour', 'Téléphone fonctionnel', 'Clés disponibles']),
    accueil:   L(['Sourire et salutation systématique', 'Vérification réservation', 'Enregistrement client complet', 'Explication claire des services']),
    journee:   L(['Réservations mises à jour', 'Réponse rapide aux appels', 'Demandes clients traitées']),
    fermeture: L(['Caisse équilibrée', 'Registre mis à jour', 'Rapport journalier transmis']),
  },
  housekeeping: {
    communs: L([
      'Cuisine nettoyée', 'Couloirs étage nettoyés', 'Escaliers nettoyés',
      'Petite salle VIP BIMBO VIP Residence Hall impeccable',
      'Couloirs Rez-de-chaussée nettoyés', 'Cour Hôtel propre', 'Espace linge propre',
      'Nettoyage linge', 'Grande cour propre',
      'Grande Salle LaGombo Conference Hall impeccable',
      'Jardin Matrona Garden propre', 'Parking Extérieur propre',
      "Petite salle Back'Lea Conference Hall propre",
      'Balcon Portail', 'Ruelle en terre',
    ]),
    controle_final: L(['Aucune trace de déchet visible', 'Aucun oubli', 'Vérification par superviseur']),
  },
  cuisine: {
    avant:   L(['Mains lavées', 'Plan de travail propre', 'Ingrédients disponibles', 'Tenue propre']),
    pendant: L(['Respect hygiène', 'Cuisson correcte', 'Présentation soignée', 'Rapidité du service']),
    apres:   L(['Cuisine nettoyée', 'Déchets évacués', 'Stock mis à jour']),
  },
  securite: {
    surveillance: L(['Accès contrôlé', 'Ronde effectuée', 'Parking sécurisé']),
    incidents:    L(['Intervention rapide', 'Gérant informé', 'Rapport rédigé']),
  },
  gerant: {
    daily: L([
      'Inspection générale faite', 'Personnel présent et discipliné',
      'Réservations vérifiées', 'Propreté validée', 'Cuisine contrôlée',
      'Événements suivis', 'Caisse vérifiée', 'Clients satisfaits',
    ]),
  },
})

const groupDone = (sec, g) => checklists[sec][g].filter(i => i.done).length
const groupPct = (sec, g) => Math.round(groupDone(sec, g) / checklists[sec][g].length * 100)
const setGroup = (sec, g) => {
  const all = groupDone(sec, g) === checklists[sec][g].length
  checklists[sec][g].forEach(i => { i.done = !all })
}

// ─── Housekeeping : chambres ─────────────────────────────────────────────────
const hkRoomItems = [
  'Lit bien fait (draps propres)', 'Sol propre', 'Salle de bain désinfectée', 'Odeur agréable',
  'Poubelles vidées', 'Meubles et appareils nettoyés', 'Vitres et Murs nettoyés',
]
const hkRooms = reactive(
  ['100', '101', '102', '103', '104', '200', '201', '202', '203', '204', 'VIP1', 'VIP2'].map(n => ({
    number: n,
    checks: Object.fromEntries(hkRoomItems.map(i => [i, false])),
  }))
)
const roomDone = (room) => Object.values(room.checks).filter(Boolean).length
const roomPct = (room) => Math.round(roomDone(room) / hkRoomItems.length * 100)
const hkRoomStatus = (room) => {
  const d = roomDone(room)
  return d === 0 ? 'pending' : d === hkRoomItems.length ? 'done' : 'partial'
}
const hkRoomStatusLabel = (room) => ({ done: 'Terminée', partial: 'En cours', pending: 'À faire' })[hkRoomStatus(room)]
const hkRoomStatusIcon = (room) => ({ done: 'fas fa-circle-check', partial: 'fas fa-spinner', pending: 'far fa-circle' })[hkRoomStatus(room)]

const roomAllDone = (room) => hkRoomItems.every(i => room.checks[i])
const toggleRoom = (room) => {
  const next = !roomAllDone(room)
  hkRoomItems.forEach(i => { room.checks[i] = next })
}

const housekeepingTotals = computed(() => {
  const roomsTotal = hkRooms.length * hkRoomItems.length
  const roomsDone = hkRooms.reduce((sum, room) => sum + roomDone(room), 0)
  const lists = Object.values(checklists.housekeeping)
  const listsTotal = lists.reduce((sum, group) => sum + group.length, 0)
  const listsDone = lists.reduce((sum, group) => sum + group.filter(i => i.done).length, 0)
  return { total: roomsTotal + listsTotal, done: roomsDone + listsDone }
})
const housekeepingAllDone = computed(() => (
  housekeepingTotals.value.total > 0 && housekeepingTotals.value.done === housekeepingTotals.value.total
))
const toggleHousekeepingAll = () => {
  const next = !housekeepingAllDone.value
  hkRooms.forEach(room => hkRoomItems.forEach(i => { room.checks[i] = next }))
  Object.values(checklists.housekeeping).forEach(group => group.forEach(i => { i.done = next }))
}

// ─── Qualité ─────────────────────────────────────────────────────────────────
const qualiteZones = [
  { key: 'reception',   label: 'Réception' },
  { key: 'chambres',    label: 'Chambres' },
  { key: 'sanitaires',  label: 'Sanitaires' },
  { key: 'cuisine',     label: 'Cuisine' },
  { key: 'salle_recep', label: 'Salle réception' },
  { key: 'exterieurs',  label: 'Extérieurs' },
]
const qualiteForm = reactive(Object.fromEntries(qualiteZones.map(z => [z.key, { etat: '', obs: '' }])))
const qualiteGlobal = ref('')
const appreciations = [
  { value: 'excellent',    label: 'Excellent',    cls: 'excellent',    icon: 'fas fa-circle-check' },
  { value: 'bon',          label: 'Bon',          cls: 'bon',          icon: 'fas fa-thumbs-up' },
  { value: 'ameliorer',    label: 'À améliorer',  cls: 'ameliorer',    icon: 'fas fa-triangle-exclamation' },
  { value: 'inacceptable', label: 'Inacceptable', cls: 'inacceptable', icon: 'fas fa-ban' },
]

const propreteZones = reactive([
  'Grande salle', 'Petite salle', 'Petite Salle VIP',
  'Toilettes Hommes grande salle', 'Toilettes Femmes grande salle',
  'Toilette Hommes petite salle', 'Toilette Femmes petite salle',
  'Cour devant les Chambres en étage', 'Escalier droit', 'Escalier gauche',
  'Corridor étage', 'Corridor Rez-de-chaussée', 'Cour devant grande salle',
  'Parking extérieur', 'Balcon Portail', 'Ruelle en terre', 'Réception', 'Cuisine', 'Restaurant', 'Veranda Restaurant',
  'Corridor chambres arrières', 'Escalier arrière', 'Toilette visiteurs VIP',
  'Corridors résidence', 'Espace Linge', 'Toilettes arrières', 'Corridor cuisine',
])
const propreteForm = reactive(Object.fromEntries(propreteZones.map(z => [z, ''])))

// ─── Espaces extérieurs personnalisés ────────────────────────────────────────
const CUSTOM_SPACES_KEY = 'labertha:controle:extra-spaces'
const customSpaces = ref([])
const newSpaceName = ref('')

const persistCustomSpaces = () => {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(CUSTOM_SPACES_KEY, JSON.stringify(customSpaces.value))
}

const registerSpace = (name) => {
  if (!checklists.housekeeping.communs.some(i => i.label.toLowerCase() === name.toLowerCase())) {
    checklists.housekeeping.communs.push({ label: name, done: false })
  }
  if (!propreteZones.includes(name)) {
    propreteZones.push(name)
    propreteForm[name] = ''
  }
  if (!customSpaces.value.includes(name)) customSpaces.value.push(name)
}

const addSpace = () => {
  const name = newSpaceName.value.trim().replace(/\s+/g, ' ')
  if (!name) return
  if (customSpaces.value.some(s => s.toLowerCase() === name.toLowerCase()) ||
      checklists.housekeeping.communs.some(i => i.label.toLowerCase() === name.toLowerCase())) {
    notify('Cet espace existe déjà dans la liste', 'warning')
    return
  }
  registerSpace(name)
  newSpaceName.value = ''
  persistCustomSpaces()
  notify(`Espace « ${name} » ajouté`, 'success')
}

const removeSpace = (name) => {
  customSpaces.value = customSpaces.value.filter(s => s !== name)
  const checkIndex = checklists.housekeeping.communs.findIndex(i => i.label === name)
  if (checkIndex >= 0) checklists.housekeeping.communs.splice(checkIndex, 1)
  const zoneIndex = propreteZones.indexOf(name)
  if (zoneIndex >= 0) propreteZones.splice(zoneIndex, 1)
  delete propreteForm[name]
  persistCustomSpaces()
}

const restoreCustomSpaces = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(CUSTOM_SPACES_KEY) || '[]')
    if (!Array.isArray(saved)) return
    saved.forEach(value => {
      const name = String(value || '').trim()
      if (name) registerSpace(name)
    })
  } catch {
    // ignore malformed storage
  }
}

// ─── Satisfaction ────────────────────────────────────────────────────────────
const satisfactionLevels = [
  { value: 'tres_satisfait', label: 'Très satisfait', cls: 'excellent',    icon: 'fas fa-face-grin-stars' },
  { value: 'satisfait',      label: 'Satisfait',      cls: 'bon',          icon: 'fas fa-face-smile' },
  { value: 'moyen',          label: 'Moyen',          cls: 'ameliorer',    icon: 'fas fa-face-meh' },
  { value: 'insatisfait',    label: 'Insatisfait',    cls: 'inacceptable', icon: 'fas fa-face-frown' },
]
const satForm = reactive({ note: '', service: '', remarques: '', responsable: '' })

// ─── Rapport ─────────────────────────────────────────────────────────────────
const situations = [
  { value: 'bonne',    label: 'Bonne',    cls: 'excellent',    icon: 'fas fa-circle-check' },
  { value: 'moyenne',  label: 'Moyenne',  cls: 'ameliorer',    icon: 'fas fa-circle-half-stroke' },
  { value: 'critique', label: 'Critique', cls: 'inacceptable', icon: 'fas fa-circle-exclamation' },
]
const rapportFields = [
  { key: 'nb_clients',      label: 'Clients',            icon: 'fas fa-users' },
  { key: 'taux_occupation', label: "Taux d'occupation %", icon: 'fas fa-bed', max: 100 },
  { key: 'evenements',      label: 'Événements',         icon: 'fas fa-champagne-glasses' },
  { key: 'incidents',       label: 'Incidents',          icon: 'fas fa-triangle-exclamation' },
]
const emptyRapport = () => ({ nb_clients: '', taux_occupation: '', evenements: '', incidents: '', situation: '', decisions: '' })
const rapportForm = reactive(emptyRapport())

// ─── Progression ─────────────────────────────────────────────────────────────
const progressOf = (id) => {
  let total = 0, done = 0
  if (checklists[id]) {
    Object.values(checklists[id]).forEach(g => { total += g.length; done += g.filter(i => i.done).length })
  }
  if (id === 'housekeeping') {
    total += hkRooms.length * hkRoomItems.length
    done += hkRooms.reduce((s, r) => s + roomDone(r), 0)
  } else if (id === 'qualite') {
    total = qualiteZones.length + propreteZones.length
    done = qualiteZones.filter(z => qualiteForm[z.key].etat).length + propreteZones.filter(z => propreteForm[z]).length
  } else if (id === 'satisfaction') {
    total = 4
    done = [satForm.note, satForm.service, satForm.remarques, satForm.responsable].filter(Boolean).length
  } else if (id === 'rapport') {
    total = 6
    done = Object.values(rapportForm).filter(v => v !== '' && v !== null && v !== undefined).length
  }
  return { total, done, pct: total ? Math.round(done / total * 100) : 0 }
}
const activeProgress = computed(() => progressOf(activeTab.value))

// Totaux globaux : checklists + chambres (comme avant)
const checklistTabs = tabs.filter(t => t.groups).map(t => t.id)
const totalChecklists = computed(() => checklistTabs.reduce((s, id) => s + progressOf(id).total, 0))
const totalDone = computed(() => checklistTabs.reduce((s, id) => s + progressOf(id).done, 0))
const totalPending = computed(() => totalChecklists.value - totalDone.value)
const globalPct = computed(() => totalChecklists.value ? Math.round(totalDone.value / totalChecklists.value * 100) : 0)
const GAUGE_CIRCUMFERENCE = 2 * Math.PI * 52
const gaugeDash = computed(() => {
  const filled = (globalPct.value / 100) * GAUGE_CIRCUMFERENCE
  return `${filled.toFixed(2)} ${GAUGE_CIRCUMFERENCE.toFixed(2)}`
})

// ─── Données pour la fiche imprimable (components/ControlePrint.vue) ─────────
const printData = computed(() => ({
  form,
  controleur: controleurName.value,
  tabs,
  progressOf,
  checklists,
  hkRooms,
  hkRoomItems,
  qualiteZones,
  qualiteForm,
  qualiteGlobal: qualiteGlobal.value,
  appreciations,
  propreteZones,
  propreteForm,
  satForm,
  satisfactionLevels,
  situations,
  rapportFields,
  rapportForm,
  totals: { done: totalDone.value, total: totalChecklists.value },
}))

// ─── Réinitialiser / Enregistrer / Imprimer ──────────────────────────────────
const resetAll = () => {
  if (!confirm('Réinitialiser tous les champs de cette session ?')) return
  Object.values(checklists).forEach(sec => Object.values(sec).forEach(g => g.forEach(i => { i.done = false })))
  hkRooms.forEach(room => hkRoomItems.forEach(i => { room.checks[i] = false }))
  qualiteZones.forEach(z => { qualiteForm[z.key] = { etat: '', obs: '' } })
  propreteZones.forEach(z => { propreteForm[z] = '' })
  qualiteGlobal.value = ''
  Object.assign(satForm, { note: '', service: '', remarques: '', responsable: '' })
  Object.assign(rapportForm, emptyRapport())
}

const saveControle = async () => {
  if (saving.value) return
  if (!form.date) {
    notify('Veuillez renseigner la date du contrôle', 'warning')
    return
  }

  saving.value = true
  try {
    await api.post('controles/', {
      date: form.date,
      controleur: controleurName.value,
      session: form.session,
      data: JSON.parse(JSON.stringify({
        checklists,
        chambres: hkRooms,
        qualite: {
          zones: qualiteForm,
          appreciation: qualiteGlobal.value,
          proprete: propreteForm,
        },
        satisfaction: satForm,
        rapport: rapportForm,
      })),
    })
    notify('Contrôle enregistré avec succès')
    await fetchHistory()
  } catch (error) {
    notify(error?.response?.data?.detail || 'Erreur lors de l’enregistrement du contrôle', 'danger')
  } finally {
    saving.value = false
  }
}

const printPage = () => window.print()

onMounted(() => {
  currentUser.value = useUser().getUser()
  form.controleur = controleurName.value
  restoreCustomSpaces()
  fetchHistory()
})
</script>

<style scoped>
/* ───────── Tokens : branchés sur le thème global (--white, --gray-*) clair / sombre ───────── */
.ctrl {
  --ink: #0b1220;
  --ink-2: #1e293b;
  --brass: #d4af37;
  --brass-soft: rgba(212, 175, 55, 0.16);
  --brass-ink: #8a6414;
  --ok: #15803d;
  --warn: #b45309;
  --bad: #b91c1c;
  --info: #1d4ed8;
  --surface: var(--white, #ffffff);
  --line: var(--gray-200, #e2e8f0);
  --fg: var(--gray-800, #1e293b);
  --muted: var(--gray-500, #64748b);
  --edge: var(--gray-400, #94a3b8);
  --hover: color-mix(in srgb, var(--gray-500, #64748b) 13%, transparent);

  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  color: var(--fg);
}
.ctrl :is(button, input, select, textarea) { font-family: inherit; }
.ctrl :is(button, .tick, .seg-opt, .pill, .strip-tab):focus-visible,
.ctrl .input:focus-visible { outline: 2px solid var(--brass); outline-offset: 2px; }

/* Mode sombre : html[data-admin-theme="dark"] (voir main.css) */
:global(html[data-admin-theme="dark"]) .ctrl {
  --ink: #020617;
  --ink-2: #e2c268;
  --brass: #e0a63c;
  --brass-soft: rgba(224, 166, 60, 0.16);
  --brass-ink: #f4d03f;
  --ok: #34d399;
  --warn: #fbbf24;
  --bad: #f87171;
  --info: #60a5fa;
}
:global(html[data-admin-theme="dark"]) .ctrl .hero { border: 1px solid rgba(255, 255, 255, 0.08); }
:global(html[data-admin-theme="dark"]) .ctrl .seg-opt.on,
:global(html[data-admin-theme="dark"]) .ctrl .tick.done .box { color: #0b1220; }

/* Titres : on neutralise le style global des h1–h6 (orange, très grand) */
.ctrl :is(h1, h2, h3, h4) { margin: 0; line-height: 1.25; color: var(--fg); font-family: var(--font-sans, inherit); }
.ctrl :is(h1, h2) { font-family: var(--font-serif, Georgia, serif); }

.panel {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 16px;
  box-shadow: 0 12px 28px -26px rgba(18, 48, 45, 0.5);
}

/* ───────── Boutons ───────── */
.btn {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 0.6rem 1.05rem; border-radius: 10px; border: 1px solid transparent;
  font-size: 0.875rem; font-weight: 600; cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
}
.btn-brass { background: var(--brass); color: #1b1305; }
.btn-brass:hover { background: #e3bd52; }
.btn-ghost { background: transparent; color: #e6efec; border-color: rgba(255, 255, 255, 0.25); }
.btn-ghost:hover { background: rgba(255, 255, 255, 0.1); }
.btn-outline { background: transparent; color: var(--fg); border-color: var(--line); }
.btn-outline:hover { background: var(--hover); border-color: var(--edge); }
.btn:disabled { opacity: 0.55; cursor: not-allowed; transform: none; box-shadow: none; }
.sh-action { padding: 0.42rem 0.85rem; border-radius: 999px; font-size: 0.78rem; font-weight: 700; }

/* ───────── En-tête ───────── */
.hero {
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #0b1220 0%, #111827 45%, #1f2937 100%);
  color: #f3f7f5;
  border: 1px solid #1e293b;
  border-radius: 24px;
  padding: 1.7rem 1.9rem 1.6rem;
  display: flex; flex-direction: column; gap: 1.5rem;
  box-shadow: 0 5px 0 0 #1e293b, 0 24px 48px rgba(2, 6, 23, 0.35);
}
.hero-glow {
  position: absolute; top: -190px; right: -120px; width: 460px; height: 460px;
  border-radius: 50%; pointer-events: none;
  background: radial-gradient(circle, rgba(212, 175, 55, 0.26), transparent 68%);
}
.hero-grid {
  position: absolute; inset: 0; pointer-events: none;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.04) 1px, transparent 1px);
  background-size: 46px 46px;
  -webkit-mask-image: radial-gradient(ellipse at 72% 0%, #000 18%, transparent 72%);
  mask-image: radial-gradient(ellipse at 72% 0%, #000 18%, transparent 72%);
}
.hero-top, .hero-progress { position: relative; z-index: 1; }
.hero-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap; }
.hero-title { display: flex; align-items: flex-start; gap: 1rem; }
.hero-eyebrow {
  display: inline-flex; align-items: center; gap: 0.45rem;
  font-size: 0.62rem; font-weight: 800; letter-spacing: 0.22em; text-transform: uppercase;
  color: #d4af37; margin-bottom: 0.4rem;
}
.hero-badge {
  width: 52px; height: 52px; border-radius: 16px; flex-shrink: 0;
  display: grid; place-items: center; font-size: 1.25rem;
  background: rgba(212, 175, 55, 0.14); color: #f4d03f; border: 1px solid rgba(212, 175, 55, 0.4);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12);
}
.hero h1 {
  margin: 0; color: #fefce8; font-family: var(--font-serif, Georgia, serif);
  font-size: clamp(1.6rem, 2.4vw, 2.05rem); font-weight: 700; letter-spacing: -0.02em; line-height: 1.1;
}
.hero p { margin: 6px 0 0; font-size: 0.88rem; color: #94a3b8; }
.hero-actions { display: flex; gap: 0.55rem; flex-wrap: wrap; }
.hero-actions .btn { border-radius: 999px; padding: 0.58rem 1.05rem; }

.hero-progress { display: flex; align-items: center; gap: clamp(1.2rem, 3vw, 2.4rem); flex-wrap: wrap; }
.hero-gauge { position: relative; width: 112px; height: 112px; flex-shrink: 0; }
.hero-gauge svg { width: 100%; height: 100%; transform: rotate(-90deg); }
.hero-gauge circle { fill: none; stroke-width: 7; }
.gauge-track { stroke: rgba(255, 255, 255, 0.1); }
.gauge-fill { stroke: #f4d03f; stroke-linecap: round; filter: drop-shadow(0 0 7px rgba(244, 208, 63, 0.35)); transition: stroke-dasharray 0.6s ease; }
.hero-gauge-label { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 0.1rem; text-align: center; }
.hero-gauge-label strong { font-size: 1.3rem; font-weight: 800; color: #fefce8; font-variant-numeric: tabular-nums; line-height: 1; }
.hero-gauge-label small { font-size: 0.5rem; font-weight: 800; letter-spacing: 0.18em; text-transform: uppercase; color: #94a3b8; }
.hero-progress-main { flex: 1; min-width: 260px; display: grid; gap: 0.9rem; }
.hp-figures { display: flex; gap: 0.55rem; flex-wrap: wrap; }
.hp-figures div {
  display: grid; gap: 0.1rem; min-width: 108px;
  padding: 0.55rem 0.85rem; border-radius: 12px;
  background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.08);
}
.hp-figures strong { font-size: 1.2rem; font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; color: #fefce8; }
.hp-figures span { font-size: 0.6rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #94a3b8; }
.hp-bar { display: flex; align-items: center; gap: 0.8rem; }
.hp-bar b { font-size: 0.8rem; min-width: 2.4rem; text-align: right; font-variant-numeric: tabular-nums; color: #f4d03f; }
.hp-track { flex: 1; height: 6px; border-radius: 99px; background: rgba(255, 255, 255, 0.12); overflow: hidden; }
.hp-fill { height: 100%; border-radius: 99px; background: linear-gradient(90deg, #d4af37, #f4d03f); transition: width 0.4s ease; }

/* ───────── Vues : contrôle / historique ───────── */
.view-tabs {
  display: inline-flex; gap: 4px; padding: 5px; width: fit-content;
  background: var(--surface); border: 1px solid var(--line); border-radius: 999px;
  box-shadow: 0 10px 24px -22px rgba(2, 6, 23, 0.45);
}
.view-tab {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 0.6rem 1.2rem; border: 0; border-radius: 999px; background: transparent;
  color: var(--muted); font-size: 0.85rem; font-weight: 700; cursor: pointer;
  transition: background 0.2s, color 0.2s, box-shadow 0.2s;
}
.view-tab i { font-size: 0.8rem; }
.view-tab:hover { background: var(--hover); color: var(--fg); }
.view-tab.active { background: var(--ink); color: #fff; box-shadow: 0 10px 20px -14px rgba(2, 6, 23, 0.6); }
.view-tab.active i { color: #f4d03f; }
.view-tab__count {
  font-size: 0.6rem; font-weight: 800; padding: 0.1rem 0.38rem;
  border-radius: 999px; background: var(--hover); color: var(--muted);
}
.view-tab.active .view-tab__count { background: rgba(255, 255, 255, 0.16); color: #fefce8; }

.ctrl-pane { display: flex; flex-direction: column; gap: 1rem; }

/* ───────── Meta ───────── */
.meta {
  display: flex; align-items: stretch; flex-wrap: wrap; gap: 0;
  padding: 0.5rem; border-radius: 18px;
}
.meta-item {
  display: flex; align-items: center; gap: 0.7rem; flex: 1; min-width: 190px;
  padding: 0.55rem 0.9rem; border-radius: 12px; transition: background 0.15s;
}
.meta-item:hover { background: var(--hover); }
.meta-icon {
  width: 34px; height: 34px; flex-shrink: 0; border-radius: 10px;
  display: grid; place-items: center; background: var(--brass-soft); color: var(--brass-ink); font-size: 0.82rem;
}
.meta-avatar {
  width: 38px; height: 38px; flex-shrink: 0; border-radius: 50%;
  display: grid; place-items: center;
  background: linear-gradient(135deg, #0b1220, #334155);
  color: #f4d03f; font-size: 0.7rem; font-weight: 800; letter-spacing: 0.04em;
}
.meta-copy { display: grid; gap: 0.12rem; min-width: 0; line-height: 1.2; }
.meta-copy small {
  font-size: 0.6rem; font-weight: 800; letter-spacing: 0.14em;
  text-transform: uppercase; color: var(--muted);
}
.meta-copy strong {
  font-size: 0.88rem; font-weight: 700; color: var(--fg);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.meta-input {
  width: 100%; border: 0; padding: 0; background: transparent;
  color: var(--fg); font-size: 0.88rem; font-weight: 600;
}
.meta-input:focus { outline: none; }
.meta-divider { width: 1px; align-self: stretch; margin-block: 0.55rem; background: var(--line); }
@media (max-width: 760px) {
  .meta-divider { display: none; }
}

.field { display: flex; flex-direction: column; gap: 6px; min-width: 180px; }
.field.grow { flex: 1; min-width: 220px; }
.field > span { font-size: 0.8rem; font-weight: 600; color: var(--muted); display: flex; align-items: center; gap: 6px; }
.field > span i { color: var(--ink-2); }
.input {
  width: 100%; box-sizing: border-box; padding: 0.55rem 0.75rem;
  background: var(--surface); color: var(--fg);
  border: 1px solid var(--line); border-radius: 8px; font-size: 0.9rem;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.input:focus { outline: none; border-color: var(--brass-ink); box-shadow: 0 0 0 3px var(--brass-soft); }
textarea.input { resize: vertical; min-height: 4.5rem; }

/* ───────── Historique ───────── */
.history { padding: 1rem 1.25rem; }
.history > summary { list-style: none; cursor: pointer; }
.history > summary::-webkit-details-marker { display: none; }
.history-head { display: flex; justify-content: space-between; align-items: center; gap: 1rem; }
.history-head h2 { font-size: 1.1rem; font-weight: 700; }
.history-head p { margin: 0.25rem 0 0; color: var(--muted); font-size: 0.85rem; }
.history-toggle {
  width: 32px; height: 32px; flex-shrink: 0; border-radius: 50%;
  display: grid; place-items: center; background: var(--hover); color: var(--muted);
  transition: transform 0.2s ease, background 0.2s ease;
}
.history[open] .history-toggle { transform: rotate(180deg); }
.history-body { padding-top: 0.35rem; }
.history-refresh { color: var(--fg); border-color: var(--line); }
.history-filters { display: flex; flex-wrap: wrap; align-items: end; gap: 0.8rem; margin-top: 1rem; }
.history-filters .field { flex: 1; }
.history-filter-actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.history .btn-outline { color: var(--fg); border-color: var(--line); background: transparent; }
.history-empty { margin: 1rem 0 0; color: var(--muted); font-size: 0.9rem; }
.history-list { display: flex; flex-direction: column; gap: 0.5rem; margin-top: 1rem; }
.history-record { border: 1px solid var(--line); border-radius: 10px; overflow: hidden; }
.history-record summary { display: flex; align-items: center; gap: 1rem; padding: 0.8rem 1rem; cursor: pointer; list-style: none; }
.history-record summary::-webkit-details-marker { display: none; }
.history-record summary > span:nth-child(2) { flex: 1; }
.history-record summary > i { color: var(--muted); transition: transform 0.15s; }
.history-record[open] summary > i { transform: rotate(180deg); }
.history-record-date { font-weight: 700; font-variant-numeric: tabular-nums; }
.history-session { color: var(--muted); font-size: 0.85rem; }
.history-details { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 0.9rem; padding: 0.2rem 1rem 1rem; }
.history-section { min-width: 0; padding: 0.75rem; background: var(--hover); border-radius: 9px; }
.history-section h3 { margin-bottom: 0.5rem; font-size: 0.9rem; }
.history-group + .history-group { margin-top: 0.65rem; }
.history-group h4 { margin-bottom: 0.25rem; font-size: 0.82rem; }
.history-section ul { display: grid; gap: 0.25rem; margin: 0; padding: 0; list-style: none; }
.history-section li, .history-section p { margin: 0.2rem 0; font-size: 0.82rem; line-height: 1.4; overflow-wrap: anywhere; }
.history-section li i { width: 1rem; color: var(--muted); }
.history-section li .history-done { color: var(--ok); }

/* ───────── Bande de zones (navigation + progression) ───────── */
.strip {
  position: sticky; top: 0.5rem; z-index: 5;
  display: grid; grid-template-columns: repeat(9, minmax(104px, 1fr)); gap: 6px;
  padding: 6px; border-radius: 16px; overflow-x: auto;
  background: var(--surface); border: 1px solid var(--line);
  box-shadow: 0 6px 20px -12px rgba(18, 48, 45, 0.35);
  scrollbar-width: thin;
}
.strip-tab {
  position: relative; display: grid; grid-template-columns: auto 1fr auto; align-items: center; column-gap: 8px; row-gap: 1px;
  padding: 0.6rem 0.75rem 0.8rem; border: 0; border-radius: 13px; cursor: pointer; text-align: left;
  background: transparent; color: var(--muted); transition: background 0.15s, color 0.15s;
}
.strip-tab > i { grid-row: 1 / 3; font-size: 1.05rem; color: var(--brass-ink); }
.st-label { font-size: 0.85rem; font-weight: 600; color: var(--fg); line-height: 1.2; }
.st-count {
  grid-row: 1 / 3; align-self: center;
  font-size: 0.62rem; font-weight: 800; font-variant-numeric: tabular-nums;
  padding: 0.16rem 0.42rem; border-radius: 999px; background: var(--hover); color: var(--muted);
}
.st-bar { position: absolute; left: 0.75rem; right: 0.75rem; bottom: 0.4rem; height: 3px; border-radius: 99px; background: var(--line); overflow: hidden; }
.st-bar span { display: block; height: 100%; background: linear-gradient(90deg, var(--brass), #f4d03f); transition: width 0.35s ease; }
.strip-tab:hover { background: var(--hover); }
.strip-tab.complete > i { color: var(--ok); }
.strip-tab.complete .st-bar span { background: var(--ok); }
.strip-tab.active { background: var(--ink); color: rgba(255, 255, 255, 0.7); }
.strip-tab.active > i { color: #f4d03f; }
.strip-tab.active .st-label { color: #fff; }
.strip-tab.active .st-count { background: rgba(255, 255, 255, 0.14); color: #fefce8; }
.strip-tab.active .st-bar { background: rgba(255, 255, 255, 0.18); }

/* ───────── Titre de section ───────── */
.section-head {
  display: flex; align-items: center; gap: 0.9rem;
  padding: 0.85rem 1rem; flex-wrap: wrap;
  background: var(--surface); border: 1px solid var(--line); border-radius: 16px;
  box-shadow: 0 12px 28px -26px rgba(18, 48, 45, 0.5);
}
.sh-icon { width: 44px; height: 44px; border-radius: 12px; display: grid; place-items: center; background: var(--brass-soft); color: var(--brass-ink); font-size: 1.05rem; }
.sh-text { flex: 1; min-width: 220px; }
.sh-text h2 { margin: 0; font-family: var(--font-serif, Georgia, serif); font-size: 1.35rem; font-weight: 700; letter-spacing: -0.015em; }
.sh-text p { margin: 2px 0 0; font-size: 0.85rem; color: var(--muted); }
.sh-owner {
  display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.34rem 0.7rem;
  border-radius: 999px; background: var(--brass-soft); color: var(--brass-ink);
  font-size: 0.72rem; font-weight: 600; letter-spacing: 0.02em; white-space: nowrap;
}
.sh-owner strong { font-weight: 800; }
.sh-progress {
  --size: 58px; width: var(--size); height: var(--size); flex-shrink: 0;
  border-radius: 50%; position: relative; display: grid; place-items: center;
  background: conic-gradient(var(--brass) calc(var(--pct) * 1%), var(--line) 0);
}
.sh-progress::before { content: ''; position: absolute; inset: 5px; border-radius: 50%; background: var(--surface); }
.sh-progress span { position: relative; font-size: 0.8rem; font-weight: 800; color: var(--brass-ink); font-variant-numeric: tabular-nums; }
.sh-progress.full { background: conic-gradient(var(--ok) 100%, var(--line) 0); }
.sh-progress.full span { color: var(--ok); }

.block { display: flex; flex-direction: column; gap: 0.75rem; }
.block-title {
  display: flex; align-items: center; gap: 0.55rem;
  margin: 0.4rem 0.25rem 0; font-size: 0.74rem; font-weight: 800;
  letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted);
}
.block-title::before { content: ''; width: 22px; height: 1px; background: var(--brass); }

/* ───────── Espaces extérieurs ───────── */
.space-manager { display: grid; gap: 0.55rem; }
.space-add { display: flex; align-items: flex-end; gap: 0.7rem; padding: 0.85rem; flex-wrap: wrap; }
.space-add .field { min-width: 220px; }
.space-chips { display: flex; flex-wrap: wrap; gap: 0.4rem; }
.space-chip {
  display: inline-flex; align-items: center; gap: 0.45rem; padding: 0.3rem 0.35rem 0.3rem 0.7rem;
  border-radius: 999px; background: var(--brass-soft); color: var(--ink-2);
  font-size: 0.78rem; font-weight: 600;
}
.space-chip button {
  display: inline-grid; place-items: center; width: 20px; height: 20px;
  border: 0; border-radius: 50%; background: transparent; color: inherit; cursor: pointer;
}
.space-chip button:hover { background: var(--hover); }

/* ───────── Cases à cocher ───────── */
.groups { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 0.9rem; align-items: start; }
.group { position: relative; padding: 1rem 1rem 0.7rem; display: flex; flex-direction: column; gap: 2px; overflow: hidden; }
.group::before {
  content: ''; position: absolute; inset: 0 0 auto; height: 3px;
  background: linear-gradient(90deg, var(--brass), color-mix(in srgb, var(--brass) 15%, transparent) 72%);
  opacity: 0.7;
}
.group header { display: flex; align-items: center; gap: 0.6rem; margin-bottom: 0.65rem; }
.group h4 { margin: 0; flex: 1; font-size: 0.98rem; font-weight: 800; letter-spacing: -0.01em; }
.g-count {
  font-size: 0.72rem; font-weight: 700; color: var(--brass-ink); background: var(--brass-soft);
  border-radius: 999px; padding: 0.18rem 0.55rem; font-variant-numeric: tabular-nums;
}
.g-all {
  display: inline-flex; align-items: center; gap: 5px; border: 0; background: var(--brass-soft);
  color: var(--brass-ink); border-radius: 999px; padding: 0.3rem 0.65rem;
  font-size: 0.72rem; font-weight: 700; cursor: pointer;
  transition: background 0.15s, transform 0.15s;
}
.g-all:hover { background: color-mix(in srgb, var(--brass) 24%, transparent); transform: translateY(-1px); }
.mini-track { height: 5px; border-radius: 99px; background: var(--line); overflow: hidden; margin-bottom: 0.6rem; }
.mini-track span {
  display: block; height: 100%; border-radius: inherit;
  background: linear-gradient(90deg, var(--brass), color-mix(in srgb, var(--brass) 55%, #fff));
  transition: width 0.3s ease;
}

.tick {
  display: flex; align-items: center; justify-content: flex-start; gap: 0.7rem; width: 100%;
  padding: 0.55rem 0.55rem; border: 1px solid transparent; border-radius: 10px; background: transparent;
  color: var(--fg); text-align: left; cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
}
.tick:hover { background: var(--hover); border-color: var(--line); }
.tick input { position: absolute; opacity: 0; pointer-events: none; }
.box {
  width: 21px; height: 21px; flex-shrink: 0; border-radius: 6px; border: 1.5px solid var(--edge);
  background: var(--surface);
  display: grid; place-items: center; font-size: 0.65rem; color: transparent;
  transition: background 0.15s, border-color 0.15s, color 0.15s, transform 0.15s, box-shadow 0.15s;
}
.tick.done { background: color-mix(in srgb, var(--ok) 6%, transparent); }
.tick.done .box {
  background: var(--ok); border-color: var(--ok); color: #fff; transform: scale(1.03);
  box-shadow: 0 5px 12px -8px var(--ok);
}
.tick-label { font-size: 0.9rem; line-height: 1.35; }
.tick.done .tick-label {
  color: var(--muted);
  text-decoration: line-through;
  text-decoration-color: color-mix(in srgb, var(--muted) 45%, transparent);
}

/* ───────── Chambres ───────── */
.rooms { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 0.9rem; }
.room { padding: 1rem 0.95rem 0.7rem; position: relative; overflow: hidden; transition: border-color 0.2s, box-shadow 0.2s, transform 0.2s; }
.room:hover { transform: translateY(-2px); box-shadow: 0 18px 36px -30px rgba(18, 48, 45, 0.7); }
.room.done { border-color: color-mix(in srgb, var(--ok) 42%, var(--line)); }
.room.partial { border-color: color-mix(in srgb, var(--warn) 35%, var(--line)); }
.room header { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin: 0 0.15rem 0.75rem; }
.room-number {
  font-family: var(--font-serif, Georgia, serif);
  font-size: 1.15rem; font-weight: 700; letter-spacing: 0.02em;
  padding: 0.16rem 0.55rem; border-radius: 9px;
  background: var(--brass-soft); color: var(--ink);
}
.room-progress { display: flex; align-items: center; gap: 0.65rem; margin: 0 0.15rem 0.55rem; }
.room-ring {
  --size: 46px; width: var(--size); height: var(--size); flex-shrink: 0;
  border-radius: 50%; display: grid; place-items: center; position: relative;
  background: conic-gradient(var(--brass) calc(var(--pct) * 1%), var(--line) 0);
}
.room-ring::before { content: ''; position: absolute; inset: 4px; border-radius: 50%; background: var(--surface); }
.room-ring span { position: relative; font-size: 0.6rem; font-weight: 800; color: var(--brass-ink); font-variant-numeric: tabular-nums; }
.room.done .room-ring { background: conic-gradient(var(--ok) calc(var(--pct) * 1%), var(--line) 0); }
.room.done .room-ring span { color: var(--ok); }
.room-progress-copy { display: grid; gap: 0.1rem; flex: 1; line-height: 1.1; }
.room-progress-copy strong { font-size: 1.02rem; font-weight: 800; font-variant-numeric: tabular-nums; color: var(--fg); }
.room-progress-copy strong span { font-size: 0.65rem; font-weight: 600; color: var(--muted); }
.room-progress-copy small { font-size: 0.55rem; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted); }
.room-all {
  margin-left: auto;
  width: 30px; height: 30px; display: grid; place-items: center; border-radius: 9px;
  border: 1px solid var(--line); background: var(--surface); color: var(--muted);
  font-size: 0.72rem; cursor: pointer; transition: color 0.15s, border-color 0.15s, background 0.15s;
}
.room-all:hover { color: var(--brass-ink); border-color: var(--brass-ink); background: var(--brass-soft); }
.room .tick { padding: 0.42rem 0.3rem; }
.room .tick-label { font-size: 0.82rem; }
.chip { font-size: 0.68rem; font-weight: 700; padding: 3px 9px; border-radius: 99px; display: inline-flex; gap: 5px; align-items: center; }
.chip.pending { background: var(--hover); color: var(--muted); }
.chip.partial { background: rgba(183, 121, 31, 0.14); color: var(--warn); }
.chip.done    { background: rgba(29, 127, 87, 0.14);  color: var(--ok); }

/* ───────── Qualité : lignes + segments ───────── */
.rows { display: flex; flex-direction: column; gap: 0.6rem; }
.row {
  display: grid; grid-template-columns: 170px auto 1fr; align-items: center; gap: 1rem;
  padding: 0.75rem 1rem; border-radius: 14px; transition: border-color 0.15s, box-shadow 0.15s;
}
.row:hover { box-shadow: 0 12px 26px -26px rgba(18, 48, 45, 0.6); }
.row.ok { border-color: color-mix(in srgb, var(--ok) 38%, var(--line)); }
.row.nok { border-color: color-mix(in srgb, var(--bad) 38%, var(--line)); }
.row-zone { font-weight: 700; font-size: 0.9rem; }
.seg {
  display: inline-flex; padding: 4px; gap: 4px;
  background: color-mix(in srgb, var(--line) 38%, var(--surface));
  border: 1px solid var(--line); border-radius: 12px;
}
.seg-opt {
  display: inline-flex; align-items: center; gap: 6px; padding: 0.45rem 0.95rem; border-radius: 9px;
  font-size: 0.83rem; font-weight: 700; color: var(--muted); cursor: pointer;
  transition: background 0.18s, color 0.18s, box-shadow 0.18s, transform 0.18s;
}
.seg-opt:hover { background: var(--hover); color: var(--fg); }
.seg-opt i { font-size: 0.78rem; }
.seg-opt input { position: absolute; opacity: 0; pointer-events: none; }
.seg-opt.ok.on {
  background: linear-gradient(180deg, color-mix(in srgb, var(--ok) 85%, #fff), var(--ok));
  color: #fff; box-shadow: 0 6px 14px -8px color-mix(in srgb, var(--ok) 85%, transparent);
}
.seg-opt.nok.on {
  background: linear-gradient(180deg, color-mix(in srgb, var(--bad) 85%, #fff), var(--bad));
  color: #fff; box-shadow: 0 6px 14px -8px color-mix(in srgb, var(--bad) 85%, transparent);
}
.seg.small .seg-opt { padding: 0.34rem 0.75rem; font-size: 0.78rem; }

.pills-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 0.9rem 1.2rem; padding: 1rem 1.15rem; }
.pills { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.pill {
  display: inline-flex; align-items: center; gap: 8px; padding: 0.55rem 1.05rem; border-radius: 12px;
  font-size: 0.86rem; font-weight: 700; cursor: pointer; background: var(--surface);
  border: 1.5px solid var(--line); color: var(--muted);
  transition: transform 0.15s, border-color 0.15s, background 0.15s, color 0.15s, box-shadow 0.15s;
}
.pill i {
  width: 1.4rem; height: 1.4rem; display: grid; place-items: center; border-radius: 50%;
  background: var(--hover); font-size: 0.78rem; transition: background 0.15s, color 0.15s;
}
.pill input { position: absolute; opacity: 0; pointer-events: none; }
.pill:hover { border-color: var(--edge); transform: translateY(-1px); }
.pill.excellent.on    { background: color-mix(in srgb, var(--ok) 10%, var(--surface));  border-color: var(--ok);   color: var(--ok);   box-shadow: 0 8px 18px -14px var(--ok); }
.pill.bon.on          { background: color-mix(in srgb, var(--info) 10%, var(--surface)); border-color: var(--info); color: var(--info); box-shadow: 0 8px 18px -14px var(--info); }
.pill.ameliorer.on    { background: color-mix(in srgb, var(--warn) 12%, var(--surface)); border-color: var(--warn); color: var(--warn); box-shadow: 0 8px 18px -14px var(--warn); }
.pill.inacceptable.on { background: color-mix(in srgb, var(--bad) 10%, var(--surface));  border-color: var(--bad);  color: var(--bad);  box-shadow: 0 8px 18px -14px var(--bad); }
.pill.excellent.on i    { background: var(--ok);   color: #fff; }
.pill.bon.on i          { background: var(--info); color: #fff; }
.pill.ameliorer.on i    { background: var(--warn); color: #fff; }
.pill.inacceptable.on i { background: var(--bad);  color: #fff; }
.pills.big .pill { padding: 0.8rem 1.25rem; border-radius: 14px; font-size: 0.92rem; }
.pills.big .pill i { width: 1.7rem; height: 1.7rem; font-size: 0.95rem; }

/* ───────── Propreté ───────── */
.prop-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 0.6rem; }
.prop {
  display: flex; align-items: center; justify-content: space-between; gap: 0.7rem;
  padding: 0.55rem 0.7rem; border: 1px solid var(--line); border-left: 4px solid var(--line);
  border-radius: 12px; background: var(--surface);
  transition: border-color 0.15s, background 0.15s, box-shadow 0.15s;
}
.prop:hover { box-shadow: 0 10px 20px -22px rgba(18, 48, 45, 0.55); }
.prop.conforme { border-left-color: var(--ok); background: color-mix(in srgb, var(--ok) 4%, var(--surface)); }
.prop.non_conforme { border-left-color: var(--bad); background: color-mix(in srgb, var(--bad) 4%, var(--surface)); }
.prop-zone { font-size: 0.85rem; font-weight: 600; flex: 1; line-height: 1.3; }

/* ───────── Formulaires ───────── */
.form-card { padding: 1.4rem; display: flex; flex-direction: column; gap: 1.2rem; }
.form-row { display: flex; flex-direction: column; gap: 0.5rem; }
.form-row > strong { font-size: 0.85rem; color: var(--muted); font-weight: 600; }

.figures { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 0.9rem; }
.figure { display: grid; grid-template-columns: auto 1fr; align-items: center; column-gap: 0.8rem; padding: 0.9rem 1rem; cursor: text; }
.figure:focus-within { border-color: var(--brass-ink); box-shadow: 0 0 0 3px var(--brass-soft); }
.fig-icon { grid-row: 1 / 3; width: 40px; height: 40px; border-radius: 10px; display: grid; place-items: center; background: var(--hover); color: var(--ink-2); }
.fig-input { width: 100%; border: 0; background: transparent; color: var(--fg); font-size: 1.6rem; font-weight: 700; padding: 0; font-variant-numeric: tabular-nums; }
.fig-input:focus { outline: none; }
.fig-label { font-size: 0.78rem; color: var(--muted); }

/* ───────── Responsive ───────── */
@media (max-width: 760px) {
  .ctrl { padding: 0.75rem 0.75rem 2.5rem; }
  .hero { padding: 1.15rem; }
  .hero h1 { font-size: 1.5rem; }
  .hero-gauge { width: 92px; height: 92px; }
  .hero-progress-main { min-width: 100%; }
  .row { grid-template-columns: 1fr; gap: 0.6rem; }
  .strip { grid-template-columns: repeat(9, 132px); }
  .hp-figures { gap: 0.5rem; }
  .hp-figures div { min-width: calc(50% - 0.25rem); flex: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .ctrl * { transition: none !important; }
}

/* ───────── Impression : seule la fiche <ControlePrint> est imprimée ───────── */
@media print {
  .ctrl { display: block; padding: 0; max-width: none; }
  .ctrl > :not(.print-sheet) { display: none !important; }
}
</style>