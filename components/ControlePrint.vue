<!-- components/ControlePrint.vue -->
<!-- Fiche imprimable A4 : invisible à l'écran, seule chose imprimée avec Ctrl+P / bouton Imprimer -->
<template>
  <div class="print-sheet" aria-hidden="true">

    <!-- ═════ En-tête ═════ -->
    <header class="ps-head">
      <div class="ps-brand">
        <span class="ps-mark">✓</span>
        <div>
          <div class="ps-title">Rapport de contrôle et qualité</div>
          <div class="ps-sub">Contenu renseigné lors du contrôle</div>
        </div>
      </div>
      <div class="ps-score">
        <strong>{{ globalPct }}%</strong>
        <span>{{ totals.done }} / {{ totals.total }} points validés</span>
      </div>
    </header>

    <section class="ps-meta">
      <div><span>Date</span><b>{{ longDate }}</b></div>
      <div><span>Contrôleur</span><b>{{ data.controleur || '—' }}</b></div>
      <div><span>Session</span><b>{{ sessionName }}</b></div>
    </section>

    <p v-if="!hasContent" class="ps-empty">Aucun contenu n’a encore été renseigné pour ce contrôle.</p>

    <!-- ═════ Synthèse ═════ -->
    <section v-if="hasContent" class="ps-block">
      <div class="ps-sec-title">Synthèse par zone</div>
      <div class="ps-summary">
        <div v-for="t in data.tabs" :key="t.id" class="ps-sum-row">
          <span class="ps-sum-name">{{ t.label }}</span>
          <span class="ps-bar"><i :style="{ width: data.progressOf(t.id).pct + '%' }"></i></span>
          <span class="ps-sum-n">{{ data.progressOf(t.id).done }}/{{ data.progressOf(t.id).total }}</span>
        </div>
      </div>
    </section>

    <!-- ═════ Checklists : uniquement les points validés ═════ -->
    <template v-for="sec in sections" :key="sec.t.id">
      <section v-if="sec.groups.length" class="ps-block">
        <div class="ps-sec-title">
          {{ sec.t.title }}
          <em>{{ data.progressOf(sec.t.id).done }}/{{ data.progressOf(sec.t.id).total }} validés</em>
        </div>
        <div class="ps-cols">
          <div v-for="g in sec.groups" :key="g.gk" class="ps-group">
            <div class="ps-group-title">{{ g.gt }} <small>{{ g.items.length }}/{{ g.total }}</small></div>
            <div v-for="(item, i) in g.items" :key="i" class="ps-item">
              <span class="cb on">✓</span>
              <span>{{ item.label }}</span>
            </div>
          </div>
        </div>
      </section>

      <section v-if="sec.rooms.length" class="ps-block">
        <div class="ps-sec-title">Chambres contrôlées <em>{{ sec.rooms.length }} / {{ data.hkRooms.length }}</em></div>
        <table class="ps-table ps-rooms">
          <thead>
            <tr>
              <th>Chambre</th>
              <th v-for="(item, i) in data.hkRoomItems" :key="item">{{ roomHead[i] || item }}</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="room in sec.rooms" :key="room.number">
              <td class="left"><b>{{ room.number }}</b></td>
              <td v-for="item in data.hkRoomItems" :key="item">
                <span :class="['cb', { on: room.checks[item] }]">{{ room.checks[item] ? '✓' : '' }}</span>
              </td>
              <td>{{ Object.values(room.checks).filter(Boolean).length }}/{{ data.hkRoomItems.length }}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </template>

    <!-- ═════ Qualité ═════ -->
    <section v-if="qRows.length || data.qualiteGlobal" class="ps-block">
      <div class="ps-sec-title">
        Fiche qualité journalière
        <em v-if="data.qualiteGlobal">Appréciation : {{ label(data.appreciations, data.qualiteGlobal) }}</em>
      </div>
      <table v-if="qRows.length" class="ps-table">
        <thead><tr><th class="left">Zone</th><th>État</th><th class="left">Observations</th></tr></thead>
        <tbody>
          <tr v-for="z in qRows" :key="z.key">
            <td class="left"><b>{{ z.label }}</b></td>
            <td><span :class="['tag', data.qualiteForm[z.key].etat]">{{ etatLabel(data.qualiteForm[z.key].etat) }}</span></td>
            <td class="left obs">{{ data.qualiteForm[z.key].obs }}</td>
          </tr>
        </tbody>
      </table>
    </section>

    <section v-if="pRows.length" class="ps-block">
      <div class="ps-sec-title">Contrôle de propreté détaillé <em>{{ pRows.length }} zones renseignées</em></div>
      <div class="ps-prop">
        <div v-for="z in pRows" :key="z" class="ps-prop-row">
          <span>{{ z }}</span>
          <span :class="['tag', data.propreteForm[z]]">{{ propLabel(data.propreteForm[z]) }}</span>
        </div>
      </div>
    </section>

    <!-- ═════ Satisfaction ═════ -->
    <section v-if="showSat" class="ps-block">
      <div class="ps-sec-title">Satisfaction client</div>
      <div class="ps-fields">
        <div v-if="data.satForm.note"><span>Note</span><b>{{ label(data.satisfactionLevels, data.satForm.note) }}</b></div>
        <div v-if="data.satForm.responsable"><span>Responsable</span><b>{{ data.satForm.responsable }}</b></div>
        <div v-if="data.satForm.service" class="wide"><span>Service reçu</span><b>{{ data.satForm.service }}</b></div>
        <div v-if="data.satForm.remarques" class="wide"><span>Remarques du client</span><p class="plain">{{ data.satForm.remarques }}</p></div>
      </div>
    </section>

    <!-- ═════ Rapport ═════ -->
    <section v-if="showRapport" class="ps-block">
      <div class="ps-sec-title">
        Rapport journalier de gestion
        <em v-if="data.rapportForm.situation">Situation : {{ label(data.situations, data.rapportForm.situation) }}</em>
      </div>
      <div v-if="rKpis.length" class="ps-kpis">
        <div v-for="f in rKpis" :key="f.key">
          <strong>{{ data.rapportForm[f.key] }}</strong>
          <span>{{ f.label }}</span>
        </div>
      </div>
      <div v-if="data.rapportForm.decisions" class="ps-fields">
        <div class="wide"><span>Décisions prises</span><p class="plain">{{ data.rapportForm.decisions }}</p></div>
      </div>
    </section>

    <!-- ═════ Signatures ═════ -->
    <section class="ps-sign">
      <div><span>Contrôleur</span><i></i><small>{{ data.controleur }}</small></div>
      <div><span>Gérant / Direction</span><i></i><small>Visa et date</small></div>
    </section>

    <footer class="ps-foot">Imprimé le {{ printedAt }}</footer>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ data: { type: Object, required: true } })

const sessions = { matin: 'Matin', apres_midi: 'Après-midi', soir: 'Soir', journee: 'Journée complète' }
const sessionName = computed(() => sessions[props.data.form.session] || '—')
const longDate = computed(() => {
  const d = props.data.form.date ? new Date(props.data.form.date + 'T00:00:00') : null
  if (!d || isNaN(d)) return '—'
  const s = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  return s.charAt(0).toUpperCase() + s.slice(1)
})
const printedAt = computed(() => new Date().toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' }))

const totals = computed(() => props.data.totals)
const globalPct = computed(() => totals.value.total ? Math.round(totals.value.done / totals.value.total * 100) : 0)

// En-têtes courts pour le tableau des chambres (même ordre que hkRoomItems)
const roomHead = ['Lit', 'Sol', 'Sdb', 'Odeur', 'Poub.', 'Meubles', 'Vitres']

// ─── On ne garde que ce qui a été fait / renseigné ───────────────────────────
const sections = computed(() => props.data.tabs.filter(t => t.groups).map(t => ({
  t,
  groups: t.groups
    .map(([gk, gt]) => ({
      gk, gt,
      total: props.data.checklists[t.id][gk].length,
      items: props.data.checklists[t.id][gk].filter(i => i.done),
    }))
    .filter(g => g.items.length),
  rooms: t.id === 'housekeeping'
    ? props.data.hkRooms.filter(r => Object.values(r.checks).some(Boolean))
    : [],
})))

const qRows = computed(() => props.data.qualiteZones.filter(z => props.data.qualiteForm[z.key].etat || props.data.qualiteForm[z.key].obs))
const pRows = computed(() => props.data.propreteZones.filter(z => props.data.propreteForm[z]))
const showSat = computed(() => Object.values(props.data.satForm).some(Boolean))
const rKpis = computed(() => props.data.rapportFields.filter(f => {
  const v = props.data.rapportForm[f.key]
  return v !== '' && v !== null && v !== undefined
}))
const showRapport = computed(() => rKpis.value.length || props.data.rapportForm.situation || props.data.rapportForm.decisions)

const hasContent = computed(() =>
  sections.value.some(s => s.groups.length || s.rooms.length) ||
  qRows.value.length || props.data.qualiteGlobal || pRows.value.length || showSat.value || showRapport.value
)

const label = (list, value) => list.find(l => l.value === value)?.label || '—'
const etatLabel = (e) => (e === 'ok' ? 'OK' : e === 'nok' ? 'Non OK' : '—')
const propLabel = (e) => (e === 'conforme' ? 'Conforme' : e === 'non_conforme' ? 'Non conforme' : '—')
</script>

<!-- Global : isole la fiche à l'impression (masque tout le layout admin) -->
<style>
@media print {
  @page { size: A4; margin: 12mm 12mm 14mm; @bottom-right { content: counter(page) " / " counter(pages); font-size: 8pt; color: #6b7a75; } }
  html { color-scheme: light !important; }
  html, body { background: #fff !important; color: #111 !important; height: auto !important; overflow: visible !important; }
  body * { visibility: hidden !important; }
  .print-sheet, .print-sheet * { visibility: visible !important; }
  .print-sheet { position: absolute; left: 0; top: 0; width: 100%; }
}
</style>

<style scoped>
.print-sheet { display: none; }

@media print {
  .print-sheet {
    display: block;
    --ink: #12302d; --brass: #b9852a; --ok: #1d7f57; --bad: #b83227;
    --line: #d5dcd9; --soft: #f3f6f5; --muted: #5d6c67;
    font-family: var(--font-sans, 'Inter', 'Segoe UI', Arial, sans-serif);
    font-size: 9pt; line-height: 1.35; color: #111;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }

  /* En-tête */
  .ps-head {
    display: flex; justify-content: space-between; align-items: center; gap: 12mm;
    padding: 6mm 7mm; border-radius: 3mm; background: var(--ink); color: #fff;
    border-bottom: 1.2mm solid var(--brass);
  }
  .ps-brand { display: flex; align-items: center; gap: 4mm; }
  .ps-mark {
    width: 11mm; height: 11mm; border-radius: 2.5mm; display: grid; place-items: center;
    background: rgba(255,255,255,.12); border: .3mm solid rgba(255,255,255,.35); color: #f0c870; font-size: 15pt; font-weight: 700;
  }
  .ps-title { font-family: var(--font-serif, Georgia, serif); font-size: 17pt; font-weight: 700; letter-spacing: -.01em; }
  .ps-sub { font-size: 8.5pt; opacity: .7; margin-top: 1mm; }
  .ps-score { text-align: right; display: flex; flex-direction: column; }
  .ps-score strong { font-size: 24pt; line-height: 1; font-weight: 700; color: #f0c870; }
  .ps-score span { font-size: 8pt; opacity: .75; margin-top: 1mm; }

  .ps-meta { display: grid; grid-template-columns: 1.5fr 1.5fr 1fr; border: .3mm solid var(--line); border-radius: 2.5mm; margin: 4mm 0 5mm; }
  .ps-meta div { padding: 2.5mm 4mm; display: flex; flex-direction: column; gap: .8mm; }
  .ps-meta div + div { border-left: .3mm solid var(--line); }
  .ps-meta span, .ps-fields span, .ps-kpis span, .ps-sign span { font-size: 7.5pt; color: var(--muted); }
  .ps-meta b { font-size: 10pt; }

  /* Sections */
  .ps-block { margin-bottom: 5mm; }
  .ps-sec-title {
    display: flex; justify-content: space-between; align-items: baseline; gap: 4mm;
    font-family: var(--font-serif, Georgia, serif); font-size: 11.5pt; font-weight: 700; color: var(--ink);
    padding-bottom: 1.5mm; margin-bottom: 2.5mm; border-bottom: .5mm solid var(--ink);
    break-after: avoid;
  }
  .ps-sec-title em { font-style: normal; font-family: var(--font-sans, Arial, sans-serif); font-size: 8.5pt; font-weight: 600; color: var(--brass); }

  /* Synthèse */
  .ps-summary { display: grid; grid-template-columns: 1fr 1fr; gap: 1.6mm 8mm; }
  .ps-sum-row { display: grid; grid-template-columns: 24mm 1fr 12mm; align-items: center; gap: 3mm; }
  .ps-sum-name { font-weight: 600; }
  .ps-sum-n { text-align: right; color: var(--muted); font-variant-numeric: tabular-nums; }
  .ps-bar { height: 2mm; border-radius: 1mm; background: var(--line); overflow: hidden; }
  .ps-bar i { display: block; height: 100%; background: var(--brass); }

  /* Checklists */
  .ps-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; align-items: start; }
  .ps-group { border: .3mm solid var(--line); border-radius: 2mm; padding: 2.5mm 3mm; break-inside: avoid; }
  .ps-group-title small { float: right; font-weight: 600; color: var(--muted); }
  .ps-group-title { font-weight: 700; color: var(--ink); margin-bottom: 1.5mm; padding-bottom: 1mm; border-bottom: .2mm solid var(--line); }
  .ps-item { display: flex; align-items: flex-start; gap: 2mm; padding: .7mm 0; }
  .struck { color: var(--muted); }
  .cb {
    flex: 0 0 3.4mm; width: 3.4mm; height: 3.4mm; margin-top: .25mm; border: .35mm solid var(--ink); border-radius: .8mm;
    display: inline-grid; place-items: center; font-size: 7pt; font-weight: 700; line-height: 1; color: #fff; background: #fff;
  }
  .cb.on { background: var(--ok); border-color: var(--ok); }

  /* Tableaux */
  .ps-table { width: 100%; border-collapse: collapse; }
  .ps-table th, .ps-table td { padding: 1.5mm 2mm; text-align: center; border-bottom: .2mm solid var(--line); }
  .ps-table th { font-size: 7.5pt; font-weight: 700; color: var(--muted); background: var(--soft); }
  .ps-table .left { text-align: left; }
  .ps-table tr { break-inside: avoid; }
  .ps-table .cb { vertical-align: middle; }
  .obs { color: #333; }
  .ps-rooms td .cb { margin: 0 auto; }

  .tag { display: inline-block; min-width: 14mm; padding: .5mm 2.5mm; border-radius: 4mm; font-size: 7.5pt; font-weight: 700; text-align: center; background: var(--soft); color: var(--muted); }
  .tag.ok, .tag.conforme { background: #dff3e9; color: var(--ok); }
  .tag.nok, .tag.non_conforme { background: #fbe3e0; color: var(--bad); }

  .ps-prop { display: grid; grid-template-columns: 1fr 1fr; gap: 0 8mm; }
  .ps-prop-row { display: flex; justify-content: space-between; align-items: center; gap: 3mm; padding: 1.1mm 0; border-bottom: .2mm solid var(--line); break-inside: avoid; }

  /* Champs */
  .ps-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm 6mm; }
  .ps-fields .wide { grid-column: 1 / -1; }
  .ps-fields > div { display: flex; flex-direction: column; gap: .8mm; }
  .ps-fields b { font-size: 9.5pt; }
  .lined {
    min-height: 16mm; margin: 0; white-space: pre-wrap; padding: 0 1mm;
    background: repeating-linear-gradient(to bottom, transparent 0, transparent 6.2mm, var(--line) 6.2mm, var(--line) 6.5mm);
    line-height: 6.5mm;
  }
  .lined.tall { min-height: 32mm; }
  .plain { margin: 0; white-space: pre-wrap; line-height: 1.5; padding: 2mm 3mm; background: var(--soft); border-radius: 2mm; }
  .ps-empty { margin: 8mm 0; padding: 6mm; text-align: center; color: var(--muted); border: .3mm dashed var(--line); border-radius: 2.5mm; }

  .ps-kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm; margin-bottom: 3mm; }
  .ps-kpis div { border: .3mm solid var(--line); border-radius: 2mm; padding: 2.5mm 3mm; background: var(--soft); display: flex; flex-direction: column; }
  .ps-kpis strong { font-size: 16pt; line-height: 1.1; color: var(--ink); }

  /* Signatures */
  .ps-sign { display: grid; grid-template-columns: 1fr 1fr; gap: 10mm; margin-top: 7mm; break-inside: avoid; }
  .ps-sign div { display: flex; flex-direction: column; gap: 1mm; }
  .ps-sign i { display: block; height: 20mm; border: .3mm solid var(--line); border-radius: 2mm; }
  .ps-sign small { font-size: 7.5pt; color: var(--muted); }

  .ps-foot { margin-top: 5mm; padding-top: 2mm; border-top: .2mm solid var(--line); font-size: 7.5pt; color: var(--muted); text-align: right; }
}
</style>