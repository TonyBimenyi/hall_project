<!-- pages/admin/bookings.vue -->
<template>
  <div class="bookings-page">
    <!-- Header -->
    <div class="page-header">
      <div>
        <h1>Réservations</h1>
        <p>Gérer toutes les réservations de salle et chambre</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-export btn-sm admin-head-btn" :class="{ 'is-loading': exportingPdf }" :disabled="exportingPdf || exportingXls" @click="exportPdf">
          <i class="fas fa-file-pdf"></i>
          <span class="btn-label">Export PDF</span>
        </button>
        <button v-if="canExportExcel" class="btn btn-export btn-sm admin-head-btn" :class="{ 'is-loading': exportingXls }" :disabled="exportingPdf || exportingXls" @click="exportXls">
          <i class="fas fa-file-excel"></i>
          <span class="btn-label">Export XLS</span>
        </button>
        <NuxtLink to="/admin/calendar" class="btn btn-secondary btn-sm admin-head-btn">
          <i class="fas fa-calendar-alt"></i>
          <span class="btn-label">Calendrier global</span>
        </NuxtLink>
        <NuxtLink to="/admin/proformas" class="btn btn-secondary btn-sm admin-head-btn">
          <i class="fas fa-file-invoice"></i>
          <span class="btn-label">Factures proforma</span>
        </NuxtLink>
        <button class="btn btn-primary btn-sm admin-head-btn" @click="openAddModal">
          <i class="fas fa-plus"></i>
          <span class="btn-label">Nouvelle réservation</span>
        </button>
      </div>
    </div>

    <!-- Controls -->
    <div class="controls card">
      <div class="controls-top">
        <div class="search-wrapper">
          <i class="fas fa-search search-icon"></i>
          <input
            type="text"
            v-model="search"
            placeholder="Rechercher par client, salle ou chambre..."
            class="search-input-clean"
          />
        </div>
        <button class="btn btn-sm" @click="resetFilters" style="margin-right: 8px;">
          <i class="fas fa-redo"></i> Réinitialiser
        </button>
        <button class="btn-icon filters-toggle" :class="{ active: filtersOpen }" title="Filtres" @click="filtersOpen = !filtersOpen">
          <i class="fas fa-filter"></i>
        </button>
      </div>
      <div v-show="!isMobile || filtersOpen" class="filters-panel">
        <div class="filter-wrapper">
          <select v-model="statusFilter" class="filter-select-clean">
            <option value="">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="confirmed">Confirmé</option>
            <option value="paid">Payé</option>
            <option value="cancelled">Annulé</option>
          </select>
        </div>
        <div class="filter-wrapper">
          <select v-model="hallFilter" class="filter-select-clean">
            <option value="">Tous les types</option>
            <option value="hall">Salles</option>
            <option value="room">Chambres</option>
          </select>
        </div>
        <div class="filter-wrapper">
          <select v-model="eventTypeFilter" class="filter-select-clean">
            <option value="">Tous les événements</option>
            <option value="Mariage">Mariage</option>
            <option value="Séminaire">Séminaire</option>
            <option value="Gala">Gala</option>
            <option value="Anniversaire">Anniversaire</option>
            <option value="Réunion">Réunion</option>
            <option value="Autres">Autres</option>
          </select>
        </div>
        <div class="filter-wrapper">
          <select v-model="preset" class="filter-select-clean">
            <option value="all">Toutes les dates</option>
            <option value="7d">7 derniers jours</option>
            <option value="28d">28 derniers jours</option>
            <option value="90d">90 derniers jours</option>
            <option value="this_month">Ce mois</option>
            <option value="last_month">Mois dernier</option>
            <option value="year">Cette année</option>
            <option value="custom">Personnalisé</option>
          </select>
        </div>
        <div v-if="preset === 'custom'" class="filter-wrapper">
          <input v-model="customStart" type="date" class="filter-input-clean" />
        </div>
        <div v-if="preset === 'custom'" class="filter-wrapper">
          <input v-model="customEnd" type="date" class="filter-input-clean" />
        </div>
        <div class="filter-wrapper">
          <input v-model="minAmountInput" inputmode="numeric" type="text" class="filter-input-clean" placeholder="Min (Fbu)" />
        </div>
        <div class="filter-wrapper">
          <input v-model="maxAmountInput" inputmode="numeric" type="text" class="filter-input-clean" placeholder="Max (Fbu)" />
        </div>
      </div>
      <div class="filter-range-note">{{ activeRangeNotice }}</div>
    </div>

    <!-- Table -->
    <div class="table-container card">
      <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-bottom: var(--space-4);">
        <h2 class="table-title" style="margin-bottom:0;">
          Toutes les réservations ({{ loadingBookings ? '...' : filteredBookings.length }})
        </h2>
        <AdminAppTablePagination
          :start="bookingsStartIndex"
          :end="bookingsEndIndex"
          :total="bookingsTotalItems"
          :can-prev="bookingsCanPrev"
          :can-next="bookingsCanNext"
          :disabled="loadingBookings"
          @prev="bookingsPrevPage"
          @next="bookingsNextPage"
        />
      </div>
      <div v-if="isMobile" class="admin-cards">
        <template v-if="loadingBookings">
          <div v-for="n in 6" :key="`sk-card-${n}`" class="admin-card">
            <div class="admin-card-head">
              <div style="width: 100%;">
                <div class="skeleton-line skeleton-w-70"></div>
                <div style="margin-top: 8px;" class="skeleton-line skeleton-w-50"></div>
              </div>
            </div>
            <div class="admin-card-body">
              <div class="skeleton-line skeleton-w-60"></div>
              <div class="skeleton-line skeleton-w-50"></div>
              <div class="skeleton-line skeleton-w-40"></div>
            </div>
          </div>
        </template>
        <template v-else>
          <div v-for="booking in paginatedBookings" :key="booking.id" class="admin-card has-actions">
            <div class="admin-card-head">
              <div>
                <div class="admin-card-title">{{ booking.customer_name }}</div>
                <div class="admin-card-subtitle">{{ getBookingDisplayId(booking) }} • <span v-html="getBookingItemSummary(booking).html"></span> • {{ formatDateRange(booking.start_date, booking.end_date) }}</div>
              </div>

              <div class="admin-card-actions">
                <div class="actions-dropdown">
                <button class="btn-icon details" title="Détails" @click.stop="toggleActions(booking.id)">
                  <i class="fas fa-ellipsis-vertical"></i>
                </button>
                <div v-if="openActionsId === booking.id" class="actions-menu" @click.stop>
                  <NuxtLink v-if="booking.status !== 'paid'" class="actions-item" :to="`/admin/payments?booking=${booking.id}`" @click="closeActions">
                    <i class="fas fa-coins"></i> Payer
                  </NuxtLink>
                  <button
                    class="actions-item"
                    @click="printBookingFacture(booking)"
                  >
                    <i class="fas fa-file-invoice"></i> Télécharger la facture
                  </button>
                  <button
                    v-if="booking.status === 'pending'"
                    class="actions-item"
                    :class="{ 'is-loading': actionBookingId === booking.id && actionType === 'approve' }"
                    :disabled="actionBookingId === booking.id"
                    @click="approve(booking)"
                  >
                    <i class="fas fa-check-circle"></i> Approuver
                  </button>
                  <button
                    v-if="booking.status === 'pending'"
                    class="actions-item"
                    :class="{ 'is-loading': actionBookingId === booking.id && actionType === 'reject' }"
                    :disabled="actionBookingId === booking.id"
                    @click="reject(booking)"
                  >
                    <i class="fas fa-times-circle"></i> Rejeter
                  </button>
                  <button class="actions-item" @click="viewBooking(booking)">
                    <i class="fas fa-eye"></i> Voir
                  </button>
                  <button class="actions-item" @click="editBooking(booking)">
                    <i class="fas fa-edit"></i> Modifier
                  </button>
                  <button v-if="canDeleteBookings" class="actions-item danger" @click="confirmDelete(booking)">
                    <i class="fas fa-trash-alt"></i> Supprimer
                  </button>
                </div>
                </div>
              </div>
            </div>

            <div class="admin-card-body">
              <div class="admin-kv">
                <span class="k">Code</span>
                <span class="v">{{ getBookingDisplayId(booking) }}</span>
              </div>
              <div class="admin-kv">
                <span class="k">Événement</span>
                <span class="v">{{ booking.event_type }}</span>
              </div>
              <div v-if="booking.booking_type === 'room'" class="admin-kv">
                <span class="k">Client hébergé</span>
                <span class="v">{{ booking.guest_full_name || booking.customer_name }}</span>
              </div>
              <div class="admin-kv">
                <span class="k">Montant</span>
                <span class="v">{{ formatMoney(booking.total_price) }}</span>
              </div>
              <div class="admin-kv">
                <span class="k">Statut</span>
                <span class="v">
                  <span :class="['badge', getBadgeClass(booking.status)]">{{ getStatusTranslation(booking.status) }}</span>
                </span>
              </div>
            </div>
          </div>
        </template>
        <div v-if="!loadingBookings && filteredBookings.length === 0" class="empty-cell">Aucune réservation</div>
      </div>

      <div v-else class="table-wrapper">
        <table ref="tableRef" class="bookings-table admin-table">
          <thead>
            <tr>
              <th><button class="table-sort-btn" :class="{ active: isBookingSortActive('code') }" @click="toggleBookingSort('code')">Code <i :class="bookingSortIconClass('code')"></i></button></th>
              <th><button class="table-sort-btn" :class="{ active: isBookingSortActive('customer_name') }" @click="toggleBookingSort('customer_name')">Client <i :class="bookingSortIconClass('customer_name')"></i></button></th>
              <th>Type</th>
              <th><button class="table-sort-btn" :class="{ active: isBookingSortActive('hall_name') }" @click="toggleBookingSort('hall_name')">Salle/Chambre <i :class="bookingSortIconClass('hall_name')"></i></button></th>
              <th><button class="table-sort-btn" :class="{ active: isBookingSortActive('event_type') }" @click="toggleBookingSort('event_type')">Événement <i :class="bookingSortIconClass('event_type')"></i></button></th>
              <th><button class="table-sort-btn" :class="{ active: isBookingSortActive('start_date') }" @click="toggleBookingSort('start_date')">Dates <i :class="bookingSortIconClass('start_date')"></i></button></th>
              <th><button class="table-sort-btn" :class="{ active: isBookingSortActive('total_price') }" @click="toggleBookingSort('total_price')">Montant <i :class="bookingSortIconClass('total_price')"></i></button></th>
              <th><button class="table-sort-btn" :class="{ active: isBookingSortActive('status') }" @click="toggleBookingSort('status')">Statut <i :class="bookingSortIconClass('status')"></i></button></th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="loadingBookings">
              <tr v-for="n in 6" :key="`sk-${n}`">
                <td><div class="skeleton-line skeleton-w-50"></div></td>
                <td class="customer-cell">
                  <div class="skeleton-lines">
                    <div class="skeleton-line skeleton-w-70"></div>
                    <div class="skeleton-line skeleton-w-50"></div>
                  </div>
                </td>
                <td><div class="skeleton-line skeleton-w-40"></div></td>
                <td><div class="skeleton-line skeleton-w-60"></div></td>
                <td><div class="skeleton-line skeleton-w-50"></div></td>
                <td class="date-cell">
                  <div class="skeleton-lines">
                    <div class="skeleton-line skeleton-w-60"></div>
                    <div class="skeleton-line skeleton-w-40"></div>
                  </div>
                </td>
                <td class="amount-cell"><div class="skeleton-line skeleton-w-50"></div></td>
                <td><div class="skeleton-line skeleton-w-40"></div></td>
                <td class="actions-cell"><div class="skeleton-line skeleton-w-60"></div></td>
              </tr>
            </template>
            <tr v-else v-for="booking in paginatedBookings" :key="booking.id">
              <td><code>{{ getBookingDisplayId(booking) }}</code></td>
              <td class="customer-cell">
                <div class="customer-name">{{ booking.customer_name }}</div>
                <div class="customer-email">{{ booking.customer_email }}</div>
                <div v-if="booking.booking_type === 'room'" class="customer-meta">{{ guestIdSummary(booking) }}</div>
              </td>
              <td>
                <span class="badge" :style="{ background: booking.booking_type === 'hall' ? '#eff6ff' : '#f0fdf4', color: booking.booking_type === 'hall' ? '#1e40af' : '#166534' }">
                  {{ booking.booking_type === 'hall' ? 'Salle' : 'Chambre' }}
                </span>
              </td>
              <td>
                <span v-html="getBookingItemSummary(booking).html"></span>
              </td>
              <td>{{ booking.event_type }}</td>
              <td class="date-cell">{{ formatDateRange(booking.start_date, booking.end_date) }}</td>
              <td class="amount-cell">
                <div class="booking-amount-box">
                  <span class="booking-amount-val">{{ formatMoney(booking.total_price) }}</span>
                  <span v-if="Number(booking.discount_amount || 0) > 0" class="discount-table-badge" :title="`Remise: -${formatMoney(booking.discount_amount)}${booking.discount_reason ? ` (${booking.discount_reason})` : ''}`">
                    <i class="fas fa-tag"></i> -{{ formatMoney(booking.discount_amount) }}
                  </span>
                </div>
              </td>
              <td>
                <span :class="['badge', getBadgeClass(booking.status)]">
                  {{ getStatusTranslation(booking.status) }}
                </span>
              </td>
              <td class="actions-cell">
                <div class="actions-dropdown">
                  <button class="btn-icon details" title="Détails" @click.stop="toggleActions(booking.id)">
                    <i class="fas fa-ellipsis-vertical"></i>
                  </button>
                  <div v-if="openActionsId === booking.id" class="actions-menu" @click.stop>
                    <NuxtLink v-if="booking.status !== 'paid'" class="actions-item" :to="`/admin/payments?booking=${booking.id}`" @click="closeActions">
                      <i class="fas fa-coins"></i> Payer
                    </NuxtLink>
                    <button class="actions-item" @click="printBookingFacture(booking)">
                      <i class="fas fa-file-invoice"></i> Télécharger la facture
                    </button>
                    <button v-if="booking.status === 'pending'" class="actions-item" :class="{ 'is-loading': actionBookingId === booking.id && actionType === 'approve' }" :disabled="actionBookingId === booking.id" @click="approve(booking)">
                      <i class="fas fa-check-circle"></i> Approuver
                    </button>
                    <button v-if="booking.status === 'pending'" class="actions-item" :class="{ 'is-loading': actionBookingId === booking.id && actionType === 'reject' }" :disabled="actionBookingId === booking.id" @click="reject(booking)">
                      <i class="fas fa-times-circle"></i> Rejeter
                    </button>
                    <button class="actions-item" @click="viewBooking(booking)">
                      <i class="fas fa-eye"></i> Voir
                    </button>
                    <button class="actions-item" @click="editBooking(booking)">
                      <i class="fas fa-edit"></i> Modifier
                    </button>
                    <button v-if="canDeleteBookings" class="actions-item danger" @click="confirmDelete(booking)">
                      <i class="fas fa-trash-alt"></i> Supprimer
                    </button>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modals -->
    <AdminAppModal v-model="showFormModal" :title="isEditing ? 'Modifier la réservation' : 'Nouvelle réservation'" width="900px">
      <form @submit.prevent="saveBooking" class="admin-form booking-form-shell">
        <div class="booking-form-hero">
          <span class="bfh-glow" aria-hidden="true"></span>
          <span class="bfh-grid" aria-hidden="true"></span>
          <div class="bfh-top">
            <div class="booking-form-hero-copy bfh-copy">
              <span class="booking-form-eyebrow"><i class="fas fa-calendar-check"></i> Réservation</span>
              <h3>{{ isEditing ? 'Mettre à jour la réservation' : 'Créer une nouvelle réservation' }}</h3>
              <p>Un parcours clair et guidé pour gérer le client, l’espace, la période et le montant en un seul endroit.</p>
            </div>
            <div class="bfh-badges">
              <span class="bfh-badge">
                <i class="fas" :class="form.customer_kind === 'organization' ? 'fa-building' : 'fa-user'"></i>
                {{ form.customer_kind === 'organization' ? 'Organisation' : 'Particulier' }}
              </span>
              <span class="bfh-badge is-gold">
                <i class="fas" :class="form.booking_type === 'room' ? 'fa-bed' : 'fa-champagne-glasses'"></i>
                {{ form.booking_type === 'room' ? 'Réservation chambre' : 'Réservation salle' }}
              </span>
              <button type="button" class="bfh-collapse-all" @click="toggleAllSections">
                <i class="fas" :class="allSectionsCollapsed ? 'fa-angles-down' : 'fa-angles-up'" aria-hidden="true"></i>
                {{ allSectionsCollapsed ? 'Tout afficher' : 'Tout masquer' }}
              </button>
            </div>
          </div>
          <ol class="bfh-steps" aria-label="Étapes de la réservation">
            <li :class="['bfh-step', { done: bookingStepDone.client }]">
              <span class="bfh-step-dot">
                <i v-if="bookingStepDone.client" class="fas fa-check"></i>
                <span v-else>01</span>
              </span>
              <span class="bfh-step-copy"><strong>Client</strong><small>Coordonnées</small></span>
            </li>
            <li :class="['bfh-step', { done: bookingStepDone.space }]">
              <span class="bfh-step-dot">
                <i v-if="bookingStepDone.space" class="fas fa-check"></i>
                <span v-else>02</span>
              </span>
              <span class="bfh-step-copy"><strong>Espace</strong><small>Chambre ou salle</small></span>
            </li>
            <li :class="['bfh-step', { done: bookingStepDone.period }]">
              <span class="bfh-step-dot">
                <i v-if="bookingStepDone.period" class="fas fa-check"></i>
                <span v-else>03</span>
              </span>
              <span class="bfh-step-copy"><strong>Période</strong><small>Dates &amp; montant</small></span>
            </li>
          </ol>
        </div>

        <section class="booking-form-section" :class="{ 'is-collapsed': collapsedSections.client }">
          <div class="booking-form-section-head">
            <span class="bfs-number">01</span>
            <div class="bfs-copy">
              <span class="bfs-kicker">Étape 1</span>
              <h4>Client et contact</h4>
              <p v-show="!collapsedSections.client">Définissez le type de réservation puis complétez les informations du client ou de l’organisation.</p>
              <p v-show="collapsedSections.client" class="bfs-summary">
                <i class="fas fa-user-tag" aria-hidden="true"></i>
                <span>{{ sectionSummaries.client }}</span>
              </p>
            </div>
            <div class="bfs-actions">
              <span v-if="bookingStepDone.client" class="bfs-status">
                <i class="fas fa-circle-check"></i> Complété
              </span>
              <button
                type="button"
                class="bfs-toggle"
                :aria-expanded="!collapsedSections.client"
                aria-controls="booking-section-client"
                @click="toggleSection('client')"
              >
                <span>{{ collapsedSections.client ? 'Afficher' : 'Masquer' }}</span>
                <i class="fas" :class="collapsedSections.client ? 'fa-chevron-down' : 'fa-chevron-up'" aria-hidden="true"></i>
              </button>
            </div>
          </div>

          <div id="booking-section-client" v-show="!collapsedSections.client" class="bfs-body">
            <div class="form-grid booking-form-grid">
            <div class="form-group full">
              <label class="form-label">Réservation pour</label>
              <div class="customer-kind-switch" role="group" aria-label="Réservation pour">
                <button
                  type="button"
                  :class="['cks-option', { active: form.customer_kind === 'individual' }]"
                  :aria-pressed="form.customer_kind === 'individual'"
                  @click="setCustomerKind('individual')"
                >
                  <span class="cks-icon"><i class="fas fa-user" aria-hidden="true"></i></span>
                  <span class="cks-copy">
                    <strong>Particulier</strong>
                    <small>Client individuel</small>
                  </span>
                  <span class="cks-check" aria-hidden="true"><i class="fas fa-check"></i></span>
                </button>
                <button
                  type="button"
                  :class="['cks-option', { active: form.customer_kind === 'organization' }]"
                  :aria-pressed="form.customer_kind === 'organization'"
                  @click="setCustomerKind('organization')"
                >
                  <span class="cks-icon"><i class="fas fa-building" aria-hidden="true"></i></span>
                  <span class="cks-copy">
                    <strong>Organisation</strong>
                    <small>Entreprise &amp; groupes</small>
                  </span>
                  <span class="cks-check" aria-hidden="true"><i class="fas fa-check"></i></span>
                </button>
              </div>
            </div>

            <div v-if="form.customer_kind === 'organization'" class="form-group full organization-booking-note">
              <strong>Réservation organisation</strong>
              <small>Une organisation peut réserver plusieurs chambres et la pièce d'identité n'est pas obligatoire.</small>
            </div>

            <div v-if="form.customer_kind === 'individual'" class="form-group full customer-lookup-card">
              <div class="customer-lookup-head">
                <div>
                  <label class="form-label">Client</label>
                  <small>Rechercher par nom ou téléphone, puis sélectionner ou créer rapidement.</small>
                </div>
                <button type="button" class="btn btn-outline btn-sm" @click="toggleQuickCustomerForm">
                  <i class="fas fa-user-plus"></i>
                  {{ showQuickCustomerForm ? 'Fermer' : 'Nouveau client' }}
                </button>
              </div>
              <div class="customer-search-shell">
                <i class="fas fa-search customer-search-icon"></i>
                <input
                  v-model="customerSearch"
                  type="text"
                  class="form-input customer-search-input"
                  placeholder="Rechercher par nom ou téléphone"
                  @focus="openCustomerResults"
                />
              </div>
              <div v-if="customerResultsOpen" class="customer-results-list">
                <button
                  v-for="customer in customerSearchResults"
                  :key="customer.id"
                  type="button"
                  class="customer-result-item"
                  @click="selectCustomer(customer)"
                >
                  <strong>{{ customer.full_name || `${customer.first_name || ''} ${customer.last_name || ''}`.trim() }}</strong>
                  <span>{{ customer.phone || '-' }}<template v-if="customer.email"> • {{ customer.email }}</template></span>
                </button>
                <div v-if="loadingCustomers" class="customer-results-empty">Recherche des clients...</div>
                <div v-else-if="!customerSearchResults.length" class="customer-results-empty">
                  Aucun client trouvé. Utilisez <strong>Nouveau client</strong>.
                </div>
              </div>
              <div v-if="selectedCustomer" class="selected-customer-card">
                <div class="selected-customer-main">
                  <strong>{{ selectedCustomer.full_name || `${selectedCustomer.first_name || ''} ${selectedCustomer.last_name || ''}`.trim() }}</strong>
                  <span>{{ selectedCustomer.phone || '-' }}<template v-if="selectedCustomer.email"> • {{ selectedCustomer.email }}</template></span>
                  <span v-if="selectedCustomer.identity_number">{{ customerIdentitySummary(selectedCustomer) }}</span>
                </div>
                <button type="button" class="btn btn-outline btn-sm" @click="clearSelectedCustomer">Changer</button>
              </div>
            </div>

            <div v-if="form.customer_kind === 'individual' && showQuickCustomerForm" class="form-group full quick-customer-card">
              <div class="quick-customer-head">
                <strong>Nouveau client</strong>
                <span>Création rapide en moins de 30 secondes</span>
              </div>
              <div class="form-grid quick-customer-grid">
                <div class="form-group">
                  <label class="form-label">Nom</label>
                  <input v-model="quickCustomerForm.last_name" type="text" class="form-input" placeholder="Nom" />
                </div>
                <div class="form-group">
                  <label class="form-label">Prénom</label>
                  <input v-model="quickCustomerForm.first_name" type="text" class="form-input" placeholder="Prénom" />
                </div>
                <div class="form-group">
                  <label class="form-label">Téléphone</label>
                  <input v-model="quickCustomerForm.phone" type="text" class="form-input" placeholder="Ex: 79 00 00 00" />
                </div>
                <div class="form-group">
                  <label class="form-label">Email</label>
                  <input v-model="quickCustomerForm.email" type="email" class="form-input" placeholder="email@exemple.com" />
                </div>
                <div class="form-group">
                  <label class="form-label">Type de pièce</label>
                  <select v-model="quickCustomerForm.identity_type" class="form-select">
                    <option value="">Sélectionner</option>
                    <option v-for="option in guestIdTypeOptions" :key="`quick-${option.value}`" :value="option.value">{{ option.label }}</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">ID / Passeport</label>
                  <input v-model="quickCustomerForm.identity_number" type="text" class="form-input" placeholder="Numéro de pièce" />
                </div>
                <div class="form-group full">
                  <label class="form-label">Adresse</label>
                  <input v-model="quickCustomerForm.address" type="text" class="form-input" placeholder="Adresse (optionnel)" />
                </div>
                <div class="form-group full">
                  <label class="form-label">Notes</label>
                  <textarea v-model="quickCustomerForm.notes" class="form-textarea" rows="2" placeholder="Notes utiles (optionnel)"></textarea>
                </div>
              </div>
              <div class="quick-customer-actions">
                <small v-if="form.booking_type === 'room'">Pour une réservation de chambre, la pièce d'identité est obligatoire.</small>
                <button type="button" class="btn btn-primary btn-sm" :class="{ 'is-loading': savingCustomer }" :disabled="savingCustomer" @click="createQuickCustomer">
                  Enregistrer et sélectionner
                </button>
              </div>
            </div>

            <template v-if="form.customer_kind === 'individual'">
              <div class="form-group">
                <label class="form-label">Nom</label>
                <input v-model="form.customer_last_name" type="text" class="form-input" placeholder="Nom" required />
              </div>
              <div class="form-group">
                <label class="form-label">Prénom</label>
                <input v-model="form.customer_first_name" type="text" class="form-input" placeholder="Prénom" required />
              </div>
            </template>
            <template v-else>
              <div class="form-group full">
                <label class="form-label">Nom de l'organisation</label>
                <input v-model="form.organization_name" type="text" class="form-input" placeholder="Nom de l'organisation" required />
              </div>
              <div class="form-group full">
                <label class="form-label">Nom du contact</label>
                <input v-model="form.organization_contact_name" type="text" class="form-input" placeholder="Nom du contact" required />
              </div>
            </template>

            <div class="form-group">
              <label class="form-label">Email</label>
              <input v-model="form.customer_email" type="email" class="form-input" placeholder="email@exemple.com" />
            </div>
            <div class="form-group">
              <label class="form-label">Téléphone</label>
              <input v-model="form.customer_phone" type="text" class="form-input" placeholder="Ex: 79 00 00 00" />
            </div>
            </div>
          </div>
        </section>

        <section class="booking-form-section" :class="{ 'is-collapsed': collapsedSections.space }">
          <div class="booking-form-section-head">
            <span class="bfs-number">02</span>
            <div class="bfs-copy">
              <span class="bfs-kicker">Étape 2</span>
              <h4>Détails de la réservation</h4>
              <p v-show="!collapsedSections.space">Choisissez le type de réservation, l’espace concerné et les informations spécifiques au séjour.</p>
              <p v-show="collapsedSections.space" class="bfs-summary">
                <i class="fas" :class="form.booking_type === 'room' ? 'fa-bed' : 'fa-champagne-glasses'" aria-hidden="true"></i>
                <span>{{ sectionSummaries.space }}</span>
              </p>
            </div>
            <div class="bfs-actions">
              <span v-if="bookingStepDone.space" class="bfs-status">
                <i class="fas fa-circle-check"></i> Complété
              </span>
              <button
                type="button"
                class="bfs-toggle"
                :aria-expanded="!collapsedSections.space"
                aria-controls="booking-section-space"
                @click="toggleSection('space')"
              >
                <span>{{ collapsedSections.space ? 'Afficher' : 'Masquer' }}</span>
                <i class="fas" :class="collapsedSections.space ? 'fa-chevron-down' : 'fa-chevron-up'" aria-hidden="true"></i>
              </button>
            </div>
          </div>

          <div id="booking-section-space" v-show="!collapsedSections.space" class="bfs-body">
            <div class="form-grid booking-form-grid">
            <div class="form-group full">
              <label class="form-label">Type de réservation</label>
              <div class="booking-type-switch" role="group" aria-label="Type de réservation">
                <button
                  type="button"
                  :class="['bts-option', { active: form.booking_type === 'hall' }]"
                  :aria-pressed="form.booking_type === 'hall'"
                  @click="setBookingType('hall')"
                >
                  <span class="bts-icon"><i class="fas fa-champagne-glasses"></i></span>
                  <span class="bts-body">
                    <strong>Salle</strong>
                    <small>Événements &amp; réceptions</small>
                  </span>
                  <span class="bts-check" aria-hidden="true"><i class="fas fa-check"></i></span>
                </button>
                <button
                  type="button"
                  :class="['bts-option', { active: form.booking_type === 'room' }]"
                  :aria-pressed="form.booking_type === 'room'"
                  @click="setBookingType('room')"
                >
                  <span class="bts-icon"><i class="fas fa-bed"></i></span>
                  <span class="bts-body">
                    <strong>Chambre</strong>
                    <small>Séjour &amp; hébergement</small>
                  </span>
                  <span class="bts-check" aria-hidden="true"><i class="fas fa-check"></i></span>
                </button>
              </div>
            </div>
            <div v-if="form.booking_type === 'hall'" class="form-group">
              <label class="form-label">Salle</label>
              <select v-model="form.hall" class="form-select" required @change="onItemChange">
                <option v-for="h in halls" :key="h.id" :value="h.id">{{ h.name }}</option>
              </select>
            </div>
            <div v-if="form.booking_type === 'room'" class="form-group full">
              <div class="room-picker">
                <div class="room-picker-head">
                  <div class="room-picker-intro">
                    <span class="room-picker-icon"><i class="fas fa-door-open"></i></span>
                    <div class="room-picker-copy">
                      <div class="room-picker-title">
                        <label class="form-label">Chambres</label>
                        <span class="room-picker-count">{{ selectedRoomIds.length }}/{{ rooms.length }}</span>
                      </div>
                      <small>Sélectionnez une ou plusieurs chambres pour cette même réservation.</small>
                    </div>
                  </div>
                  <div class="room-picker-tools">
                    <div class="room-filter" role="group" aria-label="Filtrer les chambres">
                      <button
                        type="button"
                        :class="['room-filter-btn', { active: roomFilter === 'all' }]"
                        @click="roomFilter = 'all'"
                      >
                        Toutes <span>{{ rooms.length }}</span>
                      </button>
                      <button
                        type="button"
                        :class="['room-filter-btn', { active: roomFilter === 'available' }]"
                        @click="roomFilter = 'available'"
                      >
                        Disponibles <span>{{ availableRoomsCount }}</span>
                      </button>
                    </div>
                    <button
                      v-if="availableRoomsCount"
                      type="button"
                      class="room-select-all"
                      @click="toggleAllAvailableRooms"
                    >
                      <i :class="allAvailableSelected ? 'fas fa-square-minus' : 'fas fa-check-double'"></i>
                      {{ allAvailableSelected ? 'Tout décocher' : 'Tout cocher' }}
                    </button>
                  </div>
                </div>

                <div v-if="rooms.length && filteredRooms.length" class="room-picker-grid">
                  <label
                    v-for="r in filteredRooms"
                    :key="`room-option-${r.id}`"
                    :class="['room-tile', { selected: isRoomSelected(r.id), unavailable: isRoomUnavailable(r.id), maintenance: String(r.status || '') === 'maintenance' }]"
                  >
                    <input
                      type="checkbox"
                      class="room-tile-input"
                      :checked="isRoomSelected(r.id)"
                      :disabled="isRoomUnavailable(r.id)"
                      @change="toggleRoomSelection(r.id)"
                    />
                    <span class="room-tile-top">
                      <span class="room-tile-number">{{ r.room_number }}</span>
                      <span class="room-tile-check" aria-hidden="true"><i class="fas fa-check"></i></span>
                    </span>
                    <span class="room-tile-name">{{ r.name }}</span>
                    <span class="room-tile-tags">
                      <span class="room-tile-type">{{ roomTypeLabel(r.room_type) }}</span>
                      <span :class="['room-tile-status', roomStatusTone(r)]">
                        <i class="room-tile-dot" aria-hidden="true"></i>
                        {{ isRoomUnavailable(r.id) ? 'Indisponible' : roomStatusLabel(r.status) }}
                      </span>
                    </span>
                    <span class="room-tile-foot">
                      <span class="room-tile-price">{{ formatMoney(r.price_per_night) }}</span>
                      <span class="room-tile-unit">/ nuit</span>
                    </span>
                    <small v-if="roomBookedDatesSummary(r.id)" class="room-tile-booked">
                      <i class="fas fa-calendar-xmark" aria-hidden="true"></i>
                      <span>{{ roomBookedDatesSummary(r.id) }}</span>
                    </small>
                  </label>
                </div>

                <div v-if="!rooms.length" class="room-picker-empty">
                  <span class="room-picker-empty-icon"><i class="fas fa-bed"></i></span>
                  <div>
                    <strong>Aucune chambre enregistrée</strong>
                    <small>Ajoutez des chambres depuis le module chambres pour les retrouver ici.</small>
                  </div>
                </div>

                <div v-else-if="!filteredRooms.length" class="room-picker-empty">
                  <span class="room-picker-empty-icon"><i class="fas fa-moon"></i></span>
                  <div>
                    <strong>Aucune chambre disponible sur cette période</strong>
                    <small>Affichez toutes les chambres pour consulter leurs disponibilités.</small>
                  </div>
                  <button type="button" class="btn btn-outline btn-sm" @click="roomFilter = 'all'">Tout afficher</button>
                </div>

                <div v-if="selectedRooms.length" class="room-picker-selection">
                  <span class="room-picker-selection-label"><i class="fas fa-check-double"></i> Sélection</span>
                  <button
                    v-for="room in selectedRooms"
                    :key="`room-selected-${room.id}`"
                    type="button"
                    class="room-selected-chip"
                    :title="`Retirer la chambre ${room.room_number}`"
                    @click.prevent="deselectRoom(room.id)"
                  >
                    <strong>{{ room.room_number }}</strong>
                    <span>{{ room.name }}</span>
                    <i class="fas fa-xmark" aria-hidden="true"></i>
                  </button>
                  <button type="button" class="room-selection-clear" @click="clearRoomSelection">
                    Effacer
                  </button>
                </div>
              </div>
              <small class="form-hint" v-if="!selectedRoomIds.length">Choisissez au moins une chambre.</small>
              <small class="form-hint" v-else-if="selectedRoomIds.length > 1">Toutes les chambres sélectionnées resteront dans une seule réservation, avec une seule facture.</small>
            </div>
            <div v-if="form.booking_type === 'room' && selectedRooms.length" class="form-group full room-booking-note">
              <div class="room-booking-note-head">
                <strong>{{ selectedRoomsSummary }}</strong>
                <span class="status-pill">{{ selectedRooms.length }} chambre{{ selectedRooms.length > 1 ? 's' : '' }}</span>
              </div>
              <small v-if="form.customer_kind === 'organization'">Réservation au nom d'une organisation: les personnes hébergées seront enregistrées au check-in pour chaque chambre.</small>
              <small v-else>Pour une chambre, sélectionnez ou créez d'abord le client. Les pièces d'identité seront demandées au check-in, pas pendant la réservation.</small>
            </div>
            <div v-if="form.booking_type === 'hall'" class="form-group">
              <label class="form-label">Type d'événement</label>
              <select v-model="form.event_type" class="form-select" required>
                <option v-for="eventOption in eventTypeOptions" :key="eventOption" :value="eventOption">{{ eventOption }}</option>
              </select>
            </div>
            <div v-if="form.booking_type === 'hall' && isOtherEventType" class="form-group full">
              <label class="form-label">Détails de l'événement</label>
              <textarea
                v-model="form.event_type_other"
                class="form-textarea"
                rows="3"
                required
                placeholder="Précisez le type d'événement"
              ></textarea>
            </div>
            <template v-if="form.booking_type === 'room'">
              <div class="form-group full organization-room-note">
                <strong>Informations voyageurs au check-in</strong>
                <small>Les noms des personnes hébergées ainsi que leurs pièces d'identité seront saisis à l'arrivée, chambre par chambre.</small>
              </div>
              <div v-if="formStayHistory.length" class="form-group full stay-history-card">
                <div class="stay-history-head">
                  <strong>Historique de séjour</strong>
                  <span>{{ formStayHistory.length }} séjour(s)</span>
                </div>
                <div class="stay-history-list compact">
                  <div v-for="stay in formStayHistory" :key="`form-stay-${stay.id}`" class="stay-history-item">
                    <strong>{{ stay.room_display || '-' }}</strong>
                    <span>{{ stay.start_date }} → {{ stay.end_date }}</span>
                    <span>{{ getStatusTranslation(stay.status) }}</span>
                    <span>Check-in: {{ stay.checked_in_at ? formatDateTime(stay.checked_in_at) : 'Non effectué' }}</span>
                    <span>Check-out: {{ stay.checked_out_at ? formatDateTime(stay.checked_out_at) : 'Non effectué' }}</span>
                  </div>
                </div>
              </div>
            </template>
            </div>
          </div>
        </section>

        <section class="booking-form-section" :class="{ 'is-collapsed': collapsedSections.period }">
          <div class="booking-form-section-head">
            <span class="bfs-number">03</span>
            <div class="bfs-copy">
              <span class="bfs-kicker">Étape 3</span>
              <h4>Période et montant</h4>
              <p v-show="!collapsedSections.period">Choisissez les dates, ajoutez les services utiles et validez le total calculé automatiquement.</p>
              <p v-show="collapsedSections.period" class="bfs-summary">
                <i class="fas fa-calendar-day" aria-hidden="true"></i>
                <span>{{ sectionSummaries.period }}</span>
              </p>
            </div>
            <div class="bfs-actions">
              <span v-if="bookingStepDone.period" class="bfs-status">
                <i class="fas fa-circle-check"></i> Complété
              </span>
              <button
                type="button"
                class="bfs-toggle"
                :aria-expanded="!collapsedSections.period"
                aria-controls="booking-section-period"
                @click="toggleSection('period')"
              >
                <span>{{ collapsedSections.period ? 'Afficher' : 'Masquer' }}</span>
                <i class="fas" :class="collapsedSections.period ? 'fa-chevron-down' : 'fa-chevron-up'" aria-hidden="true"></i>
              </button>
            </div>
          </div>

          <div id="booking-section-period" v-show="!collapsedSections.period" class="bfs-body">
            <div class="form-grid booking-form-grid">
            <div class="form-group full">
              <AdminDateRangeSelector
                v-model:startDate="form.start_date"
                v-model:endDate="form.end_date"
                :booked-dates="calendarRanges"
                :booking-type="form.booking_type"
                :is-editing="isEditing"
              />
            </div>

            <div v-if="showRoomAddonsSection" class="form-group full addons-section room-addons-section">
              <div class="addons-head">
                <strong>Services par chambre</strong>
                <span v-if="addonsTotal > 0" class="addons-total">+ {{ formatMoney(addonsTotal) }}</span>
              </div>
              <div class="room-service-groups">
                <section
                  v-for="group in roomServiceGroups"
                  :key="`room-services-${group.room.id}`"
                  class="room-service-group"
                >
                  <div class="room-service-group-head">
                    <div class="rsg-room">
                      <span class="rsg-badge">{{ group.room.room_number }}</span>
                      <div class="rsg-copy">
                        <strong>{{ group.room.name }}</strong>
                        <small :class="['room-tile-status', roomStatusTone(group.room), 'rsg-status']">
                          <i class="room-tile-dot" aria-hidden="true"></i>
                          {{ roomStatusLabel(group.room.status) }}
                        </small>
                      </div>
                    </div>
                    <span class="rsg-count">{{ group.services.length }} service{{ group.services.length > 1 ? 's' : '' }}</span>
                  </div>

                  <div v-if="group.services.length" class="room-service-flex">
                    <template v-for="service in group.services" :key="`${group.room.id}-${service.name}`">
                      <article v-if="!service.has_subservices" class="room-service-card" :class="{ 'is-active': isRoomServiceSelected(group.room.id, service.name) }">
                        <div class="room-service-card-top">
                          <strong>{{ service.name }}</strong>
                          <span>{{ formatMoney(service.price) }}</span>
                        </div>
                        <div class="room-service-card-bottom">
                          <span v-if="isRoomServiceSelected(group.room.id, service.name)" class="rsc-line-total">
                            {{ formatMoney(getRoomServiceQuantity(group.room.id, service.name) * service.price) }}
                          </span>
                          <small v-else>Quantité</small>
                          <div class="room-service-stepper">
                            <button
                              type="button"
                              class="room-service-step-btn"
                              :disabled="getRoomServiceQuantity(group.room.id, service.name) <= 0"
                              @click="changeRoomServiceQuantity(group.room.id, service, -1)"
                            >
                              <i class="fas fa-minus"></i>
                            </button>
                            <span class="room-service-qty">{{ getRoomServiceQuantity(group.room.id, service.name) }}</span>
                            <button
                              type="button"
                              class="room-service-step-btn"
                              @click="changeRoomServiceQuantity(group.room.id, service, 1)"
                            >
                              <i class="fas fa-plus"></i>
                            </button>
                          </div>
                        </div>
                      </article>

                      <article v-else class="room-service-card room-service-card-stack">
                        <div class="room-service-card-top">
                          <strong>{{ service.name }}</strong>
                          <span>Sous-services</span>
                        </div>
                        <div class="room-subservice-flex">
                          <div
                            v-for="sub in (service.subservices || [])"
                            :key="`${group.room.id}-${service.name}-${sub.name}`"
                            class="room-subservice-card"
                            :class="{ 'is-active': isRoomSubserviceSelected(group.room.id, service.name, sub.name) }"
                          >
                            <div class="room-subservice-top">
                              <strong>{{ sub.name }}</strong>
                              <span>{{ formatMoney(sub.price) }}</span>
                            </div>
                            <div class="room-service-card-bottom">
                              <span v-if="isRoomSubserviceSelected(group.room.id, service.name, sub.name)" class="rsc-line-total">
                                {{ formatMoney(getRoomSubserviceQuantity(group.room.id, service.name, sub.name) * sub.price) }}
                              </span>
                              <small v-else>Quantité</small>
                              <div class="room-service-stepper">
                                <button
                                  type="button"
                                  class="room-service-step-btn"
                                  :disabled="getRoomSubserviceQuantity(group.room.id, service.name, sub.name) <= 0"
                                  @click="changeRoomSubserviceQuantity(group.room.id, service.name, sub, -1)"
                                >
                                  <i class="fas fa-minus"></i>
                                </button>
                                <span class="room-service-qty">{{ getRoomSubserviceQuantity(group.room.id, service.name, sub.name) }}</span>
                                <button
                                  type="button"
                                  class="room-service-step-btn"
                                  @click="changeRoomSubserviceQuantity(group.room.id, service.name, sub, 1)"
                                >
                                  <i class="fas fa-plus"></i>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </article>
                    </template>
                  </div>

                  <div v-else class="addons-empty-state room-addons-empty">
                    <strong>Aucun service sur cette chambre</strong>
                    <small>Ajoutez les services depuis la fiche de la chambre pour les rendre disponibles ici.</small>
                  </div>
                </section>
              </div>
            </div>

            <div v-if="showHallAddonsSection" class="form-group full addons-section">
              <div class="addons-head">
                <strong>Services additionnels</strong>
                <span v-if="addonsTotal > 0" class="addons-total">+ {{ formatMoney(addonsTotal) }}</span>
              </div>
              <div v-if="itemAdditionalServices.length" class="addons-list">
                <div v-for="service in itemAdditionalServices" :key="service.name" class="addon-item">
                  <div v-if="!service.has_subservices" class="addon-line">
                    <label :class="['addon-toggle', { 'is-active': isServiceSelected(service.name) }]">
                      <input
                        type="checkbox"
                        :checked="isServiceSelected(service.name)"
                        @change="toggleSimpleService(service)"
                      />
                      <span class="toggle-switch" aria-hidden="true">
                        <span class="toggle-knob"></span>
                      </span>
                      <span class="addon-toggle-copy">
                        <strong>{{ service.name }}</strong>
                        <small>{{ isServiceSelected(service.name) ? 'Service ajoute a la reservation.' : 'Activer pour ajouter ce service.' }}</small>
                      </span>
                    </label>
                    <div class="addon-side">
                      <div class="addon-side-top">
                        <strong class="addon-price">{{ formatMoney(service.price) }}</strong>
                        <span class="addon-unit">Par unité</span>
                      </div>
                      <div class="addon-qty-control" :class="{ 'is-disabled': !isServiceSelected(service.name) }" @click.stop>
                        <span class="addon-qty-label">Qté</span>
                        <div class="addon-stepper">
                          <button
                            type="button"
                            class="addon-step-btn"
                            :disabled="!isServiceSelected(service.name) || getServiceQuantity(service.name) <= 1"
                            @click.stop="changeSimpleServiceQuantity(service.name, -1)"
                          >
                            <i class="fas fa-minus"></i>
                          </button>
                          <input
                            :value="getServiceQuantity(service.name)"
                            type="number"
                            min="1"
                            step="1"
                            class="addon-qty-input"
                            :disabled="!isServiceSelected(service.name)"
                            @click.stop
                            @input="updateSimpleServiceQuantity(service.name, $event.target.value)"
                          />
                          <button
                            type="button"
                            class="addon-step-btn"
                            :disabled="!isServiceSelected(service.name)"
                            @click.stop="changeSimpleServiceQuantity(service.name, 1)"
                          >
                            <i class="fas fa-plus"></i>
                          </button>
                        </div>
                      </div>
                      <strong v-if="isServiceSelected(service.name)" class="addon-line-total">Sous-total {{ formatMoney(getServiceLineTotal(service)) }}</strong>
                    </div>
                  </div>
                  <div v-else class="addon-sub-block">
                    <div class="addon-sub-head">
                      <strong>{{ service.name }}</strong>
                      <span class="muted-line">Choisissez les sous-services</span>
                    </div>
                    <div class="addon-subs">
                      <div
                        v-for="sub in (service.subservices || [])"
                        :key="`${service.name}-${sub.name}`"
                        class="addon-sub-row"
                      >
                        <label
                          :class="['addon-toggle', 'addon-sub-line', { 'is-active': isSubserviceSelected(service.name, sub.name) }]"
                        >
                          <input
                            type="checkbox"
                            :checked="isSubserviceSelected(service.name, sub.name)"
                            @change="toggleSubservice(service.name, sub.name)"
                          />
                          <span class="toggle-switch" aria-hidden="true">
                            <span class="toggle-knob"></span>
                          </span>
                          <span class="addon-toggle-copy">
                            <strong>{{ sub.name }}</strong>
                            <small>{{ isSubserviceSelected(service.name, sub.name) ? 'Sous-service selectionne.' : 'Activer pour ajouter ce sous-service.' }}</small>
                          </span>
                        </label>
                        <div class="addon-side">
                          <div class="addon-side-top">
                            <strong class="addon-price">{{ formatMoney(sub.price) }}</strong>
                            <span class="addon-unit">Par unité</span>
                          </div>
                          <div class="addon-qty-control" :class="{ 'is-disabled': !isSubserviceSelected(service.name, sub.name) }" @click.stop>
                            <span class="addon-qty-label">Qté</span>
                            <div class="addon-stepper">
                              <button
                                type="button"
                                class="addon-step-btn"
                                :disabled="!isSubserviceSelected(service.name, sub.name) || getSubserviceQuantity(service.name, sub.name) <= 1"
                                @click.stop="changeSubserviceQuantity(service.name, sub.name, -1)"
                              >
                                <i class="fas fa-minus"></i>
                              </button>
                              <input
                                :value="getSubserviceQuantity(service.name, sub.name)"
                                type="number"
                                min="1"
                                step="1"
                                class="addon-qty-input"
                                :disabled="!isSubserviceSelected(service.name, sub.name)"
                                @click.stop
                                @input="updateSubserviceQuantity(service.name, sub.name, $event.target.value)"
                              />
                              <button
                                type="button"
                                class="addon-step-btn"
                                :disabled="!isSubserviceSelected(service.name, sub.name)"
                                @click.stop="changeSubserviceQuantity(service.name, sub.name, 1)"
                              >
                                <i class="fas fa-plus"></i>
                              </button>
                            </div>
                          </div>
                          <strong v-if="isSubserviceSelected(service.name, sub.name)" class="addon-line-total">Sous-total {{ formatMoney(getSubserviceLineTotal(service.name, sub)) }}</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div v-else class="addons-empty-state">
                <strong>{{ addonsEmptyTitle }}</strong>
                <small>{{ addonsEmptyHint }}</small>
              </div>
            </div>

            <!-- Modern Financial & Discount Card -->
            <div class="pricing-discount-panel form-group full">
              <div class="pdp-header">
                <div class="pdp-header-left">
                  <div class="pdp-icon-box">
                    <i class="fas fa-percent"></i>
                  </div>
                  <div>
                    <h5 class="pdp-title">{{ canManageBookingDiscount ? 'Remise & Tarification Finale' : 'Tarification Finale' }}</h5>
                    <p class="pdp-subtitle">{{ canManageBookingDiscount ? 'Appliquez une réduction et vérifiez le montant total net calculé.' : 'Vérifiez le montant total net calculé pour cette réservation.' }}</p>
                  </div>
                </div>
                <label v-if="canManageBookingDiscount" class="pdp-discount-toggle" :class="{ 'is-active': discountEnabled }">
                  <input
                    type="checkbox"
                    :checked="discountEnabled"
                    @change="setDiscountEnabled($event.target.checked)"
                  />
                  <span class="pdp-discount-toggle-track" aria-hidden="true">
                    <span class="pdp-discount-toggle-knob"></span>
                  </span>
                  <span class="pdp-discount-toggle-copy">
                    <strong>{{ discountEnabled ? 'Remise activée' : 'Tarif standard' }}</strong>
                    <small>{{ discountEnabled ? 'Afficher les champs de remise' : 'Aucune remise appliquée' }}</small>
                  </span>
                </label>
              </div>

              <div class="pdp-body-grid" :class="{ 'is-discount-disabled': !showDiscountEditor }">
                <!-- Left: Discount Controls -->
                <div v-if="showDiscountEditor" class="pdp-control-card">
                  <div class="pdp-field-group">
                    <div class="pdp-field-header">
                      <label class="pdp-label">
                        <i class="fas fa-tag" style="color: #10b981;"></i>
                        <span>Remise accordée</span>
                      </label>
                      <button
                        v-if="Number(form.discount_amount || 0) > 0"
                        type="button"
                        class="pdp-clear-btn"
                        @click="clearDiscount"
                        title="Effacer la remise"
                      >
                        <i class="fas fa-times-circle"></i> Réinitialiser
                      </button>
                    </div>

                    <div class="pdp-input-wrapper">
                      <span class="pdp-input-icon"><i class="fas fa-minus" style="color: #10b981;"></i></span>
                      <input
                        v-model="discountAmountInput"
                        inputmode="numeric"
                        type="text"
                        class="pdp-input pdp-input-amount"
                        placeholder="0"
                      />
                      <span class="pdp-input-suffix">FBU</span>
                    </div>

                    <!-- Quick % Discount Presets -->
                    <div class="pdp-presets">
                      <span class="pdp-presets-label">Raccourcis:</span>
                      <div class="pdp-presets-list">
                        <button
                          v-for="pct in [5, 10, 15, 20, 25]"
                          :key="pct"
                          type="button"
                          class="pdp-preset-btn"
                          :class="{ 'is-active': Number(grossBookingAmount) > 0 && Math.round(Number(grossBookingAmount) * (pct / 100)) === Number(form.discount_amount || 0) }"
                          @click="applyQuickDiscountPercent(pct)"
                        >
                          {{ pct }}%
                        </button>
                      </div>
                    </div>
                  </div>

                  <div class="pdp-field-group pdp-reason-group">
                    <label class="pdp-label">
                      <i class="fas fa-comment-dots" style="color: #94a3b8;"></i>
                      <span>Motif de la remise (optionnel)</span>
                    </label>
                    <div class="pdp-input-wrapper">
                      <input
                        v-model="form.discount_reason"
                        type="text"
                        class="pdp-input pdp-input-reason"
                        placeholder="Ex: Client fidèle, Accord commercial, Promotion..."
                      />
                    </div>
                  </div>
                </div>

                <!-- Right: Final Total Hero Card -->
                <div class="pdp-hero-card">
                  <div class="pdp-hero-top">
                    <span class="pdp-hero-label">
                      <i class="fas fa-receipt"></i> Montant Net Final
                    </span>
                    <span v-if="isEditing" class="pdp-edit-badge">
                      <i class="fas fa-pen"></i> Mode édition
                    </span>
                    <span v-else class="pdp-auto-badge">
                      <i class="fas fa-bolt"></i> Calcul auto
                    </span>
                  </div>

                  <div class="pdp-hero-amount-box">
                    <template v-if="isEditing">
                      <div class="pdp-input-wrapper pdp-edit-total-wrap">
                        <input
                          v-model="totalPriceInput"
                          inputmode="numeric"
                          type="text"
                          class="pdp-input pdp-hero-edit-input"
                          required
                        />
                        <span class="pdp-input-suffix pdp-hero-suffix">FBU</span>
                      </div>
                    </template>
                    <template v-else>
                      <div class="pdp-hero-val-wrap">
                        <span class="pdp-hero-val">{{ formatMoney(form.total_price || 0) }}</span>
                      </div>
                    </template>
                  </div>

                  <!-- Mini Financial Summary Strip -->
                  <div class="pdp-mini-summary">
                    <div class="pdp-summary-row">
                      <span class="pdp-summary-k">Montant brut</span>
                      <span class="pdp-summary-v">{{ formatMoney(grossBookingAmount) }}</span>
                    </div>
                    <div v-if="canManageBookingDiscount && Number(form.discount_amount || 0) > 0" class="pdp-summary-row pdp-summary-discount">
                      <span class="pdp-summary-k"><i class="fas fa-tag"></i> Déduction remise</span>
                      <span class="pdp-summary-v">-{{ formatMoney(form.discount_amount) }}</span>
                    </div>
                    <div class="pdp-summary-row" v-if="daysCount > 0">
                      <span class="pdp-summary-k">Tarif de base</span>
                      <span class="pdp-summary-v">{{ daysCount }} {{ form.booking_type === 'hall' ? 'jour(s)' : 'nuit(s)' }} × {{ formatMoney(pricePerUnit) }}</span>
                    </div>
                  </div>

                  <div class="pdp-hero-hint">
                    <i class="fas fa-info-circle"></i>
                    <span>Montant synchronisé automatiquement selon la période, les services et la remise.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </div>
        </section>

        <div class="booking-recap">
          <div class="booking-recap-head">
            <div class="booking-recap-heading">
              <span class="booking-recap-eyebrow"><i class="fas fa-receipt" aria-hidden="true"></i> Récapitulatif</span>
              <h4>Montant de la réservation</h4>
              <p>Vérifiez le détail du calcul avant d’enregistrer la réservation.</p>
            </div>
            <div class="booking-recap-total">
              <span>Total à payer</span>
              <strong>{{ formatMoney(form.total_price || 0) }}</strong>
            </div>
          </div>

          <div class="booking-recap-body">
            <div class="booking-recap-lines">
              <template v-if="formAppliesTVA">
                <span class="breakdown-line"><span class="breakdown-label">Hébergement (HT)</span><span class="breakdown-value">{{ formatMoney(formBaseAccomodationHT) }}</span></span>
                <span class="breakdown-line" v-if="formAddonsAmount > 0"><span class="breakdown-label">Services additionnels</span><span class="breakdown-value">{{ formatMoney(formAddonsAmount) }}</span></span>
                <span class="breakdown-line dotted"><span class="breakdown-label">Sous-total brut HT</span><span class="breakdown-value">{{ formatMoney(formBaseAccomodationHT + formAddonsAmount) }}</span></span>
                <span class="breakdown-line discount-line" v-if="canManageBookingDiscount && Number(form.discount_amount || 0) > 0">
                  <span class="breakdown-label"><i class="fas fa-tag" aria-hidden="true"></i> Remise accordée {{ form.discount_reason ? `(${form.discount_reason})` : '' }}</span>
                  <span class="breakdown-value discount-value">-{{ formatMoney(form.discount_amount) }}</span>
                </span>
                <span class="breakdown-line dotted" v-if="canManageBookingDiscount && Number(form.discount_amount || 0) > 0"><span class="breakdown-label">Sous-total net HT</span><span class="breakdown-value">{{ formatMoney(formSubtotalHT) }}</span></span>
                <span class="breakdown-line tcsth-line"><span class="breakdown-label">TCSTH {{ TVA_RATE_PCT }}% (incluse sur hébergement)</span><span class="breakdown-value tcsth-value">{{ formatMoney(formTvaAmount) }}</span></span>
                <span class="breakdown-line breakdown-total-line"><span class="breakdown-label">Total TTC</span><span class="breakdown-value">{{ formatMoney(form.total_price || 0) }}</span></span>
              </template>
              <template v-else>
                <span class="breakdown-line" v-if="baseBookingAmount > 0"><span class="breakdown-label">Salle (jour)</span><span class="breakdown-value">{{ formatMoney(baseBookingAmount) }}</span></span>
                <span class="breakdown-line" v-if="formAddonsAmount > 0"><span class="breakdown-label">Services additionnels</span><span class="breakdown-value">{{ formatMoney(formAddonsAmount) }}</span></span>
                <span class="breakdown-line dotted" v-if="canManageBookingDiscount && Number(form.discount_amount || 0) > 0"><span class="breakdown-label">Sous-total brut</span><span class="breakdown-value">{{ formatMoney(baseBookingAmount + formAddonsAmount) }}</span></span>
                <span class="breakdown-line discount-line" v-if="canManageBookingDiscount && Number(form.discount_amount || 0) > 0">
                  <span class="breakdown-label"><i class="fas fa-tag" aria-hidden="true"></i> Remise accordée {{ form.discount_reason ? `(${form.discount_reason})` : '' }}</span>
                  <span class="breakdown-value discount-value">-{{ formatMoney(form.discount_amount) }}</span>
                </span>
                <span class="breakdown-line breakdown-total-line"><span class="breakdown-label">Montant total net</span><span class="breakdown-value">{{ formatMoney(form.total_price || 0) }}</span></span>
              </template>
            </div>

            <div class="booking-recap-kpis">
              <div class="recap-kpi">
                <span class="recap-kpi-label"><i class="fas fa-layer-group" aria-hidden="true"></i> Base</span>
                <strong>{{ formatMoney(baseBookingAmount) }}</strong>
              </div>
              <div class="recap-kpi" v-if="canManageBookingDiscount && Number(form.discount_amount || 0) > 0">
                <span class="recap-kpi-label"><i class="fas fa-tag" aria-hidden="true"></i> Remise</span>
                <strong class="is-positive">-{{ formatMoney(form.discount_amount) }}</strong>
              </div>
              <div class="recap-kpi">
                <span class="recap-kpi-label"><i class="fas fa-concierge-bell" aria-hidden="true"></i> Services</span>
                <strong>{{ selectedAddonsCount }} unité{{ selectedAddonsCount > 1 ? 's' : '' }}</strong>
              </div>
              <div class="recap-kpi">
                <span class="recap-kpi-label"><i class="fas fa-plus" aria-hidden="true"></i> Supplément</span>
                <strong>{{ formatMoney(addonsTotal) }}</strong>
              </div>
              <div class="recap-kpi">
                <span class="recap-kpi-label"><i class="fas fa-moon" aria-hidden="true"></i> Durée</span>
                <strong>{{ daysCount > 0 ? `${daysCount} ${form.booking_type === 'room' ? 'nuit(s)' : 'jour(s)'}` : 'Non définie' }}</strong>
              </div>
            </div>
          </div>

          <p class="booking-recap-hint">
            <i class="fas fa-circle-info" aria-hidden="true"></i>
            <span v-if="formAppliesTVA">TCSTH 5% (Taxe Consommation Services Tarifs Hébergement) — déjà incluse dans le prix de la chambre (nuitées). Les services additionnels ne sont pas soumis à cette taxe.</span>
            <span v-else>Le montant total se met à jour automatiquement selon la salle, la période, les services ajoutés et la remise éventuelle.</span>
          </p>
        </div>
      </form>
      <template #footer>
        <div class="booking-modal-footer">
          <div class="bmf-total">
            <span class="bmf-total-label"><i class="fas fa-receipt"></i> Total</span>
            <strong class="bmf-total-value">{{ formatMoney(form.total_price || 0) }}</strong>
            <span v-if="daysCount" class="bmf-total-hint">{{ daysCount }} {{ form.booking_type === 'room' ? 'nuit(s)' : 'jour(s)' }}</span>
          </div>
          <div class="bmf-actions">
            <button class="btn btn-outline" @click="showFormModal = false">Annuler</button>
            <button class="btn btn-primary" :class="{ 'is-loading': savingBooking }" :disabled="savingBooking" @click="saveBooking">{{ isEditing ? 'Mettre à jour' : 'Créer' }}</button>
          </div>
        </div>
      </template>
    </AdminAppModal>

    <!-- View Modal -->
    <AdminAppModal v-model="showViewModal" title="Détails de la réservation" width="640px">
      <div v-if="selectedBooking" class="entity-view-modal">
        <div class="entity-view-hero">
          <div class="entity-view-avatar">{{ String(selectedBooking.customer_name || 'RE').trim().slice(0, 2).toUpperCase() }}</div>
          <div class="entity-view-main">
            <div class="entity-view-code">{{ getBookingDisplayId(selectedBooking) }}</div>
            <h3>{{ selectedBooking.customer_name }}</h3>
            <p>{{ selectedBooking.booking_type === 'hall' ? selectedBooking.hall_name : selectedBooking.room_display }} • {{ selectedBooking.event_type }}</p>
          </div>
          <div class="entity-view-badges">
            <span :class="['badge', getBadgeClass(selectedBooking.status)]">{{ getStatusTranslation(selectedBooking.status) }}</span>
            <span class="badge badge-info">{{ formatMoney(selectedBooking.total_price) }}</span>
          </div>
        </div>

        <div class="entity-view-grid">
          <section class="entity-view-card">
            <div class="entity-view-card-title">Réservation</div>
            <div class="entity-view-list">
              <div class="entity-view-item"><span class="entity-view-label">Email</span><span class="entity-view-value">{{ selectedBooking.customer_email || '-' }}</span></div>
              <div class="entity-view-item"><span class="entity-view-label">Téléphone</span><span class="entity-view-value">{{ selectedBooking.customer_phone || '-' }}</span></div>
              <div v-if="selectedBooking.customer_kind === 'organization'" class="entity-view-item"><span class="entity-view-label">Organisation</span><span class="entity-view-value">{{ selectedBooking.organization_name || selectedBooking.customer_name || '-' }}</span></div>
              <div v-if="selectedBooking.customer_kind === 'organization'" class="entity-view-item"><span class="entity-view-label">Contact</span><span class="entity-view-value">{{ selectedBooking.organization_contact_name || selectedBooking.guest_full_name || '-' }}</span></div>
              <div class="entity-view-item"><span class="entity-view-label">{{ selectedBooking.booking_type === 'hall' ? 'Salle' : 'Chambre' }}</span><span class="entity-view-value">{{ selectedBooking.booking_type === 'hall' ? selectedBooking.hall_name : selectedBooking.room_display || 'N/A' }}</span></div>
              <div v-if="selectedBooking.booking_type === 'room'" class="entity-view-item"><span class="entity-view-label">Statut chambre</span><span class="entity-view-value">{{ roomStatusLabel(selectedBooking.room_status) }}</span></div>
              <div class="entity-view-item"><span class="entity-view-label">Événement</span><span class="entity-view-value">{{ selectedBooking.event_type }}</span></div>
              <div class="entity-view-item"><span class="entity-view-label">Période</span><span class="entity-view-value">{{ formatDateRange(selectedBooking.start_date, selectedBooking.end_date) }}</span></div>
              <div v-if="_tvaAppliesFor(selectedBooking)" class="entity-view-item"><span class="entity-view-label">Sous-total HT</span><span class="entity-view-value">{{ formatMoney(selectedBookingSubtotalHT) }}</span></div>
              <div v-if="_tvaAppliesFor(selectedBooking)" class="entity-view-item"><span class="entity-view-label">TCSTH {{ selectedBookingTvaRate }}% (sur hébergement)</span><span class="entity-view-value" style="color:#92400e;font-weight:700;">{{ formatMoney(selectedBookingTvaAmount) }}</span></div>
              <div v-if="Number(selectedBooking.discount_amount || 0) > 0" class="entity-view-item">
                <span class="entity-view-label">Total brut</span>
                <span class="entity-view-value">{{ formatMoney(Number(selectedBooking.total_price || 0) + Number(selectedBooking.discount_amount || 0)) }}</span>
              </div>
              <div v-if="Number(selectedBooking.discount_amount || 0) > 0" class="entity-view-item">
                <span class="entity-view-label">Remise accordée</span>
                <span class="entity-view-value discount-text-highlight">
                  -{{ formatMoney(selectedBooking.discount_amount) }}
                  <span v-if="selectedBooking.discount_reason" class="discount-sub-reason">({{ selectedBooking.discount_reason }})</span>
                </span>
              </div>
              <div class="entity-view-item"><span class="entity-view-label">{{ _tvaAppliesFor(selectedBooking) ? 'Montant total TTC' : 'Montant total' }}</span><span class="entity-view-value">{{ formatMoney(selectedBooking.total_price) }}</span></div>
              <div v-if="Number(selectedBooking.addons_total || 0) > 0" class="entity-view-item"><span class="entity-view-label">Services additionnels (inclus TTC)</span><span class="entity-view-value">{{ formatMoney(selectedBooking.addons_total) }}</span></div>
            </div>
          </section>

          <section class="entity-view-card">
            <div class="entity-view-card-title">Suivi administratif</div>
            <div class="entity-view-list">
              <div class="entity-view-item"><span class="entity-view-label">Statut</span><span class="entity-view-value">{{ getStatusTranslation(selectedBooking.status) }}</span></div>
              <div v-if="selectedBooking.booking_type === 'room'" class="entity-view-item"><span class="entity-view-label">Client hébergé</span><span class="entity-view-value">{{ selectedBooking.guest_full_name || selectedBooking.customer_name }}</span></div>
              <div v-if="selectedBooking.booking_type === 'room' && selectedBooking.customer_kind !== 'organization'" class="entity-view-item"><span class="entity-view-label">Pièce</span><span class="entity-view-value">{{ guestIdSummary(selectedBooking) }}</span></div>
              <div v-if="selectedBooking.booking_type === 'room'" class="entity-view-item"><span class="entity-view-label">Check-in</span><span class="entity-view-value">{{ selectedBooking.checked_in_at ? formatDateTime(selectedBooking.checked_in_at) : 'Non effectué' }}</span></div>
              <div v-if="selectedBooking.booking_type === 'room'" class="entity-view-item"><span class="entity-view-label">Check-out</span><span class="entity-view-value">{{ selectedBooking.checked_out_at ? formatDateTime(selectedBooking.checked_out_at) : 'Non effectué' }}</span></div>
              <div class="entity-view-item"><span class="entity-view-label">Créé le</span><span class="entity-view-value">{{ formatDisplayDate(selectedBooking.created_at) }}</span></div>
              <div class="entity-view-item"><span class="entity-view-label">Créé par</span><span class="entity-view-value">{{ selectedBooking.created_by_name || '-' }}</span></div>
              <div class="entity-view-item"><span class="entity-view-label">Dernière action</span><span class="entity-view-value">{{ selectedBooking.updated_by_name || selectedBooking.created_by_name || '-' }}</span></div>
              <div v-if="selectedBooking.cancellation_note" class="entity-view-item">
                <span class="entity-view-label">Note d'annulation</span>
                <span class="entity-view-value" style="white-space: pre-line;">{{ selectedBooking.cancellation_note }}</span>
              </div>
            </div>
          </section>

          <section v-if="selectedBooking.booking_type === 'room'" class="entity-view-card entity-view-card-full">
            <div class="entity-view-card-title">Historique de séjour</div>
            <div v-if="!selectedBooking.stay_history?.length" class="entity-view-empty">Aucun séjour précédent trouvé</div>
            <div v-else class="stay-history-list">
              <div v-for="stay in selectedBooking.stay_history" :key="`stay-${stay.id}`" class="stay-history-item">
                <strong>{{ stay.room_display || '-' }}</strong>
                <span>{{ stay.start_date }} → {{ stay.end_date }}</span>
                <span>{{ getStatusTranslation(stay.status) }}</span>
                <span>Check-in: {{ stay.checked_in_at ? formatDateTime(stay.checked_in_at) : 'Non effectué' }}</span>
                <span>Check-out: {{ stay.checked_out_at ? formatDateTime(stay.checked_out_at) : 'Non effectué' }}</span>
              </div>
            </div>
          </section>

          <section v-if="selectedBooking.additional_services_selected?.length" class="entity-view-card entity-view-card-full">
            <div class="entity-view-card-title">Détails services</div>
            <div class="services-preview">
              <div
                v-for="(svc, idx) in selectedBooking.additional_services_selected"
                :key="`${svc.name}-${idx}`"
                class="service-preview-item"
              >
                <div class="service-preview-title">
                  <strong>{{ svc.name }}</strong>
                  <span v-if="!svc.subservices?.length">x{{ addonQuantityValue(svc?.quantity) }}</span>
                </div>
                <div v-if="svc.subservices?.length" class="service-preview-subs">
                  <div v-for="(sub, sidx) in svc.subservices" :key="`${svc.name}-${sidx}`" class="service-preview-sub">
                    <span>{{ sub.name }}</span>
                    <span>x{{ addonQuantityValue(sub?.quantity) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
      <template #footer>
        <button class="btn btn-primary" @click="showViewModal = false">Fermer</button>
      </template>
    </AdminAppModal>

    <!-- Delete Confirmation Modal -->
    <AdminAppModal v-model="showDeleteModal" title="Confirmer la suppression" width="400px">
      <p>Êtes-vous sûr de vouloir supprimer la réservation de <strong>{{ selectedBooking?.customer_name }}</strong> ? Cette action est irréversible.</p>
      <template #footer>
        <button class="btn btn-outline" @click="showDeleteModal = false">Annuler</button>
        <button class="btn btn-danger" :class="{ 'is-loading': deletingBooking }" :disabled="deletingBooking" @click="deleteBooking">Supprimer</button>
      </template>
    </AdminAppModal>
  </div>
</template>

<script setup>
import { notify } from '~/composables/useNotification'
import { api } from '~/composables/useApi'
import { useMoney } from '~/composables/useMoney'
import { usePagination } from '~/composables/usePagination'
import { useDateFormat } from '~/composables/useDateFormat'
import { useTableSort } from '~/composables/useTableSort'
import { useDocumentBranding } from '~/composables/useDocumentBranding'
import { useAdminExportDocuments } from '~/composables/useAdminExportDocuments'
import AdminDateRangeSelector from '~/components/admin/AdminDateRangeSelector.vue'
import { canDeleteBookings as canDeleteBookingsByRole, canExportAdminExcel, getRoleKey, getStoredUser } from '~/composables/useRoleAccess'

definePageMeta({ layout: 'admin' })
const route = useRoute()
const { formatMoney, formatNumberSpaces, moneyInputModel, parseMoney } = useMoney()

const TVA_RATE_PCT = 5
const TVA_DIVISOR = 1 + (TVA_RATE_PCT / 100)
const _roundMoney = (n) => Math.round((Number(n || 0) + Number.EPSILON) * 100) / 100
const _tvaAppliesFor = (bOrType) => {
  const t = typeof bOrType === 'string'
    ? bOrType
    : (bOrType?.booking_type || (bOrType?.type === 'hall' ? 'hall' : (bOrType?.type === 'room' ? 'room' : 'room')))
  return String(t || '').toLowerCase() === 'room'
}
const extractHT = (ttc, { booking = null, bookingType = null } = {}) => {
  const applies = _tvaAppliesFor(booking ?? bookingType)
  const value = Number(ttc || 0)
  if (!applies || value <= 0) return value
  return _roundMoney(value / TVA_DIVISOR)
}
const extractTVA = (ttc, { booking = null, bookingType = null } = {}) => {
  const applies = _tvaAppliesFor(booking ?? bookingType)
  const value = Number(ttc || 0)
  if (!applies || value <= 0) return 0
  return _roundMoney(value - extractHT(value, { booking, bookingType }))
}
const bookingHT = (booking) => {
  if (!booking) return 0
  const explicit = booking.subtotal_ht
  if (explicit !== undefined && explicit !== null && explicit !== '') return Number(explicit)
  return extractHT(booking.total_price, { booking })
}
const bookingTVA = (booking) => {
  if (!booking) return 0
  const explicit = booking.tva_amount
  if (explicit !== undefined && explicit !== null && explicit !== '') return Number(explicit)
  return extractTVA(booking.total_price, { booking })
}
const bookingTVARate = (booking) => {
  if (!booking) return TVA_RATE_PCT
  const explicit = Number(booking.tva_rate ?? NaN)
  if (!isNaN(explicit)) return explicit
  return _tvaAppliesFor(booking) ? TVA_RATE_PCT : 0
}
const { formatDateRange, formatDisplayDate, formatDateTime } = useDateFormat()
const { escapeHtml } = useDocumentBranding()
const { getSanitizedExportHtml, buildPdfDocumentHtml, downloadHtmlAsXls, downloadPdfHtml, buildExportFileName, openPrintPreviewHtml } = useAdminExportDocuments()
const eventTypeOptions = ['Mariage', 'Séminaire', 'Gala', 'Anniversaire', 'Réunion', 'Autres']
const guestIdTypeOptions = [
  { value: 'passport', label: 'Passeport' },
  { value: 'id_card', label: 'Carte d’identité' },
  { value: 'driving_license', label: 'Permis de conduire' },
]

const search = ref('')
const statusFilter = ref('')
const hallFilter = ref('')
const eventTypeFilter = ref('')
const preset = ref('28d')
const customStart = ref('')
const customEnd = ref('')
const minAmount = ref(null)
const maxAmount = ref(null)
const currentUser = ref({})
const canDeleteBookings = computed(() => canDeleteBookingsByRole(currentUser.value))
const canExportExcel = computed(() => canExportAdminExcel(currentUser.value))
const canManageBookingDiscount = computed(() => ['super_admin', 'proprietaire', 'gestionnaire', 'gerant'].includes(getRoleKey(currentUser.value)))

const toYmd = (date) => {
  const d = (date instanceof Date) ? date : new Date(date)
  if (Number.isNaN(d.getTime())) return ''
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const addDays = (ymd, days) => {
  const base = new Date(`${ymd}T00:00:00`)
  base.setDate(base.getDate() + days)
  return toYmd(base)
}

const resolvePreset = (value) => {
  const todayYmd = toYmd(new Date())
  if (value === 'all') return { start: '', end: '' }
  if (value === '7d') return { start: addDays(todayYmd, -6), end: todayYmd }
  if (value === '28d') return { start: addDays(todayYmd, -27), end: todayYmd }
  if (value === '90d') return { start: addDays(todayYmd, -89), end: todayYmd }
  if (value === 'year') {
    const now = new Date()
    const start = `${now.getFullYear()}-01-01`
    return { start, end: todayYmd }
  }
  if (value === 'this_month') {
    const now = new Date()
    const start = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
    return { start, end: todayYmd }
  }
  if (value === 'last_month') {
    const now = new Date()
    const firstThisMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const lastPrevMonth = new Date(firstThisMonth)
    lastPrevMonth.setDate(0)
    const startPrevMonth = new Date(lastPrevMonth.getFullYear(), lastPrevMonth.getMonth(), 1)
    return { start: toYmd(startPrevMonth), end: toYmd(lastPrevMonth) }
  }
  if (value === 'custom') {
    const start = String(customStart.value || '').slice(0, 10)
    const end = String(customEnd.value || '').slice(0, 10)
    if (start && end && end >= start) return { start, end }
    return resolvePreset('28d')
  }
  return resolvePreset('28d')
}

const activeRange = computed(() => resolvePreset(preset.value))
const rangeStartYmd = computed(() => activeRange.value.start)
const rangeEndYmd = computed(() => activeRange.value.end)
const activeRangeNotice = computed(() => {
  if (!rangeStartYmd.value || !rangeEndYmd.value) return 'Aucune limite de période sur la date de création.'
  if (preset.value === 'custom') return `Date de création personnalisée: du ${rangeStartYmd.value} au ${rangeEndYmd.value}.`
  return `Date de création calculée jusqu'à aujourd'hui: du ${rangeStartYmd.value} au ${rangeEndYmd.value}.`
})
const inRangeYmd = (ymd, rangeStart, rangeEnd) => {
  const v = String(ymd || '').slice(0, 10)
  if (!rangeStart || !rangeEnd) return true
  if (!v) return false
  return v >= rangeStart && v <= rangeEnd
}
const showFormModal = ref(false)
const showViewModal = ref(false)
const showDeleteModal = ref(false)
const isEditing = ref(false)
const selectedBooking = ref(null)
const tableRef = ref(null)
const exportingPdf = ref(false)
const exportingXls = ref(false)
const savingBooking = ref(false)
const deletingBooking = ref(false)
const actionBookingId = ref(null)
const actionType = ref('')
const loadingBookings = ref(false)
const loadingHalls = ref(false)
const rooms = ref([])
const loadingRooms = ref(false)
const customers = ref([])
const loadingCustomers = ref(false)
const savingCustomer = ref(false)
const isMobile = ref(false)
const filtersOpen = ref(false)
const openActionsId = ref(null)
const customerSearch = ref('')
const customerResultsOpen = ref(false)
const selectedCustomer = ref(null)
const showQuickCustomerForm = ref(false)
const skipCustomerSearch = ref(false)
let customerSearchTimer = null
let customerRequestId = 0

const clearCalendarDates = () => {
  form.value.start_date = ''
  form.value.end_date = ''
  calculatePrice()
}

const calendarRanges = ref([])

const fetchCalendarRanges = async () => {
  if ((form.value.booking_type === 'hall' && !form.value.hall) || (form.value.booking_type === 'room' && !selectedRoomIds.value.length)) {
    calendarRanges.value = []
    return
  }
  try {
    if (form.value.booking_type === 'hall') {
      const res = await api.get('bookings/calendar/', { params: { hall: form.value.hall } })
      calendarRanges.value = Array.isArray(res.data) ? res.data : []
      return
    }
    const seen = new Set()
    const ranges = []
    for (const roomId of selectedRoomIds.value) {
      const entries = roomBookingsIndex.value.get(String(roomId || '')) || []
      for (const booking of entries) {
        const key = `${roomId}:${booking.id}`
        if (seen.has(key)) continue
        seen.add(key)
        ranges.push({
          start_date: booking.start_date,
          end_date: booking.end_date,
          room: roomId,
          booking: booking.id,
          status: booking.status,
          code: booking.code,
        })
      }
    }
    calendarRanges.value = ranges.sort((left, right) => String(left.start_date || '').localeCompare(String(right.start_date || '')))
  } catch {
    calendarRanges.value = []
  }
}

const exportXls = async () => {
  if (!canExportExcel.value) {
    notify("L'export Excel n'est pas autorisé pour ce rôle", 'warning')
    return
  }
  if (!tableRef.value) return
  exportingXls.value = true
  await nextTick()
  const contentHtml = getSanitizedExportHtml(tableRef.value, { htmlMode: 'outer', removeActionsColumn: true })
  downloadHtmlAsXls({ type: 'bookings', contentHtml })
  setTimeout(() => {
    exportingXls.value = false
  }, 350)
}

const exportPdf = async () => {
  if (!tableRef.value) return
  exportingPdf.value = true
  await nextTick()
  const contentHtml = getSanitizedExportHtml(tableRef.value, { htmlMode: 'outer', removeActionsColumn: true })
  const html = buildPdfDocumentHtml({
    title: 'Réservations',
    documentTitle: buildExportFileName('bookings', 'pdf').replace(/\.pdf$/, ''),
    subtitle: 'Liste des réservations filtrées exportée depuis l’administration.',
    typeLabel: 'Réservations PDF',
    tableTitle: 'Liste des réservations',
    periodLabel: rangeStartYmd.value && rangeEndYmd.value ? `${rangeStartYmd.value} -> ${rangeEndYmd.value}` : 'Toutes les dates',
    contentHtml,
  })
  const ok = await downloadPdfHtml({ html, fileName: buildExportFileName('bookings', 'pdf') })
  if (!ok) {
    exportingPdf.value = false
    return
  }
  setTimeout(() => {
    exportingPdf.value = false
  }, 350)
}

const createEmptyBookingForm = () => ({
  id: null,
  customer: null,
  customer_kind: 'individual',
  customer_first_name: '',
  customer_last_name: '',
  organization_name: '',
  organization_contact_name: '',
  customer_email: '',
  customer_phone: '',
  booking_type: 'hall',
  hall: '',
  room: '',
  rooms_selected: [],
  guest_full_name: '',
  guest_id_type: 'passport',
  guest_id_number: '',
  event_type: 'Mariage',
  event_type_other: '',
  start_date: '',
  end_date: '',
  additional_services_selected: [],
  discount_amount: 0,
  discount_reason: '',
  total_price: 0,
  status: 'pending'
})
const createEmptyQuickCustomerForm = () => ({
  first_name: '',
  last_name: '',
  phone: '',
  email: '',
  identity_type: '',
  identity_number: '',
  address: '',
  notes: '',
})

const form = ref(createEmptyBookingForm())
const quickCustomerForm = ref(createEmptyQuickCustomerForm())
const discountEnabled = ref(false)

watch(() => [form.value.start_date, form.value.end_date], () => {
  calculatePrice()
})

const showDiscountEditor = computed(() => canManageBookingDiscount.value && discountEnabled.value)
const isOtherEventType = computed(() => form.value.event_type === 'Autres')
const totalPriceInput = moneyInputModel(form, 'total_price')
const discountAmountInput = moneyInputModel(form, 'discount_amount')
const minAmountInput = computed({
  get: () => (minAmount.value === null || minAmount.value === '' ? '' : formatNumberSpaces(minAmount.value)),
  set: (value) => {
    minAmount.value = value === '' ? null : parseMoney(value)
  }
})
const maxAmountInput = computed({
  get: () => (maxAmount.value === null || maxAmount.value === '' ? '' : formatNumberSpaces(maxAmount.value)),
  set: (value) => {
    maxAmount.value = value === '' ? null : parseMoney(value)
  }
})

const bookings = ref([])
const halls = ref([])

const customerSearchResults = computed(() => {
  const selectedId = Number(selectedCustomer.value?.id || 0)
  return (customers.value || []).filter((customer) => Number(customer?.id || 0) !== selectedId)
})

const fetchBookings = async () => {
  loadingBookings.value = true
  try {
    const response = await api.get('bookings/')
    bookings.value = response.data
  } catch (error) {
    notify('Erreur lors du chargement des réservations', 'danger')
  } finally {
    loadingBookings.value = false
  }
}

const fetchHalls = async () => {
  loadingHalls.value = true
  try {
    const response = await api.get('halls/')
    halls.value = response.data
    if (halls.value.length > 0 && !form.value.hall) {
      form.value.hall = halls.value[0].id
    }
  } catch (error) {
    notify('Erreur lors du chargement des salles', 'danger')
  } finally {
    loadingHalls.value = false
  }
}

const fetchRooms = async () => {
  loadingRooms.value = true
  try {
    const response = await api.get('rooms/')
    rooms.value = response.data
    if (rooms.value.length > 0 && !form.value.room && form.value.booking_type === 'room') {
      form.value.room = rooms.value[0].id
      form.value.rooms_selected = [rooms.value[0].id]
    }
  } catch (error) {
    notify('Erreur lors du chargement des chambres', 'danger')
  } finally {
    loadingRooms.value = false
  }
}

const fetchCustomers = async (searchTerm = '') => {
  const requestId = ++customerRequestId
  loadingCustomers.value = true
  try {
    const params = { limit: searchTerm ? 8 : 6 }
    if (searchTerm) params.search = searchTerm
    const response = await api.get('customers/', { params })
    if (requestId !== customerRequestId) return
    customers.value = Array.isArray(response.data) ? response.data : (response.data?.results || [])
  } catch {
    if (requestId === customerRequestId) customers.value = []
  } finally {
    if (requestId === customerRequestId) loadingCustomers.value = false
  }
}

const updateResponsiveState = () => {
  if (!process.client) return
  const nextIsMobile = window.innerWidth <= 992
  if (nextIsMobile !== isMobile.value) {
    isMobile.value = nextIsMobile
    filtersOpen.value = !nextIsMobile
  } else {
    isMobile.value = nextIsMobile
  }
}

const closeActionsOnDocumentClick = () => {
  openActionsId.value = null
  customerResultsOpen.value = false
}

const openBookingFromQuery = () => {
  const viewId = Number(route.query.view)
  if (!viewId) return
  const booking = bookings.value.find(item => Number(item?.id) === viewId)
  if (!booking) return
  selectedBooking.value = booking
  showViewModal.value = true
}

watch(() => `${route.query.view || ''}:${route.query.focus || ''}:${bookings.value.length}`, () => {
  openBookingFromQuery()
})

watch(customerSearch, (value) => {
  if (!showFormModal.value) return
  if (skipCustomerSearch.value) {
    skipCustomerSearch.value = false
    return
  }
  customerResultsOpen.value = true
  if (customerSearchTimer) {
    clearTimeout(customerSearchTimer)
  }
  customerSearchTimer = setTimeout(() => {
    fetchCustomers(String(value || '').trim())
  }, 180)
})

onMounted(async () => {
  currentUser.value = getStoredUser()
  await Promise.all([fetchBookings(), fetchHalls(), fetchRooms(), fetchCustomers()])
  openBookingFromQuery()
  if (process.client) {
    updateResponsiveState()
    window.addEventListener('resize', updateResponsiveState)
    document.addEventListener('click', closeActionsOnDocumentClick)
  }
})

onBeforeUnmount(() => {
  if (!process.client) return
  window.removeEventListener('resize', updateResponsiveState)
  document.removeEventListener('click', closeActionsOnDocumentClick)
  if (customerSearchTimer) {
    window.clearTimeout(customerSearchTimer)
    customerSearchTimer = null
  }
})

const toggleActions = (id) => {
  openActionsId.value = openActionsId.value === id ? null : id
}

const closeActions = () => {
  openActionsId.value = null
}

const resetFilters = () => {
  search.value = ''
  statusFilter.value = ''
  hallFilter.value = ''
  eventTypeFilter.value = ''
  preset.value = '28d'
  customStart.value = ''
  customEnd.value = ''
  minAmount.value = null
  maxAmount.value = null
}

const pricePerUnit = ref(0)
const daysCount = ref(0)

const selectedHall = computed(() => halls.value.find(h => String(h.id) === String(form.value.hall)) || null)
const selectedRoomIds = computed(() => {
  const ids = Array.isArray(form.value.rooms_selected) ? form.value.rooms_selected : []
  const normalized = ids
    .map(id => String(id || '').trim())
    .filter(Boolean)
  return Array.from(new Set(normalized))
})
const selectedRooms = computed(() => rooms.value.filter(r => selectedRoomIds.value.includes(String(r.id))))
const bookingStepDone = computed(() => {
  const clientDone = form.value.customer_kind === 'organization'
    ? Boolean(String(form.value.organization_name || '').trim() && String(form.value.organization_contact_name || '').trim())
    : Boolean(String(form.value.customer_first_name || '').trim() && String(form.value.customer_last_name || '').trim())
  const spaceDone = form.value.booking_type === 'room'
    ? selectedRoomIds.value.length > 0
    : Boolean(form.value.hall)
  const periodDone = Boolean(String(form.value.start_date || '').trim() && String(form.value.end_date || '').trim())
  return { client: clientDone, space: spaceDone, period: periodDone }
})

const collapsedSections = reactive({ client: false, space: false, period: false })
const toggleSection = (key) => {
  if (!(key in collapsedSections)) return
  collapsedSections[key] = !collapsedSections[key]
}
const expandAllSections = () => {
  collapsedSections.client = false
  collapsedSections.space = false
  collapsedSections.period = false
}

const allSectionsCollapsed = computed(() => (
  collapsedSections.client && collapsedSections.space && collapsedSections.period
))

const collapseAllSections = () => {
  collapsedSections.client = true
  collapsedSections.space = true
  collapsedSections.period = true
}

const toggleAllSections = () => {
  if (allSectionsCollapsed.value) expandAllSections()
  else collapseAllSections()
}

const sectionSummaries = computed(() => {
  const isOrganization = form.value.customer_kind === 'organization'
  const clientName = isOrganization
    ? String(form.value.organization_name || '').trim()
    : `${form.value.customer_first_name || ''} ${form.value.customer_last_name || ''}`.trim()
  const kindLabel = isOrganization ? 'Organisation' : 'Particulier'
  const spaceLabel = form.value.booking_type === 'room'
    ? `${selectedRoomIds.value.length} chambre${selectedRoomIds.value.length > 1 ? 's' : ''} sélectionnée${selectedRoomIds.value.length > 1 ? 's' : ''}`
    : (selectedHall.value?.name || 'Salle non définie')
  const periodLabel = form.value.start_date || form.value.end_date
    ? `${formatDateRange(form.value.start_date, form.value.end_date)} · ${formatMoney(form.value.total_price || 0)}`
    : 'Dates non définies'
  return {
    client: clientName ? `${kindLabel} · ${clientName}` : `${kindLabel} · Client non renseigné`,
    space: spaceLabel,
    period: periodLabel,
  }
})
const selectedRoom = computed(() => rooms.value.find(r => String(r.id) === String(form.value.room)) || null)
const activeRoomBookings = computed(() => {
  return (bookings.value || [])
    .filter((booking) => booking.booking_type === 'room' && String(booking.status || '') !== 'cancelled' && Number(booking.id || 0) !== Number(form.value.id || 0))
    .map((booking) => {
      const roomIds = Array.isArray(booking.room_ids)
        ? booking.room_ids.map(id => String(id || '').trim()).filter(Boolean)
        : (booking.room ? [String(booking.room).trim()] : [])
      return {
        id: Number(booking.id || 0),
        code: String(booking.code || '').trim(),
        status: String(booking.status || '').trim(),
        start_date: String(booking.start_date || '').slice(0, 10),
        end_date: String(booking.end_date || '').slice(0, 10),
        roomIds,
      }
    })
    .filter(booking => booking.roomIds.length && booking.start_date && booking.end_date)
})
const roomBookingsIndex = computed(() => {
  const map = new Map()
  for (const booking of activeRoomBookings.value) {
    for (const roomId of booking.roomIds) {
      if (!map.has(roomId)) map.set(roomId, [])
      map.get(roomId).push(booking)
    }
  }
  return map
})
const sameStringArray = (left, right) => {
  if (left === right) return true
  if (!Array.isArray(left) || !Array.isArray(right)) return false
  if (left.length !== right.length) return false
  for (let i = 0; i < left.length; i += 1) {
    if (String(left[i] || '') !== String(right[i] || '')) return false
  }
  return true
}
const normalizeAddonQuantity = (value) => {
  const quantity = Number.parseInt(String(value ?? '').trim(), 10)
  return Number.isFinite(quantity) && quantity > 0 ? quantity : 1
}
const addonQuantityValue = (value) => normalizeAddonQuantity(value)
const normalizeAdditionalServicesSelection = (value) => {
  if (!Array.isArray(value)) return []
  return value
    .filter(item => item && typeof item === 'object')
    .map((item) => {
      const normalized = {
        name: String(item?.name || '').trim(),
        quantity: normalizeAddonQuantity(item?.quantity),
      }
      const roomId = String(item?.room_id || '').trim()
      if (roomId) normalized.room_id = roomId
      const subs = Array.isArray(item?.subservices)
        ? item.subservices
          .filter(sub => sub && typeof sub === 'object')
          .map(sub => ({
            name: String(sub?.name || '').trim(),
            quantity: normalizeAddonQuantity(sub?.quantity),
          }))
          .filter(sub => sub.name)
        : []
      if (subs.length) normalized.subservices = subs
      return normalized
    })
    .filter(item => item.name)
}
const normalizeAdditionalServicesCatalog = (value) => {
  if (!Array.isArray(value)) return []
  return value
    .map((service) => {
      const name = String(service?.name || '').trim()
      if (!name) return null
      const hasSubservices = Boolean(service?.has_subservices)
      const normalized = {
        name,
        price: Number(service?.price || 0),
        has_subservices: hasSubservices,
      }
      if (hasSubservices) {
        normalized.subservices = Array.isArray(service?.subservices)
          ? service.subservices
            .map((subservice) => {
              const subName = String(subservice?.name || '').trim()
              if (!subName) return null
              return {
                name: subName,
                price: Number(subservice?.price || 0),
              }
            })
            .filter(Boolean)
          : []
      } else {
        normalized.subservices = []
      }
      return normalized
    })
    .filter(Boolean)
}
const mergeAdditionalServicesCatalogs = (items) => {
  const merged = new Map()
  for (const item of Array.isArray(items) ? items : []) {
    for (const service of normalizeAdditionalServicesCatalog(item?.additional_services)) {
      const name = String(service?.name || '').trim()
      if (!name) continue
      if (!merged.has(name)) {
        merged.set(name, {
          name,
          price: 0,
          has_subservices: Boolean(service?.has_subservices),
          subservices: [],
        })
      }
      const target = merged.get(name)
      target.has_subservices = target.has_subservices || Boolean(service?.has_subservices)
      if (service?.has_subservices) {
        const subMap = new Map((target.subservices || []).map(sub => [String(sub?.name || ''), { ...sub }]))
        for (const subservice of Array.isArray(service?.subservices) ? service.subservices : []) {
          const subName = String(subservice?.name || '').trim()
          if (!subName) continue
          const existing = subMap.get(subName) || { name: subName, price: 0 }
          existing.price = Number(existing.price || 0) + Number(subservice?.price || 0)
          subMap.set(subName, existing)
        }
        target.subservices = Array.from(subMap.values())
      } else if (!target.has_subservices) {
        target.price = Number(target.price || 0) + Number(service?.price || 0)
      }
    }
  }
  return Array.from(merged.values())
}
const itemAdditionalServices = computed(() => {
  if (form.value.booking_type === 'room') {
    return mergeAdditionalServicesCatalogs(selectedRooms.value)
  }
  return normalizeAdditionalServicesCatalog(selectedHall.value?.additional_services)
})
const roomServiceGroups = computed(() => (
  selectedRooms.value.map(room => ({
    room,
    services: normalizeAdditionalServicesCatalog(room?.additional_services),
  }))
))
const showRoomAddonsSection = computed(() => form.value.booking_type === 'room' && selectedRooms.value.length > 0)
const showHallAddonsSection = computed(() => form.value.booking_type === 'hall' && Boolean(selectedHall.value))
const addonsEmptyTitle = computed(() => {
  if (form.value.booking_type === 'room') return 'Aucun service additionnel sur cette chambre'
  return 'Aucun service additionnel sur cette salle'
})
const addonsEmptyHint = computed(() => {
  if (form.value.booking_type === 'room' && selectedRooms.value.length > 1) return 'Les services affichés ci-dessous regroupent ceux disponibles sur les chambres sélectionnées.'
  if (form.value.booking_type === 'room') return 'Ajoutez les services depuis la fiche de la chambre pour les rendre disponibles ici.'
  return 'Ajoutez les services depuis la fiche de la salle pour les rendre disponibles ici.'
})
const customerFullName = computed(() => `${String(form.value.customer_first_name || '').trim()} ${String(form.value.customer_last_name || '').trim()}`.trim())
const organizationContactName = computed(() => String(form.value.organization_contact_name || '').trim())
const activeGuestName = computed(() => (
  form.value.booking_type === 'room'
    ? (form.value.customer_kind === 'organization' ? organizationContactName.value : customerFullName.value)
    : ''
))
const selectedRoomsSummary = computed(() => (
  selectedRooms.value
    .map(room => `${room.room_number} - ${room.name}`)
    .join(', ')
))
const selectedPeriodLabel = computed(() => {
  if (!form.value.start_date || !form.value.end_date) return 'Aucune période sélectionnée'
  return formatDateRange(form.value.start_date, form.value.end_date)
})
const selectedPeriodHint = computed(() => {
  if (!form.value.start_date || !form.value.end_date) return 'Choisissez la période directement dans le calendrier.'
  const durationLabel = `${daysCount.value || 0} ${form.value.booking_type === 'room' ? 'nuit(s)' : 'jour(s)'} sélectionné(s)`
  if (form.value.booking_type === 'room' && selectedRoomIds.value.length > 1) {
    return `${durationLabel} pour ${selectedRoomIds.value.length} chambres`
  }
  return durationLabel
})
const roomTypeLabel = (roomType) => ({
  single: 'Simple',
  double: 'Double',
  twin: 'Twin',
  suite: 'Suite',
  family: 'Familiale',
  Single: 'Simple',
  Double: 'Double',
  Twin: 'Twin',
  Suite: 'Suite',
  Family: 'Familiale',
}[String(roomType || '')] || String(roomType || ''))
const roomStatusLabel = (status) => ({
  available: 'Disponible',
  reserved: 'Réservée',
  occupied: 'Occupée',
  cleaning: 'Nettoyage',
  maintenance: 'Maintenance',
}[String(status || 'available')] || String(status || 'available'))
const customerIdentitySummary = (customer) => {
  const type = String(customer?.identity_type || '').trim()
  const number = String(customer?.identity_number || '').trim()
  if (!type && !number) return '-'
  const label = guestIdTypeOptions.find(option => option.value === type)?.label || type || 'Pièce'
  return [label, number].filter(Boolean).join(' • ')
}
const roomAvailabilityMap = computed(() => {
  const map = new Map()
  const start = String(form.value.start_date || '').slice(0, 10)
  const end = String(form.value.end_date || '').slice(0, 10)
  for (const room of rooms.value) {
    const roomId = String(room?.id || '')
    const entries = roomBookingsIndex.value.get(roomId) || []
    const unavailable = String(room?.status || '') === 'maintenance' || Boolean(
      start && end && entries.some(booking => booking.start_date <= end && booking.end_date >= start)
    )
    map.set(roomId, unavailable)
  }
  return map
})
const roomBookingConflictsMap = computed(() => {
  const map = new Map()
  const start = String(form.value.start_date || '').slice(0, 10)
  const end = String(form.value.end_date || '').slice(0, 10)
  for (const room of rooms.value) {
    const roomId = String(room?.id || '')
    const conflicts = (roomBookingsIndex.value.get(roomId) || [])
      .filter((booking) => {
        if (!start || !end) return true
        return booking.start_date <= end && booking.end_date >= start
      })
      .map((booking) => ({
        id: booking.id,
        start_date: booking.start_date,
        end_date: booking.end_date,
        status: booking.status,
        code: booking.code,
      }))
    map.set(roomId, conflicts)
  }
  return map
})
const isRoomUnavailable = (roomId) => Boolean(roomAvailabilityMap.value.get(String(roomId || '')))
const isRoomSelected = (roomId) => selectedRoomIds.value.includes(String(roomId || ''))
const roomBookingConflicts = (roomId) => roomBookingConflictsMap.value.get(String(roomId || '')) || []
const roomBookedDatesSummary = (roomId) => {
  const conflicts = roomBookingConflicts(roomId)
  if (!conflicts.length) return ''
  const [firstConflict] = conflicts
  const hasSelectedPeriod = Boolean(String(form.value.start_date || '').slice(0, 10) && String(form.value.end_date || '').slice(0, 10))
  const firstLabel = `${hasSelectedPeriod ? 'Déjà réservée' : 'Réservée'} du ${firstConflict.start_date} au ${firstConflict.end_date}`
  if (conflicts.length === 1) return firstLabel
  return `${firstLabel} • +${conflicts.length - 1} autre(s) période(s)`
}

const roomFilter = ref('all')
const availableRoomsCount = computed(() => rooms.value.filter(room => !isRoomUnavailable(room.id)).length)
const filteredRooms = computed(() => {
  const list = roomFilter.value === 'available'
    ? rooms.value.filter(room => !isRoomUnavailable(room.id) || isRoomSelected(room.id))
    : [...rooms.value]
  return [...list].sort((a, b) => Number(isRoomUnavailable(a.id)) - Number(isRoomUnavailable(b.id)))
})
const allAvailableSelected = computed(() => {
  const available = rooms.value.filter(room => !isRoomUnavailable(room.id))
  return available.length > 0 && available.every(room => isRoomSelected(room.id))
})
const roomStatusTone = (room) => {
  if (isRoomUnavailable(room.id)) return 'is-busy'
  return {
    available: 'is-free',
    reserved: 'is-booked',
    occupied: 'is-busy',
    cleaning: 'is-clean',
    maintenance: 'is-busy',
  }[String(room.status || 'available')] || 'is-free'
}
const toggleAllAvailableRooms = () => {
  form.value.rooms_selected = allAvailableSelected.value
    ? []
    : rooms.value.filter(room => !isRoomUnavailable(room.id)).map(room => String(room.id))
  syncPrimaryRoomSelection()
}
const deselectRoom = (roomId) => {
  const roomKey = String(roomId || '')
  if (!roomKey) return
  form.value.rooms_selected = selectedRoomIds.value.filter(id => id !== roomKey)
  syncPrimaryRoomSelection()
}
const clearRoomSelection = () => {
  form.value.rooms_selected = []
  syncPrimaryRoomSelection()
}
const pruneUnavailableSelectedRooms = () => {
  if (form.value.booking_type !== 'room') return
  const next = selectedRoomIds.value.filter(roomId => !isRoomUnavailable(roomId))
  if (next.length === selectedRoomIds.value.length) return
  form.value.rooms_selected = next
  syncPrimaryRoomSelection()
}
const baseBookingAmount = computed(() => Number(daysCount.value || 0) * Number(pricePerUnit.value || 0))

// Le prix de la chambre est déjà TTC : la taxe de 5% est incluse et doit être extraite.
const formBaseAccomodationTTC = computed(() => {
  if (form.value.booking_type === 'hall') return 0
  return Number(daysCount.value || 0) * Number(pricePerUnit.value || 0)
})
const formBaseAccomodationHT = computed(() => {
  if (form.value.booking_type === 'hall') return 0
  return _roundMoney(Number(formBaseAccomodationTTC.value) / TVA_DIVISOR)
})
const formAddonsAmount = computed(() => {
  return Number(addonsTotal.value || 0)
})
const formSubtotalHT = computed(() => {
  const discount = Math.max(0, Number(form.value.discount_amount || 0))
  if (form.value.booking_type === 'hall') {
    return Number(form.value.total_price || 0)
  }
  const grossHT = Number(formBaseAccomodationHT.value) + Number(formAddonsAmount.value)
  return _roundMoney(Math.max(0, grossHT - discount))
})
const formTvaAmount = computed(() => {
  if (!formAppliesTVA.value) return 0
  // TCSTH inclus dans le prix de la chambre : 5% déduits du prix TTC (addons exclus)
  return _roundMoney(Number(formBaseAccomodationTTC.value) - Number(formBaseAccomodationHT.value))
})
const formAppliesTVA = computed(() => _tvaAppliesFor(form.value?.booking_type || 'room'))

const grossBookingAmount = computed(() => {
  if (form.value.booking_type === 'hall') {
    return Number(baseBookingAmount.value || 0) + Number(addonsTotal.value || 0)
  }
  return Number(formBaseAccomodationTTC.value || 0) + Number(formAddonsAmount.value || 0)
})

const applyQuickDiscountPercent = (pct) => {
  if (!canManageBookingDiscount.value) return
  const gross = Number(grossBookingAmount.value || 0)
  if (gross <= 0) return
  discountEnabled.value = true
  form.value.discount_amount = Math.round(gross * (pct / 100))
  if (!form.value.discount_reason || form.value.discount_reason.startsWith('Remise ')) {
    form.value.discount_reason = `Remise ${pct}%`
  }
  calculatePrice()
}

const clearDiscount = () => {
  form.value.discount_amount = 0
  form.value.discount_reason = ''
  calculatePrice()
}

const setDiscountEnabled = (value) => {
  if (!canManageBookingDiscount.value) return
  const nextValue = Boolean(value)
  discountEnabled.value = nextValue
  if (!nextValue) clearDiscount()
}

const selectedBookingSubtotalHT = computed(() => {
  if (!selectedBooking.value) return 0
  const explicit = Number(selectedBooking.value.subtotal_ht ?? NaN)
  if (!isNaN(explicit) && explicit !== '') return explicit
  return extractHT(selectedBooking.value.total_price, { booking: selectedBooking.value })
})
const selectedBookingTvaAmount = computed(() => {
  if (!selectedBooking.value) return 0
  const explicit = Number(selectedBooking.value.tva_amount ?? NaN)
  if (!isNaN(explicit) && explicit !== '') return explicit
  return extractTVA(selectedBooking.value.total_price, { booking: selectedBooking.value })
})
const selectedBookingTvaRate = computed(() => bookingTVARate(selectedBooking.value))
const selectedAddonsCount = computed(() => {
  const selected = normalizeAdditionalServicesSelection(form.value.additional_services_selected)
  let count = 0
  for (const item of selected) {
    const subs = Array.isArray(item?.subservices) ? item.subservices : []
    count += subs.length > 0
      ? subs.reduce((sum, sub) => sum + addonQuantityValue(sub?.quantity), 0)
      : addonQuantityValue(item?.quantity)
  }
  return count
})

const computeCatalogServicesTotal = (services, selected) => {
  if (!services.length || !selected.length) return 0
  const serviceIndex = new Map(services.map(s => [String(s?.name || ''), s]))
  let total = 0
  for (const item of selected) {
    const name = String(item?.name || '')
    const cfg = serviceIndex.get(name)
    if (!cfg) continue
    if (cfg.has_subservices) {
      const subs = Array.isArray(item?.subservices) ? item.subservices : []
      const subIndex = new Map((cfg.subservices || []).map(sub => [String(sub?.name || ''), Number(sub?.price || 0)]))
      for (const sub of subs) {
        total += (subIndex.get(String(sub?.name || '')) || 0) * addonQuantityValue(sub?.quantity)
      }
      continue
    }
    total += Number(cfg.price || 0) * addonQuantityValue(item?.quantity)
  }
  return total
}

const addonsTotal = computed(() => {
  const selected = normalizeAdditionalServicesSelection(form.value.additional_services_selected)
  if (!selected.length) return 0
  if (form.value.booking_type === 'room') {
    return roomServiceGroups.value.reduce((sum, group) => {
      const roomKey = String(group.room?.id || '')
      const roomSelected = selected.filter(item => String(item?.room_id || '') === roomKey)
      return sum + computeCatalogServicesTotal(group.services, roomSelected)
    }, 0)
  }
  return computeCatalogServicesTotal(itemAdditionalServices.value, selected)
})

const syncPrimaryRoomSelection = () => {
  if (form.value.booking_type !== 'room') {
    if (form.value.room) form.value.room = ''
    if (Array.isArray(form.value.rooms_selected) && form.value.rooms_selected.length) {
      form.value.rooms_selected = []
    }
    return
  }
  const normalized = selectedRoomIds.value
  if (!sameStringArray(form.value.rooms_selected, normalized)) {
    form.value.rooms_selected = normalized
  }
  const nextPrimaryRoom = normalized[0] || ''
  if (String(form.value.room || '') !== nextPrimaryRoom) {
    form.value.room = nextPrimaryRoom
  }
}

const toggleRoomSelection = (roomId) => {
  const roomKey = String(roomId || '')
  if (!roomKey || isRoomUnavailable(roomKey)) return
  const next = [...selectedRoomIds.value]
  const index = next.indexOf(roomKey)
  if (index >= 0) {
    next.splice(index, 1)
  } else {
    next.push(roomKey)
  }
  form.value.rooms_selected = next
}

const onCustomerKindChange = () => {
  if (form.value.customer_kind === 'organization') {
    resetQuickCustomerState()
    form.value.customer = null
    form.value.customer_first_name = ''
    form.value.customer_last_name = ''
  } else {
    form.value.organization_name = ''
    form.value.organization_contact_name = ''
  }
  calculatePrice()
}

const setBookingType = (type) => {
  if (form.value.booking_type === type) return
  form.value.booking_type = type
  onBookingTypeChange()
}

const setCustomerKind = (kind) => {
  if (form.value.customer_kind === kind) return
  form.value.customer_kind = kind
  onCustomerKindChange()
}

const onBookingTypeChange = () => {
  clearCalendarDates()
  form.value.hall = null
  form.value.room = null
  form.value.rooms_selected = []
  form.value.additional_services_selected = []
  form.value.event_type_other = ''
  form.value.event_type = form.value.booking_type === 'room' ? 'Séjour' : 'Mariage'
  if (form.value.booking_type === 'hall' && halls.value.length > 0) {
    form.value.hall = halls.value[0].id
  } else if (form.value.booking_type === 'room' && rooms.value.length > 0) {
    form.value.room = rooms.value[0].id
    form.value.rooms_selected = [String(rooms.value[0].id)]
  }
  if (form.value.booking_type === 'hall') {
    form.value.guest_id_type = ''
    form.value.guest_id_number = ''
  }
  fetchCalendarRanges()
  calculatePrice()
}

const onItemChange = () => {
  form.value.additional_services_selected = []
  clearCalendarDates()
  fetchCalendarRanges()
  calculatePrice()
}

const calculatePrice = () => {
  const discount = Math.max(0, Number(form.value.discount_amount || 0))
  if (!form.value.start_date || !form.value.end_date) {
    daysCount.value = 0
    pricePerUnit.value = 0
    const gross = Number(addonsTotal.value || 0)
    form.value.total_price = Math.max(0, gross - discount)
    form.value.subtotal_ht = form.value.total_price
    form.value.tva_amount = 0
    return
  }

  const start = new Date(form.value.start_date)
  const end = new Date(form.value.end_date)
  const diffTime = Math.abs(end - start)
  const rawDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  // Salle: facturation par jour, jours inclusifs (même jour = 1 jour).
  // Chambre: facturation par nuit (1 nuit = check-in -> check-out le lendemain).
  // Une réservation de chambre sur une seule journée compte 1 nuit.
  const diffDays = form.value.booking_type === 'room' ? Math.max(1, rawDays) : rawDays + 1
  daysCount.value = diffDays

  if (form.value.booking_type === 'hall') {
    const hallPrice = Number(selectedHall.value?.price_per_day || 0)
    pricePerUnit.value = hallPrice
    const gross = (diffDays * hallPrice) + Number(addonsTotal.value || 0)
    form.value.total_price = Math.max(0, gross - discount)
    form.value.subtotal_ht = form.value.total_price
    form.value.tva_amount = 0
    form.value.tva_rate = TVA_RATE_PCT
    return
  }

  const totalRoomRate = selectedRooms.value.reduce((sum, room) => sum + Number(room?.price_per_night || 0), 0)
  const singleRoomRate = Number(selectedRoom.value?.price_per_night || 0)
  pricePerUnit.value = selectedRooms.value.length > 1 ? totalRoomRate : singleRoomRate
  // Le prix de la chambre est déjà TTC : la taxe de 5% est incluse, pas ajoutée.
  const baseAccomodationTTC = diffDays * totalRoomRate
  const addons = Number(addonsTotal.value || 0)
  const gross = baseAccomodationTTC + addons
  form.value.total_price = Math.max(0, gross - discount)
  form.value.subtotal_ht = _roundMoney(Math.max(0, (baseAccomodationTTC / TVA_DIVISOR) + addons - discount))
  form.value.tva_amount = _roundMoney(baseAccomodationTTC - (baseAccomodationTTC / TVA_DIVISOR))
  form.value.tva_rate = TVA_RATE_PCT
}

watch(
  () => [form.value.additional_services_selected, form.value.discount_amount],
  () => calculatePrice(),
  { deep: true }
)

watch(
  () => form.value.hall,
  async (nextHall, prevHall) => {
    if (!showFormModal.value) return
    await fetchCalendarRanges()
    if (!isEditing.value && String(nextHall || '') !== String(prevHall || '')) {
      clearCalendarDates()
    }
    if (String(nextHall || '') !== String(prevHall || '')) {
      form.value.additional_services_selected = []
    }
    calculatePrice()
  }
)

watch(
  () => selectedRoomIds.value.join('|'),
  () => {
    if (!showFormModal.value || form.value.booking_type !== 'room') return
    const activeRoomIds = new Set(selectedRoomIds.value.map(id => String(id)))
    form.value.additional_services_selected = normalizeAdditionalServicesSelection(form.value.additional_services_selected)
      .filter(item => {
        const roomId = String(item?.room_id || '')
        return !roomId || activeRoomIds.has(roomId)
      })
    syncPrimaryRoomSelection()
    fetchCalendarRanges()
    calculatePrice()
  },
  { immediate: false }
)

watch(
  () => `${form.value.booking_type}:${String(form.value.start_date || '')}:${String(form.value.end_date || '')}:${bookings.value.length}`,
  () => {
    if (!showFormModal.value || form.value.booking_type !== 'room') return
    pruneUnavailableSelectedRooms()
    calculatePrice()
  }
)

const isServiceSelected = (serviceName) => {
  return (form.value.additional_services_selected || []).some(s => String(s?.name || '') === String(serviceName || ''))
}

const toggleSimpleService = (service) => {
  const name = String(service?.name || '').trim()
  if (!name) return
  const selected = Array.isArray(form.value.additional_services_selected) ? [...form.value.additional_services_selected] : []
  const idx = selected.findIndex(s => String(s?.name || '') === name)
  if (idx >= 0) {
    selected.splice(idx, 1)
  } else {
    selected.push({ name, quantity: 1 })
  }
  form.value.additional_services_selected = selected
}

const getServiceQuantity = (serviceName) => {
  const item = (form.value.additional_services_selected || []).find(s => String(s?.name || '') === String(serviceName || ''))
  return addonQuantityValue(item?.quantity)
}

const updateSimpleServiceQuantity = (serviceName, value) => {
  const name = String(serviceName || '').trim()
  if (!name) return
  const selected = Array.isArray(form.value.additional_services_selected) ? [...form.value.additional_services_selected] : []
  const item = selected.find(s => String(s?.name || '') === name)
  if (!item) return
  item.quantity = normalizeAddonQuantity(value)
  form.value.additional_services_selected = selected
}

const changeSimpleServiceQuantity = (serviceName, delta) => {
  const next = getServiceQuantity(serviceName) + Number(delta || 0)
  updateSimpleServiceQuantity(serviceName, Math.max(1, next))
}

const isSubserviceSelected = (serviceName, subName) => {
  const item = (form.value.additional_services_selected || []).find(s => String(s?.name || '') === String(serviceName || ''))
  const subs = Array.isArray(item?.subservices) ? item.subservices : []
  return subs.some(sub => String(sub?.name || '') === String(subName || ''))
}

const cloneAdditionalServicesSelected = () => (
  normalizeAdditionalServicesSelection(form.value.additional_services_selected).map(item => ({
    ...item,
    subservices: Array.isArray(item.subservices) ? item.subservices.map(sub => ({ ...sub })) : [],
  }))
)

const findRoomServiceItem = (roomId, serviceName) => {
  const roomKey = String(roomId || '')
  return (form.value.additional_services_selected || []).find(item => (
    String(item?.room_id || '') === roomKey &&
    String(item?.name || '') === String(serviceName || '')
  ))
}

const isRoomServiceSelected = (roomId, serviceName) => Boolean(findRoomServiceItem(roomId, serviceName))

const getRoomServiceQuantity = (roomId, serviceName) => {
  const item = findRoomServiceItem(roomId, serviceName)
  return item ? addonQuantityValue(item?.quantity) : 0
}

const changeRoomServiceQuantity = (roomId, service, delta) => {
  const roomKey = String(roomId || '')
  const name = String(service?.name || '').trim()
  if (!roomKey || !name) return
  const selected = cloneAdditionalServicesSelected()
  const index = selected.findIndex(item => String(item?.room_id || '') === roomKey && String(item?.name || '') === name)
  const nextQty = getRoomServiceQuantity(roomId, name) + Number(delta || 0)
  if (nextQty <= 0) {
    if (index >= 0) selected.splice(index, 1)
    form.value.additional_services_selected = selected
    return
  }
  if (index >= 0) {
    selected[index].quantity = normalizeAddonQuantity(nextQty)
  } else {
    selected.push({ room_id: roomKey, name, quantity: normalizeAddonQuantity(nextQty) })
  }
  form.value.additional_services_selected = selected
}

const findRoomSubserviceItem = (roomId, serviceName, subName) => {
  const item = findRoomServiceItem(roomId, serviceName)
  const subs = Array.isArray(item?.subservices) ? item.subservices : []
  return subs.find(sub => String(sub?.name || '') === String(subName || '')) || null
}

const isRoomSubserviceSelected = (roomId, serviceName, subName) => Boolean(findRoomSubserviceItem(roomId, serviceName, subName))

const getRoomSubserviceQuantity = (roomId, serviceName, subName) => {
  const item = findRoomSubserviceItem(roomId, serviceName, subName)
  return item ? addonQuantityValue(item?.quantity) : 0
}

const changeRoomSubserviceQuantity = (roomId, serviceName, sub, delta) => {
  const roomKey = String(roomId || '')
  const name = String(serviceName || '').trim()
  const subName = String(sub?.name || '').trim()
  if (!roomKey || !name || !subName) return
  const selected = cloneAdditionalServicesSelected()
  let item = selected.find(entry => String(entry?.room_id || '') === roomKey && String(entry?.name || '') === name)
  if (!item) {
    item = { room_id: roomKey, name, quantity: 1, subservices: [] }
    selected.push(item)
  }
  const subs = Array.isArray(item.subservices) ? [...item.subservices] : []
  const subIndex = subs.findIndex(entry => String(entry?.name || '') === subName)
  const nextQty = getRoomSubserviceQuantity(roomId, name, subName) + Number(delta || 0)
  if (nextQty <= 0) {
    if (subIndex >= 0) subs.splice(subIndex, 1)
  } else if (subIndex >= 0) {
    subs[subIndex].quantity = normalizeAddonQuantity(nextQty)
  } else {
    subs.push({ name: subName, quantity: normalizeAddonQuantity(nextQty) })
  }
  if (subs.length) {
    item.subservices = subs
  } else {
    const itemIndex = selected.findIndex(entry => String(entry?.room_id || '') === roomKey && String(entry?.name || '') === name)
    if (itemIndex >= 0) selected.splice(itemIndex, 1)
  }
  form.value.additional_services_selected = selected
}

const toggleSubservice = (serviceName, subName) => {
  const name = String(serviceName || '').trim()
  const sub = String(subName || '').trim()
  if (!name || !sub) return
  const selected = Array.isArray(form.value.additional_services_selected) ? [...form.value.additional_services_selected] : []
  let item = selected.find(s => String(s?.name || '') === name)
  if (!item) {
    item = { name, quantity: 1, subservices: [{ name: sub, quantity: 1 }] }
    selected.push(item)
    form.value.additional_services_selected = selected
    return
  }
  const subs = Array.isArray(item.subservices) ? [...item.subservices] : []
  const idx = subs.findIndex(s => String(s?.name || '') === sub)
  if (idx >= 0) {
    subs.splice(idx, 1)
  } else {
    subs.push({ name: sub, quantity: 1 })
  }
  if (subs.length === 0) {
    form.value.additional_services_selected = selected.filter(s => String(s?.name || '') !== name)
  } else {
    item.subservices = subs
    form.value.additional_services_selected = selected
  }
}

const getSubserviceQuantity = (serviceName, subName) => {
  const item = (form.value.additional_services_selected || []).find(s => String(s?.name || '') === String(serviceName || ''))
  const sub = (Array.isArray(item?.subservices) ? item.subservices : []).find(s => String(s?.name || '') === String(subName || ''))
  return addonQuantityValue(sub?.quantity)
}

const updateSubserviceQuantity = (serviceName, subName, value) => {
  const name = String(serviceName || '').trim()
  const sub = String(subName || '').trim()
  if (!name || !sub) return
  const selected = Array.isArray(form.value.additional_services_selected) ? [...form.value.additional_services_selected] : []
  const item = selected.find(s => String(s?.name || '') === name)
  if (!item) return
  const subs = Array.isArray(item.subservices) ? [...item.subservices] : []
  const target = subs.find(s => String(s?.name || '') === sub)
  if (!target) return
  target.quantity = normalizeAddonQuantity(value)
  item.subservices = subs
  form.value.additional_services_selected = selected
}

const changeSubserviceQuantity = (serviceName, subName, delta) => {
  const next = getSubserviceQuantity(serviceName, subName) + Number(delta || 0)
  updateSubserviceQuantity(serviceName, subName, Math.max(1, next))
}

const getServiceLineTotal = (service) => Number(service?.price || 0) * getServiceQuantity(service?.name)
const getSubserviceLineTotal = (serviceName, sub) => Number(sub?.price || 0) * getSubserviceQuantity(serviceName, sub?.name)

const resetQuickCustomerState = () => {
  customerSearch.value = ''
  customerResultsOpen.value = false
  selectedCustomer.value = null
  showQuickCustomerForm.value = false
  quickCustomerForm.value = createEmptyQuickCustomerForm()
}

const syncQuickCustomerFormFromBooking = () => {
  quickCustomerForm.value = {
    ...createEmptyQuickCustomerForm(),
    first_name: String(form.value.customer_first_name || '').trim(),
    last_name: String(form.value.customer_last_name || '').trim(),
    phone: String(form.value.customer_phone || '').trim(),
    email: String(form.value.customer_email || '').trim(),
    identity_type: String(form.value.guest_id_type || '').trim(),
    identity_number: String(form.value.guest_id_number || '').trim(),
  }
}

const openCustomerResults = async () => {
  customerResultsOpen.value = true
  await fetchCustomers(String(customerSearch.value || '').trim())
}

const selectCustomer = (customer) => {
  if (!customer) return
  selectedCustomer.value = customer
  form.value.customer_kind = 'individual'
  form.value.customer = customer.id
  form.value.customer_first_name = String(customer.first_name || '').trim()
  form.value.customer_last_name = String(customer.last_name || '').trim()
  form.value.customer_phone = String(customer.phone || '').trim()
  form.value.customer_email = String(customer.email || '').trim()
  if (form.value.booking_type === 'room') {
    form.value.guest_id_type = String(customer.identity_type || form.value.guest_id_type || 'passport').trim()
    form.value.guest_id_number = String(customer.identity_number || '').trim()
  }
  skipCustomerSearch.value = true
  customerSearch.value = customer.full_name || `${customer.first_name || ''} ${customer.last_name || ''}`.trim() || customer.phone || ''
  customerResultsOpen.value = false
  showQuickCustomerForm.value = false
}

const clearSelectedCustomer = () => {
  selectedCustomer.value = null
  form.value.customer = null
  customerSearch.value = ''
  customerResultsOpen.value = true
}

const toggleQuickCustomerForm = () => {
  showQuickCustomerForm.value = !showQuickCustomerForm.value
  if (showQuickCustomerForm.value) {
    syncQuickCustomerFormFromBooking()
  }
}

const createQuickCustomer = async () => {
  if (savingCustomer.value) return
  if (!String(quickCustomerForm.value.first_name || '').trim() && !String(quickCustomerForm.value.last_name || '').trim()) {
    notify('Le nom du client est requis', 'warning')
    return
  }
  if (!String(quickCustomerForm.value.phone || '').trim()) {
    notify('Le téléphone du client est requis', 'warning')
    return
  }
  if (form.value.booking_type === 'room' && (!String(quickCustomerForm.value.identity_type || '').trim() || !String(quickCustomerForm.value.identity_number || '').trim())) {
    notify('Pour une chambre, la pièce d’identité du client est obligatoire', 'warning')
    return
  }

  savingCustomer.value = true
  try {
    const payload = {
      first_name: String(quickCustomerForm.value.first_name || '').trim(),
      last_name: String(quickCustomerForm.value.last_name || '').trim(),
      phone: String(quickCustomerForm.value.phone || '').trim(),
      email: String(quickCustomerForm.value.email || '').trim(),
      identity_type: String(quickCustomerForm.value.identity_type || '').trim(),
      identity_number: String(quickCustomerForm.value.identity_number || '').trim(),
      address: String(quickCustomerForm.value.address || '').trim(),
      notes: String(quickCustomerForm.value.notes || '').trim(),
    }
    const response = await api.post('customers/', payload)
    const createdCustomer = response?.data || null
    if (createdCustomer) {
      customers.value = [createdCustomer, ...customers.value.filter(item => Number(item?.id) !== Number(createdCustomer.id))]
      selectCustomer(createdCustomer)
      notify('Client créé et sélectionné', 'success')
    }
  } catch (error) {
    const data = error?.response?.data || {}
    notify(data.phone || data.first_name || data.detail || 'Impossible de créer le client', 'danger')
  } finally {
    savingCustomer.value = false
  }
}

const filteredBookings = computed(() => {
  return bookings.value.filter(b => {
    const q = search.value.toLowerCase().trim()
    const matchesSearch = q === '' ||
      String(b.customer_name || '').toLowerCase().includes(q) ||
      String(b.customer_email || '').toLowerCase().includes(q) ||
      String(b.hall_name || '').toLowerCase().includes(q) ||
      String(b.room_display || '').toLowerCase().includes(q)
    const matchesStatus = statusFilter.value === '' || b.status === statusFilter.value
    const matchesType = hallFilter.value === '' || (
      (hallFilter.value === 'hall' && b.booking_type === 'hall') || (hallFilter.value === 'room' && b.booking_type === 'room')
    )
    const matchesEventType = eventTypeFilter.value === '' || (eventTypeFilter.value === 'Autres'
      ? String(b.event_type || '').startsWith('Autres: ')
      : b.event_type === eventTypeFilter.value)

    const matchesDate = inRangeYmd(b.created_at, rangeStartYmd.value, rangeEndYmd.value)

    const amount = Number(b.total_price || 0)
    const minOk = minAmount.value == null || minAmount.value === '' || amount >= Number(minAmount.value)
    const maxOk = maxAmount.value == null || maxAmount.value === '' || amount <= Number(maxAmount.value)

    return matchesSearch && matchesStatus && matchesType && matchesEventType && matchesDate && minOk && maxOk
  })
})
const formStayHistory = computed(() => {
  if (form.value.booking_type !== 'room') return []
  const guestName = activeGuestName.value.toLowerCase()
  const guestIdNumber = String(form.value.guest_id_number || '').trim().toLowerCase()
  const customerEmail = String(form.value.customer_email || '').trim().toLowerCase()
  return bookings.value
    .filter((booking) => {
      if (booking.booking_type !== 'room') return false
      if (Number(booking.id) === Number(form.value.id || 0)) return false
      const sameId = guestIdNumber && String(booking.guest_id_number || '').trim().toLowerCase() === guestIdNumber
      const sameGuest = guestName && String(booking.guest_full_name || '').trim().toLowerCase() === guestName
      const sameEmail = customerEmail && String(booking.customer_email || '').trim().toLowerCase() === customerEmail
      return sameId || sameGuest || sameEmail
    })
    .slice()
    .sort((a, b) => new Date(b.start_date || 0) - new Date(a.start_date || 0))
    .slice(0, 5)
    .map(booking => ({
      id: booking.id,
      room_display: booking.room_display,
      start_date: booking.start_date,
      end_date: booking.end_date,
      status: booking.status,
      checked_in_at: booking.checked_in_at,
      checked_out_at: booking.checked_out_at,
    }))
})

const {
  sortedItems: sortedBookings,
  toggleSort: toggleBookingSort,
  isSortActive: isBookingSortActive,
  sortIconClass: bookingSortIconClass,
} = useTableSort(filteredBookings, {
  initialKey: 'id',
  initialDirection: 'desc',
  accessors: {
    total_price: booking => Number(booking?.total_price || 0),
  },
})

const getBookingDisplayId = (booking) => booking?.code || 'LBR00000001'
const getBookingItemNames = (booking) => {
  const b = booking || {}
  const type = String(b.booking_type || '').toLowerCase()
  if (type === 'hall') {
    const name = b.hall_name || (b.hall && b.hall.name) || ''
    return name ? [name] : []
  }
  if (type !== 'room') return []
  const names = []
  if (Array.isArray(b.room_stays) && b.room_stays.length) {
    for (const s of b.room_stays) {
      const n = String(s?.room_display || '').trim()
      if (n) names.push(n)
    }
  }
  if (!names.length && String(b.room_display_summary || '').trim()) {
    const parts = String(b.room_display_summary).split(',').map(s => s.trim()).filter(Boolean)
    names.push(...parts)
  }
  if (!names.length && String(b.room_display || '').trim()) {
    names.push(String(b.room_display).trim())
  }
  const uniq = Array.from(new Set(names))
  if (uniq.length) return uniq
  const cnt = Number(b.room_count || 0)
  if (cnt > 0) return [cnt > 1 ? `${cnt} chambres` : 'Chambre']
  return []
}
const _htmlEscapeBookingItem = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const getBookingItemSummary = (booking) => {
  const names = getBookingItemNames(booking)
  if (!names.length) {
    return { html: '<span style="color:var(--gray-400);">—</span>', plain: '-' }
  }
  if (names.length === 1) {
    return { html: _htmlEscapeBookingItem(names[0]), plain: names[0] }
  }
  if (names.length === 2) {
    return { html: `${_htmlEscapeBookingItem(names[0])} <span style="color:var(--gray-400)">&</span> ${_htmlEscapeBookingItem(names[1])}`, plain: `${names[0]} & ${names[1]}` }
  }
  return {
    html: `${_htmlEscapeBookingItem(names[0])}, ${_htmlEscapeBookingItem(names[1])}, <span class="text-cta-table">voir plus…</span>`,
    plain: `${names[0]}, ${names[1]}, voir plus…`,
  }
}
const guestIdSummary = (booking) => {
  const type = String(booking?.guest_id_type || '').trim()
  const number = String(booking?.guest_id_number || '').trim()
  if (!type && !number) return '-'
  const label = guestIdTypeOptions.find(option => option.value === type)?.label || type || 'Pièce'
  return [label, number].filter(Boolean).join(' • ')
}
const extractApiErrorMessage = (payload) => {
  if (!payload) return ''
  if (typeof payload === 'string') return payload
  if (Array.isArray(payload)) {
    for (const item of payload) {
      const message = extractApiErrorMessage(item)
      if (message) return message
    }
    return ''
  }
  if (typeof payload === 'object') {
    for (const value of Object.values(payload)) {
      const message = extractApiErrorMessage(value)
      if (message) return message
    }
  }
  return ''
}

const {
  paginatedItems: paginatedBookings,
  totalItems: bookingsTotalItems,
  startIndex: bookingsStartIndex,
  endIndex: bookingsEndIndex,
  canPrev: bookingsCanPrev,
  canNext: bookingsCanNext,
  prevPage: bookingsPrevPage,
  nextPage: bookingsNextPage,
} = usePagination(sortedBookings, 50)

const saveBooking = async () => {
  expandAllSections()
  savingBooking.value = true
  const previewWindow = !isEditing.value && process.client
    ? window.open('', '_blank', 'width=1180,height=920')
    : null
  if (previewWindow && !previewWindow.closed) {
    try {
      previewWindow.document.open('text/html', 'replace')
      previewWindow.document.write(`<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Préparation de la facture</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      font-family: Arial, sans-serif;
      background: #f8fafc;
      color: #0f172a;
    }
    .preview-loading {
      width: min(520px, 100%);
      padding: 28px;
      border-radius: 24px;
      border: 1px solid #dbe3ee;
      background: #ffffff;
      box-shadow: 0 24px 50px rgba(15, 23, 42, 0.1);
      text-align: center;
    }
    .preview-loading strong {
      display: block;
      font-size: 1.15rem;
      margin-bottom: 10px;
    }
    .preview-loading span {
      color: #64748b;
      line-height: 1.6;
    }
  </style>
</head>
<body>
  <div class="preview-loading">
    <strong>Préparation de la facture...</strong>
    <span>La fenêtre d’aperçu reste ouverte pendant l’enregistrement de la réservation.</span>
  </div>
</body>
</html>`)
      previewWindow.document.close()
    } catch {}
  }
  try {
    const payload = buildBookingPayload()
    if (form.value.booking_type === 'room' && !selectedRoomIds.value.length) {
      if (previewWindow && !previewWindow.closed) previewWindow.close()
      notify('Complétez les informations de réservation avant de continuer', 'warning')
      return
    }
    if (isEditing.value) {
      await api.put(`bookings/${form.value.id}/`, payload)
      notify('Réservation mise à jour avec succès', 'success')
    } else {
      if (form.value.booking_type === 'room') {
        const unavailable = selectedRooms.value.filter(room => isRoomUnavailable(room.id))
        if (unavailable.length) {
          if (previewWindow && !previewWindow.closed) previewWindow.close()
          notify(`Ces chambres ne sont plus disponibles: ${unavailable.map(room => room.room_number).join(', ')}`, 'warning')
          return
        }
      }
      const response = await api.post('bookings/', payload)
      await fetchBookings()
      const createdBooking = bookings.value.find(booking => booking.id === response.data?.id) || response.data
      if (form.value.booking_type === 'room' && selectedRoomIds.value.length > 1) {
        notify(`Réservation multi-chambres créée avec succès (${selectedRoomIds.value.length} chambres)`, 'success')
      } else if (payload.customer_email) {
        notify(response.data?.email_sent ? 'Nouvelle réservation créée et email envoyé' : 'Nouvelle réservation créée, mais email non envoyé', response.data?.email_sent ? 'success' : 'warning')
      } else {
        notify('Nouvelle réservation créée', 'success')
      }
      if (createdBooking) {
        openReservationFacturePrintPreview(createdBooking, Boolean(response.data?.email_sent), previewWindow)
      } else if (previewWindow && !previewWindow.closed) {
        previewWindow.close()
      }
    }
    showFormModal.value = false
    if (isEditing.value) {
      fetchBookings()
    }
  } catch (error) {
    if (previewWindow && !previewWindow.closed) previewWindow.close()
    const data = error?.response?.data || {}
    notify(extractApiErrorMessage(data) || 'Erreur lors de l\'enregistrement', 'danger')
  } finally {
    savingBooking.value = false
  }
}

const deleteBooking = async () => {
  if (!selectedBooking.value?.id) return
  if (!canDeleteBookings.value) {
    notify('Ce role ne peut pas supprimer une reservation', 'warning')
    showDeleteModal.value = false
    return
  }
  deletingBooking.value = true
  try {
    await api.delete(`bookings/${selectedBooking.value.id}/`)
    notify('Réservation supprimée', 'danger')
    showDeleteModal.value = false
    fetchBookings()
  } catch (error) {
    notify('Erreur lors de la suppression', 'danger')
  } finally {
    deletingBooking.value = false
  }
}

const approve = async (booking) => {
  if (!booking?.id) return
  closeActions()
  actionBookingId.value = booking.id
  actionType.value = 'approve'
  try {
    await api.patch(`bookings/${booking.id}/`, { status: 'confirmed' })
    notify(`Réservation de ${booking.customer_name} approuvée`, 'success')
    fetchBookings()
  } catch (error) {
    notify('Erreur lors de l\'approbation', 'danger')
  } finally {
    actionBookingId.value = null
    actionType.value = ''
  }
}

const reject = async (booking) => {
  if (!booking?.id) return
  closeActions()
  actionBookingId.value = booking.id
  actionType.value = 'reject'
  try {
    await api.patch(`bookings/${booking.id}/`, { status: 'cancelled' })
    notify(`Réservation de ${booking.customer_name} rejetée`, 'warning')
    fetchBookings()
  } catch (error) {
    notify('Erreur lors du rejet', 'danger')
  } finally {
    actionBookingId.value = null
    actionType.value = ''
  }
}

const getStatusTranslation = (status) => {
  const map = {
    pending: 'En attente',
    confirmed: 'Confirmé',
    paid: 'Payé',
    cancelled: 'Annulé'
  }
  return map[status] || status
}

const getBadgeClass = (status) => {
  const map = {
    pending: 'badge-warning',
    confirmed: 'badge-info',
    paid: 'badge-success',
    cancelled: 'badge-danger'
  }
  return map[status] || ''
}

const openAddModal = () => {
  isEditing.value = false
  roomFilter.value = 'all'
  form.value = {
    ...createEmptyBookingForm(),
    hall: halls.value[0]?.id || null,
    room: rooms.value[0]?.id || '',
    rooms_selected: rooms.value[0]?.id ? [String(rooms.value[0].id)] : [],
  }
  discountEnabled.value = false
  resetQuickCustomerState()
  daysCount.value = 0
  expandAllSections()
  fetchCustomers()
  fetchCalendarRanges()
  showFormModal.value = true
}

const editBooking = (booking) => {
  closeActions()
  isEditing.value = true
  roomFilter.value = 'all'
  form.value = mapBookingToForm(booking)
  discountEnabled.value = canManageBookingDiscount.value && (Number(form.value.discount_amount || 0) > 0 || Boolean(String(form.value.discount_reason || '').trim()))
  selectedCustomer.value = booking?.customer && form.value.customer_kind !== 'organization'
    ? {
      id: booking.customer,
      first_name: form.value.customer_first_name,
      last_name: form.value.customer_last_name,
      full_name: booking.customer_full_name || `${form.value.customer_first_name} ${form.value.customer_last_name}`.trim(),
      phone: booking.customer_profile_phone || booking.customer_phone || '',
      email: booking.customer_profile_email || booking.customer_email || '',
      identity_type: booking.customer_profile_identity_type || booking.guest_id_type || '',
      identity_number: booking.customer_profile_identity_number || booking.guest_id_number || '',
    }
    : null
  customerSearch.value = selectedCustomer.value?.full_name || ''
  customerResultsOpen.value = false
  showQuickCustomerForm.value = false
  fetchCalendarRanges()
  calculatePrice()
  expandAllSections()
  showFormModal.value = true
}

const viewBooking = (booking) => {
  closeActions()
  selectedBooking.value = booking
  showViewModal.value = true
}

const confirmDelete = (booking) => {
  closeActions()
  if (!canDeleteBookings.value) {
    notify('Ce role ne peut pas supprimer une reservation', 'warning')
    return
  }
  selectedBooking.value = booking
  showDeleteModal.value = true
}

const printBookingFacture = async (booking) => {
  closeActions()
  await printReservationFacture(booking)
}

const printBookingJeton = async (booking) => {
  closeActions()
  await printReservationJeton(booking)
}

const normalizeEventType = (eventType, eventTypeOther = '') => {
  if (eventType !== 'Autres') return eventType
  const details = String(eventTypeOther || '').trim()
  return details ? `Autres: ${details}` : 'Autres'
}

const mapBookingToForm = (booking) => {
  const rawEventType = String(booking?.event_type || '')
  const isKnown = eventTypeOptions.includes(rawEventType)
  const rawFull = String(booking?.customer_name || '').trim()
  const nameParts = rawFull.split(' ').filter(Boolean)
  const customer_first_name = nameParts[0] || ''
  const customer_last_name = nameParts.length > 1 ? nameParts.slice(1).join(' ') : ''

  if (booking?.booking_type === 'room') {
    return {
      ...booking,
      customer: booking?.customer || null,
      customer_kind: booking?.customer_kind || 'individual',
      customer_first_name,
      customer_last_name,
      organization_name: booking?.organization_name || '',
      organization_contact_name: booking?.organization_contact_name || '',
      rooms_selected: Array.isArray(booking?.room_ids) && booking.room_ids.length
        ? booking.room_ids.map(id => String(id))
        : (booking?.room ? [String(booking.room)] : []),
      additional_services_selected: normalizeAdditionalServicesSelection(booking?.additional_services_selected),
      discount_amount: Number(booking?.discount_amount || 0),
      discount_reason: String(booking?.discount_reason || ''),
      event_type: 'Séjour',
      event_type_other: '',
    }
  }

  if (isKnown) {
    return {
      ...booking,
      customer: booking?.customer || null,
      customer_kind: booking?.customer_kind || 'individual',
      customer_first_name,
      customer_last_name,
      organization_name: booking?.organization_name || '',
      organization_contact_name: booking?.organization_contact_name || '',
      rooms_selected: [],
      additional_services_selected: normalizeAdditionalServicesSelection(booking?.additional_services_selected),
      discount_amount: Number(booking?.discount_amount || 0),
      discount_reason: String(booking?.discount_reason || ''),
      event_type_other: '',
    }
  }

  const otherPrefix = 'Autres: '
  return {
    ...booking,
    customer: booking?.customer || null,
    customer_kind: booking?.customer_kind || 'individual',
    customer_first_name,
    customer_last_name,
    organization_name: booking?.organization_name || '',
    organization_contact_name: booking?.organization_contact_name || '',
    rooms_selected: [],
    additional_services_selected: normalizeAdditionalServicesSelection(booking?.additional_services_selected),
    discount_amount: Number(booking?.discount_amount || 0),
    discount_reason: String(booking?.discount_reason || ''),
    event_type: 'Autres',
    event_type_other: rawEventType.startsWith(otherPrefix) ? rawEventType.slice(otherPrefix.length) : rawEventType,
  }
}

const buildBookingPayload = () => {
  const { event_type_other, customer_first_name, customer_last_name, rooms_selected, ...payload } = form.value
  const fullName = `${String(customer_first_name || '').trim()} ${String(customer_last_name || '').trim()}`.trim()
  const customerName = form.value.customer_kind === 'organization'
    ? String(form.value.organization_name || '').trim()
    : fullName
  const guestName = payload.booking_type === 'room'
    ? (form.value.customer_kind === 'organization'
      ? String(form.value.organization_contact_name || '').trim()
      : fullName)
    : ''
  return {
    ...payload,
    discount_amount: Math.max(0, Number(payload.discount_amount || 0)),
    discount_reason: String(payload.discount_reason || '').trim(),
    additional_services_selected: normalizeAdditionalServicesSelection(payload.additional_services_selected),
    customer: form.value.customer_kind === 'organization' ? null : (payload.customer || null),
    room: payload.booking_type === 'room' ? (payload.room || selectedRoomIds.value[0] || '') : '',
    room_ids: payload.booking_type === 'room' ? selectedRoomIds.value.map(id => Number(id)) : [],
    customer_name: customerName,
    customer_email: String(payload.customer_email || '').trim(),
    customer_phone: String(payload.customer_phone || '').trim(),
    guest_full_name: guestName,
    guest_id_type: '',
    guest_id_number: '',
    event_type: payload.booking_type === 'room' ? 'Séjour' : normalizeEventType(form.value.event_type, event_type_other),
  }
}

const buildPdfFileName = (prefix, identifier = '') => {
  const normalizedIdentifier = String(identifier || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return normalizedIdentifier
    ? `${prefix}-${normalizedIdentifier}.pdf`
    : buildExportFileName(prefix, 'pdf')
}

const buildReservationFacturePdfHtml = (booking, emailSent = null) => {
  const displayId = getBookingDisplayId(booking)
  const reservationNumber = booking?.id || '-'
  const bookedItemLabel = booking?.booking_type === 'room'
    ? ((Number(booking?.room_count || 0) > 1) ? 'Chambres' : 'Chambre')
    : 'Salle'
  const bookedItemName = booking?.booking_type === 'room' ? (booking?.room_display || '') : (booking?.hall_name || '')
  const emailValue = booking?.customer_email || 'Non renseigné'
  const emailSentLabel = typeof emailSent === 'boolean' ? (emailSent ? 'Oui' : 'Non') : '-'
  const periodLabel = formatDateRange(booking?.start_date, booking?.end_date)
  const clientRows = [
    ['Client', booking?.customer_name || '-'],
    ...(booking?.customer_kind === 'organization'
      ? [
        ['Organisation', booking?.organization_name || booking?.customer_name || '-'],
        ['Contact', booking?.organization_contact_name || booking?.guest_full_name || '-'],
      ]
      : []),
    ['Email client', emailValue],
  ]
  const discountVal = Number(booking?.discount_amount || 0)
  const totalVal = Number(booking?.total_price || 0)
  const grossVal = totalVal + discountVal
  const reservationRows = [
    [bookedItemLabel, bookedItemName || '-'],
    ['Evénement', booking?.event_type || '-'],
    ['Période', periodLabel || '-'],
    ['Montant total', formatMoney(totalVal)],
    ['Statut', getStatusTranslation(booking?.status)],
  ]
  const followUpRows = [
    ['Code de réservation', displayId],
    ['Numéro de réservation', reservationNumber],
  ]

  if (typeof emailSent === 'boolean') {
    followUpRows.push(['Email envoyé', emailSentLabel])
  }

  if (booking?.booking_type === 'room') {
    followUpRows.push(['Client hébergé', booking?.guest_full_name || booking?.customer_name || '-'])
    if (booking?.customer_kind !== 'organization') {
      followUpRows.push(['Pièce', guestIdSummary(booking)])
    }
  }

  return buildPdfDocumentHtml({
    title: 'Facture de réservation',
    documentTitle: `Facture ${displayId}`,
    subtitle: 'Facture officielle de réservation émise par LaBertha Villa. A conserver pour le suivi du séjour ou de l événement.',
    typeLabel: 'Facture de réservation',
    headerVariant: 'ticket',
    headerEyebrow: 'FACTURE DE RÉSERVATION',
    headerReference: displayId,
    tableTitle: 'Détails de la réservation',
    tableTitles: ['Résumé de la réservation', 'Client et contact', 'Prestations et montants', 'Suivi du dossier'],
    periodLabel,
    contentHtml: `
      <div class="section-card">
        <div class="section-header"><h2>Résumé de la réservation</h2></div>
        <table>
          <thead>
            <tr>
              <th>Information</th>
              <th>Valeur</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Code de réservation</td>
              <td>${escapeHtml(displayId)}</td>
            </tr>
            <tr>
              <td>Numéro de réservation</td>
              <td>${escapeHtml(reservationNumber)}</td>
            </tr>
            <tr>
              <td>Client</td>
              <td>${escapeHtml(booking?.customer_name || '-')}</td>
            </tr>
            <tr>
              <td>${escapeHtml(bookedItemLabel)}</td>
              <td>${escapeHtml(bookedItemName || '-')}</td>
            </tr>
            <tr>
              <td>Période</td>
              <td>${escapeHtml(periodLabel || '-')}</td>
            </tr>
            <tr>
              <td>Montant total</td>
              <td><strong>${escapeHtml(formatMoney(booking?.total_price))}</strong></td>
            </tr>
            <tr>
              <td>Statut</td>
              <td>${escapeHtml(getStatusTranslation(booking?.status))}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="section-card">
        <div class="section-header"><h2>Client et contact</h2></div>
        <table>
          <thead>
            <tr>
              <th>Information</th>
              <th>Valeur</th>
            </tr>
          </thead>
          <tbody>
            ${clientRows.map(([label, value]) => `
              <tr>
                <td>${escapeHtml(label)}</td>
                <td>${escapeHtml(value)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      <div class="section-card">
        <div class="section-header"><h2>Prestations et montants</h2></div>
        <table>
          <thead>
            <tr>
              <th>Information</th>
              <th>Valeur</th>
            </tr>
          </thead>
          <tbody>
            ${reservationRows.map(([label, value]) => `
              <tr>
                <td>${escapeHtml(label)}</td>
                <td>${escapeHtml(value)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      <div class="section-card">
        <div class="section-header"><h2>Suivi du dossier</h2></div>
        <table>
          <thead>
            <tr>
              <th>Information</th>
              <th>Valeur</th>
            </tr>
          </thead>
          <tbody>
            ${followUpRows.map(([label, value]) => `
              <tr>
                <td>${escapeHtml(label)}</td>
                <td>${escapeHtml(value)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      <div class="section-card">
        <div class="section-header"><h2>Note</h2></div>
        <p>Merci pour votre confiance. Cette facture atteste la prise en compte de votre réservation auprès de LaBertha Villa. Un reçu officiel vous sera remis à chaque encaissement de paiement.</p>
      </div>
    `,
  })
}

const openReservationFacturePrintPreview = (booking, emailSent = null, previewWindow = null) => {
  if (!process.client || !booking) return
  const html = buildReservationFacturePdfHtml(booking, emailSent)
  const ok = openPrintPreviewHtml({
    html,
    title: `Facture ${getBookingDisplayId(booking)}`,
    autoPrint: false,
    printWindow: previewWindow,
  })
  if (!ok) {
    notify('Impossible d’ouvrir l’aperçu d’impression de la facture', 'warning')
  }
}

const printReservationFacture = async (booking) => {
  if (!process.client || !booking) return
  const html = buildReservationFacturePdfHtml(booking)
  const ok = await downloadPdfHtml({
    html,
    fileName: buildPdfFileName('facture-reservation', getBookingDisplayId(booking)),
  })
  if (!ok) {
    notify('Impossible de télécharger la facture PDF', 'warning')
  }
}

const buildReservationJetonPdfHtml = (booking, emailSent = null) => {
  const displayId = getBookingDisplayId(booking)
  const reservationNumber = booking?.id || '-'
  const bookedItemLabel = booking?.booking_type === 'room'
    ? ((Number(booking?.room_count || 0) > 1) ? 'Chambres' : 'Chambre')
    : 'Salle'
  const bookedItemName = booking?.booking_type === 'room' ? (booking?.room_display || '') : (booking?.hall_name || '')
  const emailValue = booking?.customer_email || 'Non renseigné'
  const emailSentLabel = typeof emailSent === 'boolean' ? (emailSent ? 'Oui' : 'Non') : '-'
  const periodLabel = formatDateRange(booking?.start_date, booking?.end_date)
  const clientRows = [
    ['Client', booking?.customer_name || '-'],
    ...(booking?.customer_kind === 'organization'
      ? [
        ['Organisation', booking?.organization_name || booking?.customer_name || '-'],
        ['Contact', booking?.organization_contact_name || booking?.guest_full_name || '-'],
      ]
      : []),
    ['Email client', emailValue],
  ]
  const discountVal = Number(booking?.discount_amount || 0)
  const totalVal = Number(booking?.total_price || 0)
  const grossVal = totalVal + discountVal
  const reservationRows = [
    [bookedItemLabel, bookedItemName || '-'],
    ['Evénement', booking?.event_type || '-'],
    ['Période', periodLabel || '-'],
    ...(discountVal > 0
      ? [
        ['Montant brut', formatMoney(grossVal)],
        [`Remise accordée${booking?.discount_reason ? ` (${booking.discount_reason})` : ''}`, `-${formatMoney(discountVal)}`],
        ['Montant net', formatMoney(totalVal)],
      ]
      : [['Montant', formatMoney(totalVal)]]),
    ['Statut', getStatusTranslation(booking?.status)],
  ]
  const followUpRows = [
    ['Code de réservation', displayId],
    ['Numéro', reservationNumber],
  ]

  if (typeof emailSent === 'boolean') {
    followUpRows.push(['Email envoyé', emailSentLabel])
  }

  if (booking?.booking_type === 'room') {
    followUpRows.push(['Client hébergé', booking?.guest_full_name || booking?.customer_name || '-'])
    if (booking?.customer_kind !== 'organization') {
      followUpRows.push(['Pièce', guestIdSummary(booking)])
    }
  }

  return buildPdfDocumentHtml({
    title: 'Jeton de réservation',
    documentTitle: `Jeton ${displayId}`,
    subtitle: 'Jeton officiel de reservation a presenter pour le suivi de votre dossier ou a l accueil.',
    typeLabel: 'Jeton PDF',
    headerVariant: 'ticket',
    headerEyebrow: 'Document de suivi',
    headerReference: displayId,
    tableTitle: 'Détails du jeton',
    tableTitles: ['Résumé du jeton', 'Client et contact', 'Réservation', 'Suivi du dossier'],
    periodLabel,
    contentHtml: `
      <div class="section-card">
        <div class="section-header"><h2>Résumé du jeton</h2></div>
        <table>
          <thead>
            <tr>
              <th>Information</th>
              <th>Valeur</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Code de réservation</td>
              <td>${escapeHtml(displayId)}</td>
            </tr>
            <tr>
              <td>Numéro</td>
              <td>${escapeHtml(reservationNumber)}</td>
            </tr>
            <tr>
              <td>Client</td>
              <td>${escapeHtml(booking?.customer_name || '-')}</td>
            </tr>
            <tr>
              <td>${escapeHtml(bookedItemLabel)}</td>
              <td>${escapeHtml(bookedItemName || '-')}</td>
            </tr>
            <tr>
              <td>Période</td>
              <td>${escapeHtml(periodLabel || '-')}</td>
            </tr>
            <tr>
              <td>Montant</td>
              <td>${escapeHtml(formatMoney(booking?.total_price))}</td>
            </tr>
            <tr>
              <td>Statut</td>
              <td>${escapeHtml(getStatusTranslation(booking?.status))}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="section-card">
        <div class="section-header"><h2>Client et contact</h2></div>
        <table>
          <thead>
            <tr>
              <th>Information</th>
              <th>Valeur</th>
            </tr>
          </thead>
          <tbody>
            ${clientRows.map(([label, value]) => `
              <tr>
                <td>${escapeHtml(label)}</td>
                <td>${escapeHtml(value)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      <div class="section-card">
        <div class="section-header"><h2>Réservation</h2></div>
        <table>
          <thead>
            <tr>
              <th>Information</th>
              <th>Valeur</th>
            </tr>
          </thead>
          <tbody>
            ${reservationRows.map(([label, value]) => `
              <tr>
                <td>${escapeHtml(label)}</td>
                <td>${escapeHtml(value)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      <div class="section-card">
        <div class="section-header"><h2>Suivi du dossier</h2></div>
        <table>
          <thead>
            <tr>
              <th>Information</th>
              <th>Valeur</th>
            </tr>
          </thead>
          <tbody>
            ${followUpRows.map(([label, value]) => `
              <tr>
                <td>${escapeHtml(label)}</td>
                <td>${escapeHtml(value)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      <div class="section-card">
        <div class="section-header"><h2>Note</h2></div>
        <p>Merci de conserver ce jeton. Il peut vous etre demande lors du suivi de votre dossier ou a l arrivee.</p>
      </div>
    `,
  })
}

const openReservationJetonPrintPreview = (booking, emailSent = null, previewWindow = null) => {
  if (!process.client || !booking) return
  const html = buildReservationJetonPdfHtml(booking, emailSent)
  const ok = openPrintPreviewHtml({
    html,
    title: `Jeton ${getBookingDisplayId(booking)}`,
    autoPrint: false,
    printWindow: previewWindow,
  })
  if (!ok) {
    notify('Impossible d’ouvrir l’aperçu d’impression du jeton', 'warning')
  }
}

const printReservationJeton = async (booking) => {
  if (!process.client || !booking) return
  const html = buildReservationJetonPdfHtml(booking)
  const ok = await downloadPdfHtml({
    html,
    fileName: buildPdfFileName('jeton-reservation', getBookingDisplayId(booking)),
  })
  if (!ok) {
    notify('Impossible de télécharger le jeton PDF', 'warning')
  }
}
</script>

<style scoped>
.bookings-page {
  padding: 0;
}

.admin-cards {
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--space-10);
  gap: var(--space-4);
  flex-wrap: wrap;
}

.page-header h1 {
  font-size: 1.75rem;
  font-weight: 800;
  color: #0f172a;
  margin-bottom: 0;
}

.page-header p {
  color: #64748b;
  font-size: 0.9rem;
  font-weight: 500;
}

.header-actions {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: .5rem;
}

.controls-top {
  width: 100%;
  display: flex;
  gap: var(--space-3);
  align-items: center;
}

.filters-panel {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-4);
  margin-top: var(--space-4);
}

.filter-range-note {
  margin-top: 0.75rem;
  color: #64748b;
  font-size: 0.85rem;
  font-weight: 700;
}

.filters-toggle {
  display: none;
  width: 42px;
  height: 42px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #475569;
}

.filters-toggle.active {
  background: rgba(212, 175, 55, .18);
  border-color: rgba(212, 175, 55, .35);
  color: #0f172a;
}

.actions-dropdown {
  position: relative;
  display: inline-flex;
}

.actions-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 200px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow: 0 14px 35px rgba(15, 23, 42, 0.12);
  padding: 6px;
  z-index: 30;
}

.actions-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  color: #334155;
  font-weight: 700;
  font-size: 0.9rem;
  text-align: left;
}

.actions-item:hover {
  background: #f8fafc;
  color: #0f172a;
}

.actions-item:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.actions-item.danger {
  color: #dc2626;
}

.actions-item.danger:hover {
  background: #fef2f2;
  color: #b91c1c;
}

@media (max-width: 992px) {
  .filters-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .filters-panel {
    gap: var(--space-3);
  }
}

.header-actions {
  display: flex;
  gap: var(--space-3);
}

.controls {
  display: flex;
  gap: var(--space-4);
  margin-bottom: var(--space-8);
  padding: var(--space-4) var(--space-6);
  align-items: center;
  height: auto;
  flex-wrap: wrap;
}

.search-wrapper {
  flex-grow: 1;
  position: relative;
}

.search-icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
  font-size: 0.9rem;
}

.search-input-clean {
  width: 100%;
  padding: 0.625rem 1rem 0.625rem 2.5rem;
  border: 1px solid #e2e8f0;
  border-radius: var(--rounded-md);
  font-size: 0.9rem;
  background: #f8fafc;
  transition: var(--transition-fast);
}

.search-input-clean:focus {
  background: white;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.1);
}

.filter-select-clean {
  padding: 0.625rem 2rem 0.625rem 1rem;
  border: 1px solid #e2e8f0;
  border-radius: var(--rounded-md);
  font-size: 0.9rem;
  background: #f8fafc;
  color: #475569;
  font-weight: 600;
  cursor: pointer;
}

.filter-input-clean {
  padding: 0.625rem 1rem;
  border: 1px solid #e2e8f0;
  border-radius: var(--rounded-md);
  font-size: 0.9rem;
  background: #f8fafc;
  color: #475569;
  font-weight: 600;
  transition: var(--transition-fast);
}

.filter-input-clean:focus {
  background: white;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.1);
}

.table-title {
  font-size: 1rem;
  font-weight: 800;
  margin-bottom: var(--space-6);
  color: #1e293b;
  padding: 0 var(--space-2);
}

.bookings-table {
  width: 100%;
}

.customer-name {
  font-weight: 700;
  color: var(--gray-900);
  font-size: 0.95rem;
}

.customer-email {
  font-size: 0.8rem;
  color: var(--gray-500);
  font-weight: 500;
}

.customer-meta {
  margin-top: 0.3rem;
  font-size: 0.78rem;
  color: #64748b;
  font-weight: 600;
}

.amount-cell {
  font-weight: 800;
  color: #0f172a;
  font-size: 0.9rem;
}

.btn-icon {
  width: 34px;
  height: 34px;
  font-size: 1.1rem;
  background: #f8fafc;
  color: #94a3b8;
}

.btn-icon:hover {
  background: #f1f5f9;
}

.btn-icon.approve:hover { color: var(--success); }
.btn-icon.reject:hover { color: var(--warning); }
.btn-icon.view:hover { color: var(--info); }
.btn-icon.edit:hover { color: var(--primary); }
.btn-icon.delete:hover { color: var(--danger); }
.btn-icon.pay:hover { color: #b45309; }

.entity-view-modal { display: grid; gap: 18px; }
.entity-view-hero { display: flex; align-items: center; gap: 16px; padding: 18px; border-radius: 20px; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); color: #ffffff; }
.entity-view-avatar { width: 64px; height: 64px; border-radius: 18px; background: rgba(255,255,255,.14); border: 1px solid rgba(255,255,255,.18); display: flex; align-items: center; justify-content: center; font-size: 1rem; font-weight: 800; letter-spacing: .08em; flex-shrink: 0; }
.entity-view-main { min-width: 0; flex: 1; }
.entity-view-code { display: inline-flex; align-items: center; padding: 6px 10px; border-radius: 999px; background: rgba(255,255,255,.14); font-size: .72rem; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; }
.entity-view-main h3 { margin: 6px 0 4px; font-size: 1.15rem; font-weight: 800; color: #ffffff; }
.entity-view-main p { margin: 0; color: rgba(255,255,255,.78); font-size: .92rem; }
.entity-view-badges { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
.entity-view-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.entity-view-card { border: 1px solid #e2e8f0; border-radius: 18px; background: #ffffff; padding: 16px; }
.entity-view-card-full { grid-column: 1 / -1; }
.entity-view-card-title { margin-bottom: 14px; font-size: .78rem; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: #64748b; }
.entity-view-list { display: grid; gap: 10px; }
.entity-view-item { display: flex; justify-content: space-between; gap: 12px; padding: 10px 12px; border-radius: 14px; background: #f8fafc; border: 1px solid #e2e8f0; }
.entity-view-label { color: #64748b; font-size: .82rem; font-weight: 700; }
.entity-view-value { color: #0f172a; font-size: .9rem; font-weight: 700; text-align: right; word-break: break-word; }

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-4);
}

.booking-form-shell {
  display: grid;
  gap: 1rem;
}

.booking-form-hero {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.15rem 1.2rem;
  border: 1px solid rgba(191, 219, 254, 0.9);
  border-radius: 24px;
  background:
    radial-gradient(circle at top right, rgba(59, 130, 246, 0.14), transparent 34%),
    linear-gradient(135deg, #ffffff 0%, #f8fbff 52%, #eef6ff 100%);
  box-shadow: 0 16px 32px rgba(15, 23, 42, 0.08);
}

.booking-form-hero-copy {
  display: grid;
  gap: 0.35rem;
}

.booking-form-eyebrow {
  display: inline-flex;
  width: fit-content;
  align-items: center;
  padding: 0.35rem 0.7rem;
  border-radius: 999px;
  background: rgba(37, 99, 235, 0.1);
  color: #1d4ed8;
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.booking-form-hero-copy h3 {
  margin: 0;
  color: #0f172a;
  font-size: 1.2rem;
  font-weight: 800;
}

.booking-form-hero-copy p {
  margin: 0;
  color: #64748b;
  line-height: 1.6;
  max-width: 44rem;
}

.booking-form-hero-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.55rem;
}

.booking-form-chip {
  display: inline-flex;
  align-items: center;
  padding: 0.5rem 0.85rem;
  border-radius: 999px;
  border: 1px solid #dbeafe;
  background: rgba(255, 255, 255, 0.85);
  color: #334155;
  font-size: 0.8rem;
  font-weight: 700;
  white-space: nowrap;
}

.booking-form-chip.accent {
  border-color: rgba(212, 175, 55, 0.3);
  background: rgba(212, 175, 55, 0.12);
  color: #8a6a12;
}

.booking-form-section {
  display: grid;
  gap: 1rem;
  padding: 1.05rem 1.1rem 1.15rem;
  border: 1px solid var(--gray-200);
  border-radius: 22px;
  background: linear-gradient(180deg, #ffffff 0%, #fbfdff 100%);
  box-shadow: 0 10px 26px rgba(15, 23, 42, 0.05);
}

.booking-form-section-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.booking-form-section-kicker {
  display: inline-flex;
  align-items: center;
  margin-bottom: 0.25rem;
  color: #2563eb;
  font-size: 0.73rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.booking-form-section-head h4 {
  margin: 0;
  color: #0f172a;
  font-size: 1rem;
  font-weight: 800;
}

.booking-form-section-head p {
  margin: 0;
  max-width: 28rem;
  color: #64748b;
  line-height: 1.55;
  font-size: 0.9rem;
}

.booking-form-grid {
  gap: 1rem;
}

.customer-lookup-card,
.quick-customer-card {
  padding: 1rem;
  border: 1px solid #dbeafe;
  border-radius: 18px;
  background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%);
}

.organization-booking-note,
.organization-room-note {
  padding: 0.95rem 1rem;
  border-radius: 16px;
  border: 1px solid #c7d2fe;
  background: linear-gradient(180deg, #ffffff 0%, #f8faff 100%);
  display: grid;
  gap: 0.25rem;
}

.organization-booking-note strong,
.organization-room-note strong {
  color: #1e293b;
}

.organization-booking-note small,
.organization-room-note small {
  color: #64748b;
  line-height: 1.5;
}

.customer-lookup-head,
.quick-customer-head,
.quick-customer-actions,
.selected-customer-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.customer-lookup-head small,
.quick-customer-head span,
.quick-customer-actions small {
  color: #64748b;
  line-height: 1.45;
}

.customer-search-shell {
  position: relative;
  margin-top: 0.8rem;
}

.customer-search-icon {
  position: absolute;
  top: 50%;
  left: 14px;
  transform: translateY(-50%);
  color: #64748b;
}

.customer-search-input {
  padding-left: 40px;
}

.customer-results-list {
  display: grid;
  gap: 0.55rem;
  margin-top: 0.8rem;
}

.customer-result-item,
.customer-results-empty,
.selected-customer-card {
  padding: 0.85rem 1rem;
  border-radius: 14px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
}

.customer-result-item {
  display: grid;
  gap: 0.2rem;
  text-align: left;
  transition: all 0.18s ease;
}

.customer-result-item strong,
.selected-customer-main strong {
  color: #0f172a;
}

.customer-result-item span,
.selected-customer-main span {
  color: #64748b;
  font-size: 0.85rem;
}

.customer-result-item:hover {
  border-color: #bfdbfe;
  background: #eff6ff;
}

.selected-customer-main {
  display: grid;
  gap: 0.18rem;
}

.quick-customer-grid {
  margin-top: 0.85rem;
}

.quick-customer-actions {
  margin-top: 0.85rem;
}

.room-picker {
  padding: 1rem;
  border: 1px solid rgba(148, 163, 184, 0.26);
  border-radius: 22px;
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
  box-shadow: 0 16px 34px -30px rgba(15, 23, 42, 0.45);
}

.room-picker-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.85rem;
  flex-wrap: wrap;
  margin-bottom: 0.9rem;
}

.room-picker-intro {
  display: flex;
  align-items: flex-start;
  gap: 0.7rem;
  min-width: 0;
}

.room-picker-icon {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: linear-gradient(135deg, #0b1220 0%, #1e293b 100%);
  color: #d4af37;
  font-size: 0.9rem;
  box-shadow: 0 10px 20px -14px rgba(2, 6, 23, 0.8);
}

.room-picker-copy {
  display: grid;
  gap: 0.18rem;
  min-width: 0;
}

.room-picker-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.room-picker-title .form-label {
  margin: 0;
}

.room-picker-count {
  padding: 0.12rem 0.45rem;
  border-radius: 999px;
  background: rgba(212, 175, 55, 0.16);
  color: #8a6414;
  font-size: 0.64rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  font-variant-numeric: tabular-nums;
}

.room-picker-copy small {
  color: #64748b;
  font-size: 0.8rem;
  line-height: 1.45;
}

.room-picker-tools {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
  margin-left: auto;
}

.room-filter {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  background: #eef2f7;
}

.room-filter-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.38rem 0.7rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: #64748b;
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.18s ease, color 0.18s ease, box-shadow 0.18s ease;
}

.room-filter-btn span {
  padding: 0.05rem 0.3rem;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.07);
  color: inherit;
  font-size: 0.6rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.room-filter-btn:hover {
  color: #0f172a;
}

.room-filter-btn.active {
  background: #0b1220;
  color: #fefce8;
  box-shadow: 0 10px 18px -12px rgba(2, 6, 23, 0.7);
}

.room-filter-btn.active span {
  background: rgba(255, 255, 255, 0.16);
  color: #fde68a;
}

.room-select-all {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.42rem 0.8rem;
  border-radius: 999px;
  border: 1px solid rgba(212, 175, 55, 0.45);
  background: rgba(212, 175, 55, 0.1);
  color: #8a6414;
  font-size: 0.72rem;
  font-weight: 800;
  cursor: pointer;
  transition: background 0.18s ease, border-color 0.18s ease, transform 0.18s ease;
}

.room-select-all:hover {
  background: rgba(212, 175, 55, 0.18);
  border-color: #d4af37;
  transform: translateY(-1px);
}

.room-picker-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 0.6rem;
}

.room-tile {
  position: relative;
  display: grid;
  gap: 0.3rem;
  align-content: start;
  padding: 0.75rem 0.8rem 0.7rem;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  cursor: pointer;
  isolation: isolate;
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
}

.room-tile:hover {
  transform: translateY(-2px);
  border-color: rgba(212, 175, 55, 0.6);
  box-shadow: 0 18px 30px -24px rgba(15, 23, 42, 0.5);
}

.room-tile:focus-within {
  outline: 2px solid rgba(212, 175, 55, 0.75);
  outline-offset: 2px;
}

.room-tile-input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.room-tile-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
}

.room-tile-number {
  font-family: var(--font-serif, Georgia, serif);
  font-size: 1.32rem;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.01em;
  color: #0b1220;
  font-variant-numeric: tabular-nums;
}

.room-tile-check {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 50%;
  border: 1.5px dashed rgba(148, 163, 184, 0.7);
  color: transparent;
  font-size: 0.55rem;
  transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease, transform 0.18s ease;
}

.room-tile:hover .room-tile-check {
  border-color: #d4af37;
  color: rgba(212, 175, 55, 0.65);
}

.room-tile-name {
  color: #334155;
  font-size: 0.82rem;
  font-weight: 600;
  line-height: 1.35;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.room-tile-tags {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  flex-wrap: wrap;
}

.room-tile-type {
  color: #64748b;
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.room-tile-status {
  display: inline-flex;
  align-items: center;
  gap: 0.28rem;
  padding: 0.12rem 0.42rem;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.14);
  color: #475569;
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.01em;
  white-space: nowrap;
}

.room-tile-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
}

.room-tile-status.is-free {
  background: rgba(34, 197, 94, 0.13);
  color: #15803d;
}

.room-tile-status.is-booked {
  background: rgba(245, 158, 11, 0.16);
  color: #b45309;
}

.room-tile-status.is-busy {
  background: rgba(239, 68, 68, 0.13);
  color: #b91c1c;
}

.room-tile-status.is-clean {
  background: rgba(14, 165, 233, 0.13);
  color: #0369a1;
}

.room-tile-foot {
  display: flex;
  align-items: baseline;
  gap: 0.25rem;
  margin-top: 0.08rem;
}

.room-tile-price {
  color: #0f172a;
  font-size: 0.82rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.room-tile-unit {
  color: #94a3b8;
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.room-tile-booked {
  display: flex;
  align-items: flex-start;
  gap: 0.3rem;
  color: #b91c1c;
  font-size: 0.6rem;
  font-weight: 600;
  line-height: 1.35;
}

.room-tile-booked i {
  margin-top: 0.12rem;
  font-size: 0.58rem;
}

.room-tile.selected {
  border-color: rgba(212, 175, 55, 0.9);
  background: linear-gradient(135deg, #0b1220 0%, #16233b 62%, #1e293b 100%);
  box-shadow: 0 20px 34px -24px rgba(2, 6, 23, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

.room-tile.selected:hover {
  border-color: #f4d03f;
}

.room-tile.selected .room-tile-number {
  color: #f4d03f;
}

.room-tile.selected .room-tile-name {
  color: #f8fafc;
}

.room-tile.selected .room-tile-type {
  color: #94a3b8;
}

.room-tile.selected .room-tile-price {
  color: #fefce8;
}

.room-tile.selected .room-tile-unit {
  color: #94a3b8;
}

.room-tile.selected .room-tile-status {
  background: rgba(255, 255, 255, 0.12);
  color: #f8fafc;
}

.room-tile.selected .room-tile-booked {
  color: #fecaca;
}

.room-tile.selected .room-tile-check {
  border-style: solid;
  border-color: rgba(212, 175, 55, 0.9);
  background: linear-gradient(135deg, #d4af37 0%, #f4d03f 100%);
  color: #0b1220;
  transform: scale(1.02);
}

.room-tile.unavailable {
  cursor: not-allowed;
  border-style: dashed;
  border-color: rgba(148, 163, 184, 0.35);
  background: repeating-linear-gradient(135deg, #f8fafc 0 8px, #f1f5f9 8px 16px);
  box-shadow: none;
}

.room-tile.unavailable:hover {
  transform: none;
  border-color: rgba(148, 163, 184, 0.45);
  box-shadow: none;
}

.room-tile.unavailable .room-tile-number {
  color: #94a3b8;
}

.room-tile.unavailable .room-tile-name {
  color: #94a3b8;
}

.room-tile.unavailable .room-tile-price {
  color: #94a3b8;
}

.room-tile.unavailable .room-tile-check {
  display: none;
}

.room-tile.maintenance {
  border-color: rgba(248, 113, 113, 0.45);
}

.room-picker-empty {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.85rem;
  border: 1px dashed rgba(148, 163, 184, 0.5);
  border-radius: 14px;
  background: #f8fafc;
}

.room-picker-empty-icon {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 11px;
  background: #eef2f7;
  color: #94a3b8;
  font-size: 0.85rem;
}

.room-picker-empty strong {
  display: block;
  color: #334155;
  font-size: 0.84rem;
}

.room-picker-empty small {
  display: block;
  color: #64748b;
  font-size: 0.72rem;
  line-height: 1.4;
}

.room-picker-empty .btn {
  margin-left: auto;
}

.room-picker-selection {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  flex-wrap: wrap;
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px dashed rgba(148, 163, 184, 0.4);
}

.room-picker-selection-label {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  margin-right: 0.15rem;
  color: #8a6414;
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.room-selected-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  max-width: 100%;
  padding: 0.28rem 0.55rem;
  border: 1px solid rgba(212, 175, 55, 0.45);
  border-radius: 999px;
  background: rgba(212, 175, 55, 0.12);
  color: #0b1220;
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease;
}

.room-selected-chip strong {
  font-weight: 800;
}

.room-selected-chip span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #64748b;
}

.room-selected-chip i {
  color: #94a3b8;
  font-size: 0.55rem;
}

.room-selected-chip:hover {
  border-color: rgba(185, 28, 28, 0.5);
  background: rgba(239, 68, 68, 0.08);
  color: #b91c1c;
}

.room-selected-chip:hover i {
  color: #b91c1c;
}

.room-selection-clear {
  margin-left: auto;
  padding: 0.28rem 0.5rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: #8a6414;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: background 0.18s ease, color 0.18s ease;
}

.room-selection-clear:hover {
  background: rgba(185, 28, 28, 0.08);
  color: #b91c1c;
}

/* ───── Récapitulatif du montant ───── */
.booking-recap {
  display: grid;
  gap: 1rem;
  margin-top: 1.1rem;
  padding: 1.15rem 1.25rem 1.2rem;
  border: 1px solid #e2e8f0;
  border-radius: 20px;
  background: linear-gradient(180deg, #ffffff 0%, #fbfcfe 100%);
  box-shadow: 0 20px 44px -42px rgba(15, 23, 42, 0.65);
}

.booking-recap-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 0.9rem;
  border-bottom: 1px dashed rgba(148, 163, 184, 0.34);
}

.booking-recap-heading {
  display: grid;
  gap: 0.18rem;
  min-width: 0;
}

.booking-recap-eyebrow {
  display: inline-flex;
  width: fit-content;
  align-items: center;
  gap: 0.35rem;
  color: #8a6414;
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.booking-recap-heading h4 {
  margin: 0;
  color: #0b1220;
  font-family: var(--font-serif, Georgia, serif);
  font-size: 1.1rem;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.booking-recap-heading p {
  margin: 0.1rem 0 0;
  color: #64748b;
  font-size: 0.78rem;
  line-height: 1.45;
}

.booking-recap-total {
  display: grid;
  gap: 0.1rem;
  flex-shrink: 0;
  padding: 0.55rem 0.95rem;
  border: 1px solid rgba(212, 175, 55, 0.45);
  border-radius: 16px;
  background: linear-gradient(135deg, #0b1220 0%, #1e293b 100%);
  text-align: right;
}

.booking-recap-total span {
  color: #d4af37;
  font-size: 0.56rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.booking-recap-total strong {
  color: #fefce8;
  font-family: var(--font-serif, Georgia, serif);
  font-size: 1.32rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  line-height: 1.15;
  font-variant-numeric: tabular-nums;
}

.booking-recap-body {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  gap: 1rem;
  align-items: start;
}

.booking-recap-lines {
  display: grid;
  gap: 0.1rem;
}

.breakdown-line {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.28rem 0;
  color: #334155;
  font-size: 0.82rem;
}

.breakdown-line .breakdown-label {
  color: #64748b;
  font-weight: 600;
}

.breakdown-line .breakdown-value {
  color: #0f172a;
  font-weight: 700;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.breakdown-line.dotted {
  padding-top: 0.45rem;
  margin-top: 0.15rem;
  border-top: 1px dashed rgba(148, 163, 184, 0.4);
}

.breakdown-total-line {
  padding-top: 0.5rem;
  margin-top: 0.25rem;
  border-top: 1px solid rgba(212, 175, 55, 0.4);
}

.breakdown-total-line .breakdown-label {
  color: #0b1220;
  font-weight: 800;
}

.breakdown-total-line .breakdown-value {
  color: #0b1220;
  font-family: var(--font-serif, Georgia, serif);
  font-size: 1rem;
  font-weight: 700;
}

.breakdown-line.tcsth-line .breakdown-label {
  color: #8a6414;
  font-weight: 700;
}

.breakdown-line .tcsth-value {
  color: #b45309;
  font-weight: 800;
}

.booking-recap-kpis {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

.recap-kpi {
  display: grid;
  gap: 0.15rem;
  padding: 0.5rem 0.65rem;
  border: 1px solid #e8edf4;
  border-radius: 12px;
  background: #f8fafc;
}

.recap-kpi-label {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  color: #7c8798;
  font-size: 0.56rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.recap-kpi-label i {
  font-size: 0.55rem;
  color: rgba(212, 175, 55, 0.9);
}

.recap-kpi strong {
  color: #0f172a;
  font-size: 0.82rem;
  font-weight: 800;
  line-height: 1.25;
  word-break: break-word;
  font-variant-numeric: tabular-nums;
}

.recap-kpi strong.is-positive {
  color: #059669;
}

.booking-recap-hint {
  display: flex;
  align-items: flex-start;
  gap: 0.45rem;
  margin: 0;
  padding: 0.6rem 0.75rem;
  border: 1px dashed rgba(148, 163, 184, 0.45);
  border-radius: 12px;
  color: #64748b;
  font-size: 0.74rem;
  line-height: 1.5;
}

.booking-recap-hint i {
  margin-top: 0.18rem;
  color: #94a3b8;
  font-size: 0.72rem;
}

html[data-admin-theme="dark"] .booking-recap {
  border-color: rgba(51, 65, 85, 0.95);
  background: linear-gradient(180deg, #0f172a 0%, #0b1220 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.02);
}

html[data-admin-theme="dark"] .booking-recap-head {
  border-color: rgba(51, 65, 85, 0.9);
}

html[data-admin-theme="dark"] .booking-recap-eyebrow {
  color: #f4d03f;
}

html[data-admin-theme="dark"] .booking-recap-heading h4 {
  color: #f8fafc;
}

html[data-admin-theme="dark"] .booking-recap-heading p {
  color: #94a3b8;
}

html[data-admin-theme="dark"] .booking-recap-total {
  border-color: rgba(212, 175, 55, 0.42);
  background: linear-gradient(135deg, #16233b 0%, #1e293b 100%);
}

html[data-admin-theme="dark"] .booking-recap-total strong {
  color: #fefce8;
}

html[data-admin-theme="dark"] .breakdown-line {
  color: #cbd5e1;
}

html[data-admin-theme="dark"] .breakdown-line .breakdown-label {
  color: #94a3b8;
}

html[data-admin-theme="dark"] .breakdown-line .breakdown-value {
  color: #e2e8f0;
}

html[data-admin-theme="dark"] .breakdown-line.dotted {
  border-top-color: rgba(71, 85, 105, 0.85);
}

html[data-admin-theme="dark"] .breakdown-total-line {
  border-top-color: rgba(212, 175, 55, 0.35);
}

html[data-admin-theme="dark"] .breakdown-total-line .breakdown-label,
html[data-admin-theme="dark"] .breakdown-total-line .breakdown-value {
  color: #fefce8;
}

html[data-admin-theme="dark"] .breakdown-line.tcsth-line .breakdown-label {
  color: #fde68a;
}

html[data-admin-theme="dark"] .breakdown-line .tcsth-value {
  color: #fbbf24;
}

html[data-admin-theme="dark"] .recap-kpi {
  border-color: rgba(51, 65, 85, 0.9);
  background: rgba(30, 41, 59, 0.55);
}

html[data-admin-theme="dark"] .recap-kpi-label {
  color: #94a3b8;
}

html[data-admin-theme="dark"] .recap-kpi-label i {
  color: #f4d03f;
}

html[data-admin-theme="dark"] .recap-kpi strong {
  color: #f8fafc;
}

html[data-admin-theme="dark"] .recap-kpi strong.is-positive {
  color: #34d399;
}

html[data-admin-theme="dark"] .booking-recap-hint {
  border-color: rgba(51, 65, 85, 0.9);
  color: #94a3b8;
}

html[data-admin-theme="dark"] .booking-recap-hint i {
  color: #64748b;
}

.room-booking-note {
  padding: 0.95rem 1rem;
  border: 1px solid #dbeafe;
  border-radius: 16px;
  background: linear-gradient(135deg, #f8fbff 0%, #eef6ff 100%);
  box-shadow: 0 10px 24px rgba(148, 163, 184, 0.12);
}

.room-booking-note strong {
  color: #0f172a;
}

.room-booking-note small {
  display: block;
  color: #475569;
  line-height: 1.5;
}

.room-booking-note-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.35rem;
  flex-wrap: wrap;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  padding: 0.35rem 0.7rem;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 800;
  border: 1px solid transparent;
}

.status-available {
  background: #ecfdf3;
  color: #15803d;
  border-color: #bbf7d0;
}

.status-occupied {
  background: #eff6ff;
  color: #1d4ed8;
  border-color: #bfdbfe;
}

.status-cleaning {
  background: #ecfeff;
  color: #0f766e;
  border-color: #a5f3fc;
}

.status-maintenance {
  background: #fef2f2;
  color: #b91c1c;
  border-color: #fecaca;
}

.stay-history-card {
  border: 1px solid var(--gray-200);
  border-radius: 18px;
  background: var(--gray-50);
  padding: 1rem;
}

.stay-history-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
  flex-wrap: wrap;
  color: var(--gray-900);
}

.stay-history-list {
  display: grid;
  gap: 0.75rem;
}

.stay-history-list.compact {
  gap: 0.55rem;
}

.stay-history-item {
  display: grid;
  gap: 0.15rem;
  padding: 0.85rem 1rem;
  border: 1px solid var(--gray-200);
  border-radius: 14px;
  background: #ffffff;
  color: var(--gray-700);
  font-size: 0.88rem;
}

.stay-history-item strong {
  color: var(--gray-900);
}

.form-group.full {
  grid-column: span 2;
}

.calendar-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 6px;
  margin-bottom: 10px;
}

.calendar-nav {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.icon-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #334155;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.weekday-row {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 8px;
  color: #64748b;
  font-weight: 800;
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.weekday-row span {
  text-align: center;
}

.calendar-grid-admin {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 8px;
}

.day-cell {
  height: 38px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  font-weight: 800;
  color: #0f172a;
}

.day-cell.muted {
  opacity: 0.55;
}

.day-cell.booked {
  background: rgba(220, 38, 38, 0.08);
  border-color: rgba(220, 38, 38, 0.18);
  color: #991b1b;
}

.day-cell.disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.day-cell.start,
.day-cell.end {
  background: rgba(212, 175, 55, 0.18);
  border-color: rgba(212, 175, 55, 0.35);
  color: #0f172a;
}

.day-cell.inrange {
  background: rgba(212, 175, 55, 0.12);
  border-color: rgba(212, 175, 55, 0.22);
}

.calendar-legend {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  margin-top: 12px;
  color: #64748b;
  font-weight: 700;
  font-size: 0.85rem;
}

.calendar-legend .dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 999px;
  margin-right: 6px;
  vertical-align: middle;
}

.calendar-legend .dot.booked {
  background: #dc2626;
}

.calendar-legend .dot.selected {
  background: #d4af37;
}

.calendar-legend .dot.range {
  background: rgba(212, 175, 55, 0.45);
}

.selected-period-card {
  margin-top: 14px;
  padding: 14px 16px;
  border-radius: 18px;
  border: 1px solid #e2e8f0;
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.06);
}

.selected-period-label {
  color: #64748b;
  font-size: 0.76rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.selected-period-value {
  margin-top: 0.35rem;
  color: #0f172a;
  font-size: 1rem;
  font-weight: 800;
}

.selected-period-hint {
  margin-top: 0.35rem;
  color: #64748b;
  font-size: 0.85rem;
  line-height: 1.45;
}

.addons-section {
  border-top: 1px solid var(--gray-200);
  padding-top: 14px;
}

.addons-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 10px;
}

.addons-total {
  color: var(--gray-900);
  font-weight: 900;
}

.addons-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.addons-empty-state {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 1rem 1.05rem;
  border: 1px dashed rgba(148, 163, 184, 0.55);
  border-radius: 18px;
  background: linear-gradient(180deg, #f8fafc 0%, #ffffff 100%);
}

.addons-empty-state strong {
  color: #0f172a;
  font-size: 0.92rem;
  font-weight: 800;
}

.addons-empty-state small {
  color: #64748b;
  font-size: 0.84rem;
  line-height: 1.45;
}

.room-addons-section {
  border-top: 1px solid var(--gray-200);
}

.room-service-groups {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.room-service-group {
  border: 1px solid #e6ebf2;
  border-radius: 18px;
  padding: 0.85rem 0.9rem 0.95rem;
  background: linear-gradient(180deg, #ffffff 0%, #fbfcfe 100%);
}

.room-service-group-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.8rem;
  padding-bottom: 0.7rem;
  border-bottom: 1px dashed rgba(148, 163, 184, 0.34);
}

.rsg-room {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-width: 0;
}

.rsg-badge {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: linear-gradient(135deg, #0b1220 0%, #1e293b 100%);
  color: #f4d03f;
  font-family: var(--font-serif, Georgia, serif);
  font-size: 0.88rem;
  font-weight: 700;
  letter-spacing: 0.01em;
  box-shadow: 0 10px 18px -14px rgba(2, 6, 23, 0.8);
}

.rsg-copy {
  display: grid;
  gap: 0.16rem;
  min-width: 0;
}

.rsg-copy strong {
  color: #0b1220;
  font-size: 0.88rem;
  font-weight: 800;
  line-height: 1.25;
}

.rsg-status {
  width: fit-content;
  font-size: 0.54rem;
  padding: 0.1rem 0.4rem;
}

.rsg-count {
  flex-shrink: 0;
  padding: 0.22rem 0.55rem;
  border: 1px solid rgba(212, 175, 55, 0.35);
  border-radius: 999px;
  background: rgba(212, 175, 55, 0.1);
  color: #8a6414;
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  white-space: nowrap;
}

.room-service-flex {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 0.5rem;
}

.room-service-card {
  position: relative;
  display: grid;
  gap: 0.55rem;
  padding: 0.65rem 0.7rem;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #ffffff;
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
}

.room-service-card:hover {
  transform: translateY(-1px);
  border-color: rgba(212, 175, 55, 0.6);
  box-shadow: 0 14px 24px -22px rgba(15, 23, 42, 0.6);
}

.room-service-card.is-active {
  border-color: rgba(212, 175, 55, 0.85);
  background: linear-gradient(135deg, #0b1220 0%, #16233b 60%, #1e293b 100%);
  box-shadow: 0 18px 30px -26px rgba(2, 6, 23, 0.75);
}

.room-service-card-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
}

.room-service-card-top strong {
  color: #0f172a;
  font-size: 0.8rem;
  font-weight: 800;
  line-height: 1.25;
}

.room-service-card-top span {
  flex-shrink: 0;
  color: #0b1220;
  font-size: 0.74rem;
  font-weight: 800;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.room-service-card.is-active .room-service-card-top strong {
  color: #fefce8;
}

.room-service-card.is-active .room-service-card-top span {
  color: #f4d03f;
}

.room-service-card-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
}

.room-service-card-bottom small {
  color: #94a3b8;
  font-size: 0.56rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.rsc-line-total {
  color: #8a6414;
  font-size: 0.7rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.room-service-card.is-active .rsc-line-total {
  color: #fde68a;
}

.room-service-stepper {
  display: inline-flex;
  align-items: center;
  gap: 0.1rem;
  padding: 0.12rem;
  border: 1px solid #e8edf4;
  border-radius: 10px;
  background: #f8fafc;
}

.room-service-card.is-active .room-service-stepper {
  border-color: rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.08);
}

.room-service-step-btn {
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: #475569;
  font-size: 0.6rem;
  cursor: pointer;
  transition: background 0.18s ease, color 0.18s ease;
}

.room-service-step-btn:hover:not(:disabled) {
  background: rgba(212, 175, 55, 0.18);
  color: #8a6414;
}

.room-service-step-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.room-service-card.is-active .room-service-step-btn {
  color: #fefce8;
}

.room-service-card.is-active .room-service-step-btn:hover:not(:disabled) {
  background: rgba(212, 175, 55, 0.24);
  color: #f4d03f;
}

.room-service-qty {
  min-width: 20px;
  text-align: center;
  color: #0f172a;
  font-size: 0.76rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.room-service-card.is-active .room-service-qty {
  color: #fefce8;
}

.room-service-card-stack {
  grid-column: 1 / -1;
  gap: 0.6rem;
}

.room-service-card-stack > .room-service-card-top span {
  padding: 0.14rem 0.45rem;
  border: 1px solid rgba(212, 175, 55, 0.32);
  border-radius: 999px;
  background: rgba(212, 175, 55, 0.1);
  color: #8a6414;
  font-size: 0.54rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.room-subservice-flex {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
  gap: 0.45rem;
}

.room-subservice-card {
  display: grid;
  gap: 0.5rem;
  padding: 0.55rem 0.6rem;
  border: 1px solid #e8edf4;
  border-radius: 12px;
  background: #f8fafc;
  transition: border-color 0.18s ease, background 0.18s ease, box-shadow 0.18s ease;
}

.room-subservice-card:hover {
  border-color: rgba(212, 175, 55, 0.55);
  background: #ffffff;
}

.room-subservice-card.is-active {
  border-color: rgba(212, 175, 55, 0.8);
  background: linear-gradient(135deg, #0b1220 0%, #1e293b 100%);
  box-shadow: 0 14px 24px -22px rgba(2, 6, 23, 0.7);
}

.room-subservice-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.4rem;
}

.room-subservice-top strong {
  color: #0f172a;
  font-size: 0.76rem;
  font-weight: 800;
  line-height: 1.25;
}

.room-subservice-top span {
  flex-shrink: 0;
  color: #0b1220;
  font-size: 0.72rem;
  font-weight: 800;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.room-subservice-card.is-active .room-subservice-top strong {
  color: #fefce8;
}

.room-subservice-card.is-active .room-subservice-top span {
  color: #f4d03f;
}

.room-subservice-card.is-active .room-service-card-bottom small {
  color: #94a3b8;
}

.room-subservice-card.is-active .room-service-stepper {
  border-color: rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.08);
}

.room-subservice-card.is-active .room-service-step-btn {
  color: #fefce8;
}

.room-subservice-card.is-active .room-service-step-btn:hover:not(:disabled) {
  background: rgba(212, 175, 55, 0.24);
  color: #f4d03f;
}

.room-subservice-card.is-active .room-service-qty {
  color: #fefce8;
}

.room-subservice-card.is-active .rsc-line-total {
  color: #fde68a;
}

.room-addons-empty {
  border-style: dashed;
}

/* ── Services additionnels (salle) — version compacte ── */
.addon-item {
  border: 1px solid #e6ebf2;
  border-radius: 16px;
  background: #ffffff;
  overflow: hidden;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.addon-item:hover {
  border-color: rgba(212, 175, 55, 0.45);
  box-shadow: 0 16px 30px -30px rgba(15, 23, 42, 0.6);
}

.addon-line {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0.9rem;
  align-items: center;
  padding: 0.8rem 0.95rem;
}

.addon-toggle {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}

.addon-toggle input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.toggle-switch {
  position: relative;
  width: 42px;
  height: 24px;
  border-radius: 999px;
  background: #cbd5e1;
  flex-shrink: 0;
  transition: background 0.2s ease;
}

.toggle-knob {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--white);
  box-shadow: 0 3px 8px rgba(15, 23, 42, 0.18);
  transition: transform 0.2s ease;
}

.addon-toggle.is-active .toggle-switch {
  background: linear-gradient(135deg, #d4af37 0%, #f4d03f 100%);
}

.addon-toggle.is-active .toggle-knob {
  transform: translateX(18px);
}

.addon-toggle-copy {
  display: grid;
  gap: 0.1rem;
  min-width: 0;
  flex: 1;
}

.addon-toggle-copy strong {
  color: var(--gray-900);
  font-size: 0.88rem;
  font-weight: 800;
}

.addon-toggle-copy small {
  color: #94a3b8;
  font-size: 0.72rem;
  line-height: 1.35;
}

.addon-toggle.is-active .addon-toggle-copy small {
  color: #8a6414;
}

.addon-side {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0;
  border: 0;
  background: transparent;
}

.addon-side-top {
  display: grid;
  gap: 0.05rem;
  justify-items: end;
  text-align: right;
}

.addon-price {
  color: var(--gray-900);
  font-weight: 800;
  white-space: nowrap;
  font-size: 0.92rem;
  font-variant-numeric: tabular-nums;
}

.addon-unit {
  color: #94a3b8;
  font-size: 0.54rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.addon-qty-control {
  display: flex;
  align-items: center;
  gap: 0.15rem;
  padding: 0.15rem;
  border: 1px solid #e8edf4;
  border-radius: 10px;
  background: #f8fafc;
  transition: opacity 0.18s ease;
}

.addon-qty-control.is-disabled {
  opacity: 0.5;
}

.addon-qty-label {
  padding-left: 0.3rem;
  color: #94a3b8;
  font-size: 0.52rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.addon-stepper {
  display: flex;
  align-items: center;
  gap: 0.1rem;
}

.addon-step-btn {
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.6rem;
  cursor: pointer;
  transition: background 0.18s ease, color 0.18s ease;
}

.addon-step-btn:hover:not(:disabled) {
  background: rgba(212, 175, 55, 0.18);
  color: #8a6414;
}

.addon-step-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.addon-qty-input {
  width: 36px;
  min-width: 36px;
  height: 26px;
  min-height: 0 !important;
  padding: 0;
  border: 0 !important;
  border-radius: 0;
  background: transparent !important;
  box-shadow: none !important;
  color: var(--gray-900);
  font-size: 0.8rem;
  font-weight: 800;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.addon-qty-input:focus {
  box-shadow: none !important;
}

.addon-line-total {
  display: inline-flex;
  align-items: center;
  padding: 0.28rem 0.55rem;
  border: 1px solid rgba(212, 175, 55, 0.35);
  border-radius: 999px;
  background: rgba(212, 175, 55, 0.1);
  color: #8a6414;
  font-size: 0.64rem;
  font-weight: 800;
  white-space: nowrap;
}

.addon-sub-block {
  padding: 0.8rem 0.95rem 0.9rem;
  border-top: 1px dashed rgba(148, 163, 184, 0.34);
  background: #fbfcfe;
}

.addon-sub-head {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  align-items: baseline;
  margin-bottom: 0.55rem;
}

.addon-sub-head strong {
  color: #0b1220;
  font-size: 0.84rem;
  font-weight: 800;
}

.addon-sub-head .muted-line {
  color: #94a3b8;
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.addon-subs {
  display: grid;
  gap: 0.4rem;
}

.addon-sub-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0.75rem;
  align-items: center;
  padding: 0.5rem 0.65rem;
  border: 1px solid #e8edf4;
  border-radius: 12px;
  background: #ffffff;
}

.addon-sub-line {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}
.services-preview {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.service-preview-item {
  border: 1px solid var(--gray-200);
  border-radius: 14px;
  padding: 0.85rem 1rem;
  background: var(--gray-50);
}

.service-preview-title,
.service-preview-sub {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.service-preview-subs {
  margin-top: 0.55rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  color: var(--gray-600);
}

html[data-admin-theme="dark"] .addons-section {
  border-top-color: rgba(51, 65, 85, 0.9);
}

html[data-admin-theme="dark"] .addon-item {
  border-color: rgba(51, 65, 85, 0.95);
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.86) 0%, rgba(15, 23, 42, 0.76) 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.02);
}

html[data-admin-theme="dark"] .addon-toggle {
  border-color: rgba(51, 65, 85, 0.95);
  background: rgba(15, 23, 42, 0.88);
}

html[data-admin-theme="dark"] .addon-toggle:hover {
  border-color: rgba(71, 85, 105, 0.95);
  background: rgba(15, 23, 42, 0.96);
}

html[data-admin-theme="dark"] .addon-toggle.is-active {
  border-color: rgba(34, 197, 94, 0.55);
  background: linear-gradient(180deg, rgba(20, 83, 45, 0.4) 0%, rgba(15, 23, 42, 0.92) 100%);
  box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.16);
}

html[data-admin-theme="dark"] .addons-empty-state {
  border-color: rgba(51, 65, 85, 0.95);
  background: rgba(15, 23, 42, 0.78);
}

html[data-admin-theme="dark"] .room-service-group {
  border-color: rgba(51, 65, 85, 0.95);
  background: rgba(15, 23, 42, 0.74);
}

html[data-admin-theme="dark"] .room-service-group-head strong,
html[data-admin-theme="dark"] .room-service-card-top strong,
html[data-admin-theme="dark"] .room-subservice-top strong,
html[data-admin-theme="dark"] .room-service-qty {
  color: #f8fafc;
}

html[data-admin-theme="dark"] .room-service-group-head small,
html[data-admin-theme="dark"] .room-service-group-count,
html[data-admin-theme="dark"] .room-service-card-bottom small {
  color: #94a3b8;
}

html[data-admin-theme="dark"] .room-service-card,
html[data-admin-theme="dark"] .room-subservice-card {
  border-color: rgba(71, 85, 105, 0.85);
  background: rgba(15, 23, 42, 0.9);
}

html[data-admin-theme="dark"] .room-service-card.is-active,
html[data-admin-theme="dark"] .room-subservice-card.is-active {
  border-color: rgba(212, 175, 55, 0.8);
  background: linear-gradient(135deg, #0b1220 0%, #16233b 60%, #1e293b 100%);
}

html[data-admin-theme="dark"] .rsg-copy strong {
  color: #f8fafc;
}

html[data-admin-theme="dark"] .rsg-count {
  border-color: rgba(212, 175, 55, 0.3);
  background: rgba(212, 175, 55, 0.14);
  color: #f4d03f;
}

html[data-admin-theme="dark"] .rsc-line-total {
  color: #fcd34d;
}

html[data-admin-theme="dark"] .addon-sub-row {
  border-color: #334155;
  background: rgba(15, 23, 42, 0.76);
}

html[data-admin-theme="dark"] .room-service-card-top span,
html[data-admin-theme="dark"] .room-subservice-top span {
  color: #cbd5e1;
}

html[data-admin-theme="dark"] .room-service-step-btn {
  border-color: rgba(71, 85, 105, 0.95);
  background: rgba(30, 41, 59, 0.9);
  color: #e2e8f0;
}

html[data-admin-theme="dark"] .room-service-stepper {
  border-color: #334155;
  background: rgba(15, 23, 42, 0.85);
}

html[data-admin-theme="dark"] .addon-sub-head strong {
  color: #f8fafc;
}

html[data-admin-theme="dark"] .addons-empty-state strong {
  color: #f8fafc;
}

html[data-admin-theme="dark"] .addons-empty-state small {
  color: #cbd5e1;
}

html[data-admin-theme="dark"] .toggle-switch {
  background: rgba(71, 85, 105, 0.9);
}

html[data-admin-theme="dark"] .toggle-knob {
  background: #f8fafc;
  box-shadow: 0 6px 14px rgba(2, 6, 23, 0.45);
}

html[data-admin-theme="dark"] .addon-price {
  color: #f8fafc;
}

html[data-admin-theme="dark"] .addon-unit,
html[data-admin-theme="dark"] .addon-qty-label {
  color: #cbd5e1;
}

html[data-admin-theme="dark"] .addon-side,
html[data-admin-theme="dark"] .addon-stepper,
html[data-admin-theme="dark"] .addon-qty-control,
html[data-admin-theme="dark"] .addon-qty-input {
  background: rgba(15, 23, 42, 0.88);
  border-color: rgba(51, 65, 85, 0.95);
  color: #f8fafc;
}

html[data-admin-theme="dark"] .addon-step-btn {
  background: rgba(30, 41, 59, 0.9);
  border-color: rgba(51, 65, 85, 0.95);
  color: #e2e8f0;
}

html[data-admin-theme="dark"] .addon-step-btn:hover:not(:disabled) {
  background: rgba(30, 64, 175, 0.18);
  border-color: rgba(96, 165, 250, 0.35);
  color: #bfdbfe;
}

html[data-admin-theme="dark"] .addon-line-total {
  background: rgba(30, 64, 175, 0.16);
  color: #93c5fd;
}

html[data-admin-theme="dark"] .addon-sub-head .muted-line,
html[data-admin-theme="dark"] .addon-toggle-copy small {
  color: #cbd5e1;
}

html[data-admin-theme="dark"] .service-preview-item {
  border-color: rgba(51, 65, 85, 0.95);
  background: rgba(15, 23, 42, 0.7);
}

html[data-admin-theme="dark"] .room-booking-note {
  border-color: rgba(59, 130, 246, 0.28);
  background: linear-gradient(135deg, rgba(15, 23, 42, 0.96) 0%, rgba(30, 41, 59, 0.92) 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.02), 0 14px 28px rgba(2, 6, 23, 0.28);
}

html[data-admin-theme="dark"] .booking-form-hero {
  border-color: rgba(51, 65, 85, 0.95);
  background:
    radial-gradient(circle at top right, rgba(59, 130, 246, 0.16), transparent 34%),
    linear-gradient(135deg, rgba(15, 23, 42, 0.96) 0%, rgba(30, 41, 59, 0.92) 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.03), 0 16px 30px rgba(2, 6, 23, 0.28);
}

html[data-admin-theme="dark"] .booking-form-eyebrow {
  background: rgba(59, 130, 246, 0.18);
  color: #bfdbfe;
}

html[data-admin-theme="dark"] .booking-form-hero-copy h3,
html[data-admin-theme="dark"] .booking-form-section-head h4 {
  color: #f8fafc;
}

html[data-admin-theme="dark"] .booking-form-hero-copy p,
html[data-admin-theme="dark"] .booking-form-section-head p,
html[data-admin-theme="dark"] .booking-form-section-kicker {
  color: #cbd5e1;
}

html[data-admin-theme="dark"] .booking-form-chip {
  border-color: rgba(51, 65, 85, 0.95);
  background: rgba(15, 23, 42, 0.72);
  color: #e2e8f0;
}

html[data-admin-theme="dark"] .booking-form-section .form-label,
html[data-admin-theme="dark"] .booking-form-section .addon-toggle-copy strong,
html[data-admin-theme="dark"] .booking-form-section .addon-price,
html[data-admin-theme="dark"] .booking-form-section .addons-head strong,
html[data-admin-theme="dark"] .booking-form-section .room-service-card strong {
  color: #f8fafc;
}

html[data-admin-theme="dark"] .booking-form-section .form-input,
html[data-admin-theme="dark"] .booking-form-section .form-select,
html[data-admin-theme="dark"] .booking-form-section .form-textarea {
  background: rgba(15, 23, 42, 0.92);
  border-color: #475569;
  color: #f8fafc;
}

html[data-admin-theme="dark"] .booking-form-section .form-input::placeholder,
html[data-admin-theme="dark"] .booking-form-section .form-textarea::placeholder {
  color: #94a3b8;
}

html[data-admin-theme="dark"] .addon-item,
html[data-admin-theme="dark"] .addon-sub-block,
html[data-admin-theme="dark"] .room-service-card,
html[data-admin-theme="dark"] .room-subservice-card {
  border-color: #334155;
  background: rgba(15, 23, 42, 0.76);
}

html[data-admin-theme="dark"] .addon-toggle-copy small,
html[data-admin-theme="dark"] .addon-unit,
html[data-admin-theme="dark"] .muted-line,
html[data-admin-theme="dark"] .room-service-card small {
  color: #cbd5e1;
}

html[data-admin-theme="dark"] .booking-form-chip.accent {
  border-color: rgba(212, 175, 55, 0.28);
  background: rgba(161, 98, 7, 0.16);
  color: #fde68a;
}

html[data-admin-theme="dark"] .booking-form-section {
  border-color: rgba(51, 65, 85, 0.95);
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.92) 0%, rgba(15, 23, 42, 0.82) 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.02);
}

html[data-admin-theme="dark"] .organization-booking-note,
html[data-admin-theme="dark"] .organization-room-note,
html[data-admin-theme="dark"] .room-picker {
  border-color: rgba(51, 65, 85, 0.95);
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.9) 0%, rgba(15, 23, 42, 0.76) 100%);
}

html[data-admin-theme="dark"] .organization-booking-note strong,
html[data-admin-theme="dark"] .organization-room-note strong {
  color: #f8fafc;
}

html[data-admin-theme="dark"] .organization-booking-note small,
html[data-admin-theme="dark"] .organization-room-note small,
html[data-admin-theme="dark"] .room-picker-copy small {
  color: #cbd5e1;
}

html[data-admin-theme="dark"] .room-picker-icon {
  background: rgba(30, 41, 59, 0.96);
  color: #f4d03f;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04);
}

html[data-admin-theme="dark"] .room-picker-count {
  background: rgba(212, 175, 55, 0.18);
  color: #f4d03f;
}

html[data-admin-theme="dark"] .room-filter {
  border-color: rgba(51, 65, 85, 0.95);
  background: rgba(30, 41, 59, 0.9);
}

html[data-admin-theme="dark"] .room-filter-btn {
  color: #cbd5e1;
}

html[data-admin-theme="dark"] .room-filter-btn span {
  background: rgba(255, 255, 255, 0.1);
  color: #e2e8f0;
}

html[data-admin-theme="dark"] .room-filter-btn:hover {
  color: #f8fafc;
}

html[data-admin-theme="dark"] .room-filter-btn.active {
  background: linear-gradient(135deg, #d4af37 0%, #f4d03f 100%);
  color: #1b1305;
  box-shadow: 0 10px 18px -12px rgba(2, 6, 23, 0.8);
}

html[data-admin-theme="dark"] .room-filter-btn.active span {
  background: rgba(15, 23, 42, 0.18);
  color: #1b1305;
}

html[data-admin-theme="dark"] .room-select-all {
  border-color: rgba(212, 175, 55, 0.4);
  background: rgba(212, 175, 55, 0.12);
  color: #f4d03f;
}

html[data-admin-theme="dark"] .room-select-all:hover {
  background: rgba(212, 175, 55, 0.2);
}

html[data-admin-theme="dark"] .room-tile {
  border-color: rgba(51, 65, 85, 0.95);
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.92) 0%, rgba(15, 23, 42, 0.8) 100%);
}

html[data-admin-theme="dark"] .room-tile-number,
html[data-admin-theme="dark"] .room-tile-price {
  color: #f8fafc;
}

html[data-admin-theme="dark"] .room-tile-name {
  color: #cbd5e1;
}

html[data-admin-theme="dark"] .room-tile-type,
html[data-admin-theme="dark"] .room-tile-unit {
  color: #94a3b8;
}

html[data-admin-theme="dark"] .room-tile-check {
  border-color: rgba(71, 85, 105, 0.95);
}

html[data-admin-theme="dark"] .room-tile:hover {
  border-color: rgba(212, 175, 55, 0.6);
}

html[data-admin-theme="dark"] .room-tile.unavailable {
  border-color: rgba(71, 85, 105, 0.6);
  background: repeating-linear-gradient(135deg, rgba(15, 23, 42, 0.7) 0 8px, rgba(30, 41, 59, 0.55) 8px 16px);
}

html[data-admin-theme="dark"] .room-tile.unavailable:hover {
  border-color: rgba(71, 85, 105, 0.6);
}

html[data-admin-theme="dark"] .room-tile.unavailable .room-tile-number,
html[data-admin-theme="dark"] .room-tile.unavailable .room-tile-name,
html[data-admin-theme="dark"] .room-tile.unavailable .room-tile-price {
  color: #94a3b8;
}

html[data-admin-theme="dark"] .room-tile.selected {
  border-color: rgba(212, 175, 55, 0.9);
  background: linear-gradient(135deg, #0b1220 0%, #16233b 62%, #1e293b 100%);
}

html[data-admin-theme="dark"] .room-selected-chip {
  border-color: rgba(212, 175, 55, 0.4);
  background: rgba(212, 175, 55, 0.14);
  color: #fefce8;
}

html[data-admin-theme="dark"] .room-selected-chip span {
  color: #94a3b8;
}

html[data-admin-theme="dark"] .room-selection-clear {
  color: #f4d03f;
}

html[data-admin-theme="dark"] .room-picker-empty {
  border-color: rgba(71, 85, 105, 0.65);
  background: rgba(15, 23, 42, 0.65);
}

html[data-admin-theme="dark"] .room-picker-empty strong {
  color: #e2e8f0;
}

html[data-admin-theme="dark"] .room-picker-empty small {
  color: #94a3b8;
}

html[data-admin-theme="dark"] .room-picker-empty-icon {
  background: rgba(30, 41, 59, 0.9);
  color: #94a3b8;
}

html[data-admin-theme="dark"] .room-picker-selection {
  border-color: rgba(71, 85, 105, 0.6);
}

html[data-admin-theme="dark"] .room-booking-note strong {
  color: #f8fafc;
}

html[data-admin-theme="dark"] .room-booking-note small {
  color: #cbd5e1;
}

html[data-admin-theme="dark"] .customer-lookup-card,
html[data-admin-theme="dark"] .quick-customer-card,
html[data-admin-theme="dark"] .customer-result-item,
html[data-admin-theme="dark"] .customer-results-empty,
html[data-admin-theme="dark"] .selected-customer-card {
  border-color: rgba(51, 65, 85, 0.95);
  background: rgba(15, 23, 42, 0.82);
}

html[data-admin-theme="dark"] .customer-result-item strong,
html[data-admin-theme="dark"] .selected-customer-main strong {
  color: #f8fafc;
}

html[data-admin-theme="dark"] .customer-result-item span,
html[data-admin-theme="dark"] .selected-customer-main span,
html[data-admin-theme="dark"] .customer-lookup-head small,
html[data-admin-theme="dark"] .quick-customer-head span,
html[data-admin-theme="dark"] .quick-customer-actions small,
html[data-admin-theme="dark"] .customer-search-icon {
  color: #cbd5e1;
}

html[data-admin-theme="dark"] .customer-result-item:hover {
  border-color: rgba(59, 130, 246, 0.38);
  background: rgba(30, 41, 59, 0.95);
}

html[data-admin-theme="dark"] .stay-history-card {
  border-color: rgba(51, 65, 85, 0.95);
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.86) 0%, rgba(15, 23, 42, 0.74) 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.02);
}

html[data-admin-theme="dark"] .stay-history-head {
  color: #f8fafc;
}

html[data-admin-theme="dark"] .stay-history-item {
  border-color: rgba(51, 65, 85, 0.95);
  background: rgba(15, 23, 42, 0.94);
  color: #cbd5e1;
}

html[data-admin-theme="dark"] .stay-history-item strong {
  color: #f8fafc;
}

html[data-admin-theme="dark"] .selected-period-card {
  border-color: rgba(51, 65, 85, 0.95);
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.94) 0%, rgba(15, 23, 42, 0.82) 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.02);
}

html[data-admin-theme="dark"] .selected-period-label,
html[data-admin-theme="dark"] .selected-period-hint {
  color: #cbd5e1;
}

html[data-admin-theme="dark"] .selected-period-value {
  color: #f8fafc;
}

@media (max-width: 640px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
  .form-group.full {
    grid-column: auto;
  }
  .booking-form-hero {
    padding: 1rem;
  }
  .booking-form-hero,
  .booking-form-section-head {
    flex-direction: column;
  }
  .booking-form-hero-meta {
    justify-content: flex-start;
  }
  .booking-form-section {
    padding: 0.95rem;
  }
  .entity-view-hero { flex-direction: column; align-items: flex-start; }
  .entity-view-badges { align-items: flex-start; flex-direction: row; flex-wrap: wrap; }
  .entity-view-grid { grid-template-columns: 1fr; }
  .entity-view-item { flex-direction: column; }
  .entity-view-value { text-align: left; }
  .booking-recap {
    padding: 0.95rem 0.9rem 1rem;
  }
  .booking-recap-head {
    flex-direction: column;
    align-items: stretch;
    gap: 0.7rem;
  }
  .booking-recap-total {
    justify-items: start;
    text-align: left;
  }
  .booking-recap-body {
    grid-template-columns: 1fr;
  }
  .booking-recap-kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .addon-line {
    flex-direction: column;
    align-items: stretch;
  }
  .addon-side,
  .addon-sub-row {
    grid-template-columns: 1fr;
  }
  .addon-line {
    grid-template-columns: 1fr;
  }
  .addon-sub-line {
    align-items: flex-start;
  }
  .addon-price {
    padding-left: 0;
  }
  .addon-side-top {
    flex-direction: column;
    align-items: flex-start;
  }
  .room-picker {
    padding: 0.8rem;
  }
  .room-picker-head {
    gap: 0.7rem;
  }
  .room-picker-tools {
    width: 100%;
  }
  .room-filter {
    flex: 1;
  }
  .room-filter-btn {
    flex: 1;
    justify-content: center;
  }
  .room-select-all {
    flex: 1;
    justify-content: center;
  }
  .room-picker-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.5rem;
  }
  .room-tile {
    padding: 0.58rem 0.62rem;
    border-radius: 14px;
  }
  .room-tile-number {
    font-size: 1.12rem;
  }
  .room-tile-name {
    font-size: 0.76rem;
    white-space: normal;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    line-height: 1.3;
  }
  .room-tile-tags {
    gap: 0.25rem;
  }
  .room-tile-type {
    display: none;
  }
  .room-tile-status {
    font-size: 0.54rem;
    padding: 0.1rem 0.34rem;
  }
  .room-tile-price {
    font-size: 0.74rem;
  }
  .room-tile-unit {
    display: none;
  }
  .room-picker-empty {
    flex-wrap: wrap;
  }
  .room-picker-empty .btn {
    margin-left: 0;
    width: 100%;
  }
}

@media (max-width: 340px) {
  .room-picker-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .booking-recap-total strong {
    font-size: 1.18rem;
  }
  .booking-recap-kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.4rem;
  }
  .recap-kpi {
    padding: 0.45rem 0.55rem;
  }
}

.text-cta-table {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 800;
  color: #b45309;
  font-size: 0.82rem;
}

.text-cta-table i { font-size: 0.74rem; }

:global(html[data-admin-theme="dark"]) .text-cta-table { color: #fbbf24; }

.booking-amount-box {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 3px;
}

.booking-amount-val {
  font-weight: 700;
}

.discount-table-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 7px;
  background: var(--success);
  color: #059669;
  border: 1px solid #a7f3d0;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  white-space: nowrap;
}

.discount-badge-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  background: #ecfdf5;
  color: #047857;
  border: 1px solid #6ee7b7;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  margin-left: 8px;
}

.breakdown-line.discount-line {
  background: rgba(16, 185, 129, 0.08);
  padding: 4px 8px;
  border-radius: 6px;
  color: #047857;
  font-weight: 600;
}

.discount-value {
  color: #059669;
  font-weight: 700;
}

.discount-text-highlight {
  color: #059669;
  font-weight: 700;
}

.discount-sub-reason {
  display: block;
  font-size: 0.78rem;
  color: #64748b;
  font-weight: normal;
}

:global(html[data-admin-theme="dark"]) .discount-table-badge {
  background: rgba(5, 150, 105, 0.2);
  color: #34d399;
  border-color: rgba(5, 150, 105, 0.4);
}

:global(html[data-admin-theme="dark"]) .discount-badge-pill {
  background: rgba(5, 150, 105, 0.2);
  color: #34d399;
  border-color: rgba(5, 150, 105, 0.4);
}

:global(html[data-admin-theme="dark"]) .breakdown-line.discount-line {
  background: rgba(16, 185, 129, 0.15);
  color: #34d399;
}

:global(html[data-admin-theme="dark"]) .discount-value,
:global(html[data-admin-theme="dark"]) .discount-text-highlight {
  color: #34d399;
}

:global(html[data-admin-theme="dark"]) .discount-sub-reason {
  color: #94a3b8;
}

/* --- Modern Pricing & Discount Panel (PDP) --- */
.pricing-discount-panel {
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: var(--white);
  border: 1px solid var(--gray-300);
  border-radius: 20px;
  padding: 1.25rem;
  margin-top: 0.75rem;
  box-shadow: 0 4px 20px -2px rgba(15, 23, 42, 0.04);
}

.pdp-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  padding-bottom: 0.85rem;
  border-bottom: 1px solid #e2e8f0;
  margin-bottom: 1rem;
}

.pdp-header-left {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.pdp-icon-box {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: rgba(16, 185, 129, 0.12);
  color: #059669;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.95rem;
}

.pdp-title {
  font-size: 0.95rem;
  font-weight: 800;
  color: var(--gray-800);
  margin: 0;
}

.pdp-subtitle {
  font-size: 0.78rem;
  color: #64748b;
  margin: 0;
}

.pdp-discount-active-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  background: #ecfdf5;
  border: 1px solid #6ee7b7;
  color: #047857;
  font-size: 0.78rem;
  font-weight: 700;
  border-radius: 999px;
  box-shadow: 0 0 10px rgba(16, 185, 129, 0.15);
}

.pdp-discount-inactive-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 12px;
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  color: #64748b;
  font-size: 0.78rem;
  font-weight: 600;
  border-radius: 999px;
}

.pdp-discount-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  user-select: none;
}

.pdp-discount-toggle input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.pdp-discount-toggle-track {
  position: relative;
  width: 46px;
  height: 28px;
  border-radius: 999px;
  background: #cbd5e1;
  border: 1px solid #cbd5e1;
  transition: background 0.18s ease, border-color 0.18s ease;
  flex-shrink: 0;
}

.pdp-discount-toggle-knob {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 20px;
  height: 20px;
  border-radius: 999px;
  background: #ffffff;
  box-shadow: 0 4px 10px rgba(15, 23, 42, 0.18);
  transition: transform 0.18s ease;
}

.pdp-discount-toggle.is-active .pdp-discount-toggle-track {
  background: #10b981;
  border-color: #10b981;
}

.pdp-discount-toggle.is-active .pdp-discount-toggle-knob {
  transform: translateX(18px);
}

.pdp-discount-toggle-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.pdp-discount-toggle-copy strong {
  font-size: 0.8rem;
  color: #0f172a;
  font-weight: 800;
}

.pdp-discount-toggle-copy small {
  font-size: 0.72rem;
  color: #64748b;
  line-height: 1.25;
}

.pdp-body-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(320px, 0.9fr);
  gap: 1.15rem;
}

.pdp-body-grid.is-discount-disabled {
  grid-template-columns: minmax(0, 1fr);
}

.pdp-control-card {
  background: var(--white);
  border: 1px solid var(--gray-300);
  border-radius: 14px;
  padding: 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  min-width: 0;
}

.pdp-field-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.4rem;
}

.pdp-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--gray-800);
}

.pdp-clear-btn {
  background: transparent;
  border: none;
  color: #ef4444;
  font-size: 0.73rem;
  font-weight: 700;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: all 0.15s ease;
}

.pdp-clear-btn:hover {
  background: rgba(239, 68, 68, 0.08);
}

.pdp-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.pdp-input {
  width: 100%;
  height: 42px;
  background: #f8fafc;
  border: 1.5px solid #cbd5e1;
  border-radius: 10px;
  padding: 0 3.2rem 0 2.2rem;
  font-size: 0.95rem;
  font-weight: 700;
  color: #0f172a;
  transition: all 0.2s ease;
}

.pdp-input:focus {
  border-color: #10b981;
  background: #ffffff;
  outline: none;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.15);
}

.pdp-input-reason {
  padding: 0 0.85rem;
  font-size: 0.85rem;
  font-weight: 500;
}

.pdp-input-reason:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
}

.pdp-input-icon {
  position: absolute;
  left: 10px;
  font-size: 0.85rem;
  pointer-events: none;
}

.pdp-input-suffix {
  position: absolute;
  right: 8px;
  background: #e2e8f0;
  color: #475569;
  font-size: 0.68rem;
  font-weight: 800;
  padding: 3px 6px;
  border-radius: 6px;
  letter-spacing: 0.05em;
  pointer-events: none;
}

.pdp-presets {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 0.5rem;
  flex-wrap: wrap;
}

.pdp-presets-label {
  font-size: 0.72rem;
  font-weight: 700;
  color: #64748b;
}

.pdp-presets-list {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
}

.pdp-preset-btn {
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  color: #334155;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.pdp-preset-btn:hover {
  background: #e2e8f0;
  color: #0f172a;
}

.pdp-preset-btn.is-active {
  background: #059669;
  color: #ffffff;
  border-color: #059669;
  box-shadow: 0 2px 6px rgba(5, 150, 105, 0.3);
}

.pdp-hero-card {
  background: linear-gradient(145deg, #0f172a 0%, #1e293b 100%);
  border: 1px solid #334155;
  border-radius: 14px;
  padding: 1.1rem;
  color: #ffffff;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.25);
  position: relative;
  overflow: hidden;
  min-width: 0;
}

.pdp-hero-card::before {
  content: '';
  position: absolute;
  top: -30px;
  right: -30px;
  width: 120px;
  height: 120px;
  background: radial-gradient(circle, rgba(16, 185, 129, 0.2) 0%, rgba(16, 185, 129, 0) 70%);
  pointer-events: none;
}

.pdp-hero-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.6rem;
}

.pdp-hero-label {
  font-size: 0.8rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #94a3b8;
  display: flex;
  align-items: center;
  gap: 6px;
}

.pdp-auto-badge {
  font-size: 0.68rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(59, 130, 246, 0.2);
  color: #60a5fa;
  border: 1px solid rgba(96, 165, 250, 0.3);
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.pdp-edit-badge {
  font-size: 0.68rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(245, 158, 11, 0.2);
  color: #fbbf24;
  border: 1px solid rgba(251, 191, 36, 0.3);
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.pdp-hero-amount-box {
  margin-bottom: 0.75rem;
}

.pdp-hero-val-wrap {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.pdp-hero-val {
  font-size: 1.75rem;
  font-weight: 900;
  color: #ffffff;
  letter-spacing: -0.02em;
  line-height: 1.1;
}

.pdp-edit-total-wrap .pdp-hero-edit-input {
  background: #0f172a;
  border-color: #3b82f6;
  color: #ffffff;
  font-size: 1.25rem;
  font-weight: 800;
}

.pdp-hero-suffix {
  background: #334155;
  color: #f1f5f9;
}

.pdp-mini-summary {
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  padding: 6px 10px;
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin-bottom: 0.65rem;
}

.pdp-summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.73rem;
}

.pdp-summary-k {
  color: #94a3b8;
}

.pdp-summary-v {
  color: #e2e8f0;
  font-weight: 700;
}

.pdp-summary-discount .pdp-summary-k,
.pdp-summary-discount .pdp-summary-v {
  color: #34d399;
  font-weight: 800;
}

.pdp-hero-hint {
  font-size: 0.7rem;
  color: #94a3b8;
  display: flex;
  align-items: flex-start;
  gap: 5px;
  line-height: 1.3;
}

/* --- Dark Mode for Pricing & Discount Panel --- */
:global(html[data-admin-theme="dark"]) .pricing-discount-panel {
  background: linear-gradient(135deg, #0f172a 0%, #111c34 100%);
  border-color: #334155;
  box-shadow: 0 16px 30px rgba(2, 6, 23, 0.34);
}

:global(html[data-admin-theme="dark"]) .pdp-header {
  border-bottom-color: #334155;
}

:global(html[data-admin-theme="dark"]) .pdp-title {
  color: #f8fafc;
}

:global(html[data-admin-theme="dark"]) .pdp-subtitle {
  color: #94a3b8;
}

:global(html[data-admin-theme="dark"]) .pdp-control-card {
  background: #0b1329;
  border-color: #334155;
}

:global(html[data-admin-theme="dark"]) .pdp-label {
  color: #e2e8f0;
}

:global(html[data-admin-theme="dark"]) .pdp-input {
  background: #0b1329;
  border-color: #334155;
  color: #f8fafc;
}

:global(html[data-admin-theme="dark"]) .pdp-input:focus {
  border-color: #10b981;
  background: #070d1e;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
}

:global(html[data-admin-theme="dark"]) .pdp-input-reason:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
}

:global(html[data-admin-theme="dark"]) .pdp-input-suffix {
  background: #1e293b;
  color: #94a3b8;
}

:global(html[data-admin-theme="dark"]) .pdp-discount-inactive-badge {
  background: #162033;
  border-color: #334155;
  color: #cbd5e1;
}

:global(html[data-admin-theme="dark"]) .pdp-discount-toggle-track {
  background: #1e293b;
  border-color: #334155;
}

:global(html[data-admin-theme="dark"]) .pdp-discount-toggle.is-active .pdp-discount-toggle-track {
  background: #10b981;
  border-color: #10b981;
}

:global(html[data-admin-theme="dark"]) .pdp-discount-toggle-copy strong {
  color: #f8fafc;
}

:global(html[data-admin-theme="dark"]) .pdp-discount-toggle-copy small {
  color: #94a3b8;
}

:global(html[data-admin-theme="dark"]) .pdp-discount-active-badge {
  background: #123128;
  border-color: #1f7a55;
  color: #6ee7b7;
  box-shadow: none;
}

:global(html[data-admin-theme="dark"]) .pdp-preset-btn {
  background: #1e293b;
  border-color: #334155;
  color: #cbd5e1;
}

:global(html[data-admin-theme="dark"]) .pdp-preset-btn:hover {
  background: #334155;
  color: #ffffff;
}

:global(html[data-admin-theme="dark"]) .pdp-preset-btn.is-active {
  background: #059669;
  color: #ffffff;
  border-color: #10b981;
}

:global(html[data-admin-theme="dark"]) .pdp-hero-card {
  background: linear-gradient(145deg, #0b1329 0%, #172554 100%);
  border-color: #31528f;
}

:global(html[data-admin-theme="dark"]) .pdp-mini-summary {
  background: #0f172a;
  border-color: #334155;
}

:global(html[data-admin-theme="dark"]) .pdp-auto-badge {
  background: #172554;
  border-color: #31528f;
  color: #93c5fd;
}

:global(html[data-admin-theme="dark"]) .pdp-edit-badge {
  background: #3b2b12;
  border-color: #9a6b1f;
  color: #fcd34d;
}

:global(html[data-admin-theme="dark"]) .pdp-hero-suffix {
  background: #1e293b;
  color: #e2e8f0;
}

:global(html[data-admin-theme="dark"]) .pdp-clear-btn:hover {
  background: #3f1d24;
}

:global(html[data-admin-theme="dark"]) .pdp-input-icon,
:global(html[data-admin-theme="dark"]) .pdp-presets-label,
:global(html[data-admin-theme="dark"]) .pdp-summary-k,
:global(html[data-admin-theme="dark"]) .pdp-hero-hint {
  color: #94a3b8;
}

@media (max-width: 768px) {
  .pdp-body-grid {
    grid-template-columns: 1fr;
  }
}

/* ───────── Nouvelle réservation — redesign ───────── */
.booking-form-shell {
  gap: 1.1rem;
}

/* Héro */
.booking-form-shell .booking-form-hero {
  position: relative;
  overflow: hidden;
  display: grid;
  gap: 1.15rem;
  padding: 1.35rem 1.4rem 1.1rem;
  border: 1px solid #1e293b;
  border-radius: 24px;
  background: linear-gradient(135deg, #0b1220 0%, #111827 55%, #1f2937 100%);
  box-shadow: 0 26px 52px -38px rgba(2, 6, 23, 0.7);
  color: #f8fafc;
}

.bfh-glow {
  position: absolute;
  top: -190px;
  right: -90px;
  width: 420px;
  height: 420px;
  border-radius: 50%;
  pointer-events: none;
  background: radial-gradient(circle, rgba(212, 175, 55, 0.3), transparent 66%);
}

.bfh-grid {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.045) 1px, transparent 1px);
  background-size: 42px 42px;
  -webkit-mask-image: radial-gradient(ellipse at 78% 0%, #000 16%, transparent 72%);
  mask-image: radial-gradient(ellipse at 78% 0%, #000 16%, transparent 72%);
}

.bfh-top {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1.2rem;
  flex-wrap: wrap;
}

.bfh-copy {
  display: grid;
  gap: 0.45rem;
  max-width: 36rem;
}

.booking-form-shell .booking-form-eyebrow {
  display: inline-flex;
  width: fit-content;
  align-items: center;
  gap: 0.4rem;
  padding: 0.3rem 0.65rem;
  border: 1px solid rgba(212, 175, 55, 0.36);
  border-radius: 999px;
  background: rgba(212, 175, 55, 0.13);
  color: #f4d03f;
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.booking-form-shell .booking-form-eyebrow i {
  font-size: 0.58rem;
}

.booking-form-shell .booking-form-hero-copy h3 {
  margin: 0;
  color: #fefce8;
  font-family: var(--font-serif, Georgia, serif);
  font-size: clamp(1.35rem, 2.2vw, 1.7rem);
  font-weight: 700;
  letter-spacing: -0.015em;
  line-height: 1.15;
}

.booking-form-shell .booking-form-hero-copy p {
  margin: 0;
  max-width: 34rem;
  color: #cbd5e1;
  font-size: 0.86rem;
  line-height: 1.55;
}

.bfh-badges {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.4rem;
}

.bfh-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.4rem 0.75rem;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  color: #e2e8f0;
  font-size: 0.72rem;
  font-weight: 700;
  white-space: nowrap;
}

.bfh-badge i {
  color: #d4af37;
  font-size: 0.68rem;
}

.bfh-badge.is-gold {
  border-color: rgba(212, 175, 55, 0.38);
  background: rgba(212, 175, 55, 0.14);
  color: #fde68a;
}

.bfh-collapse-all {
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  padding: 0.32rem 0.68rem;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
  color: #cbd5e1;
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease, color 0.18s ease;
}

.bfh-collapse-all:hover {
  border-color: rgba(212, 175, 55, 0.55);
  background: rgba(212, 175, 55, 0.14);
  color: #fde68a;
}

.bfh-collapse-all:focus-visible {
  outline: 2px solid rgba(212, 175, 55, 0.65);
  outline-offset: 2px;
}

.bfh-collapse-all i {
  color: #d4af37;
  font-size: 0.58rem;
}

.bfh-steps {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.6rem;
  margin: 0;
  padding: 0.9rem 0.15rem 0;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  list-style: none;
}

.bfh-step {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-width: 0;
}

.bfh-step-dot {
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.05);
  color: #94a3b8;
  font-size: 0.6rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}

.bfh-step.done .bfh-step-dot {
  border-color: rgba(212, 175, 55, 0.55);
  background: linear-gradient(135deg, #d4af37 0%, #f4d03f 100%);
  color: #0b1220;
}

.bfh-step-copy {
  display: grid;
  gap: 0.05rem;
  min-width: 0;
  line-height: 1.2;
}

.bfh-step-copy strong {
  color: #e2e8f0;
  font-size: 0.76rem;
  font-weight: 700;
}

.bfh-step-copy small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #94a3b8;
  font-size: 0.64rem;
}

.bfh-step.done .bfh-step-copy strong {
  color: #fefce8;
}

/* Sections */
.booking-form-shell .booking-form-section {
  position: relative;
  padding: 1.05rem 1.15rem 1.2rem;
  border: 1px solid #e2e8f0;
  border-radius: 20px;
  background: #ffffff;
  box-shadow: 0 20px 44px -42px rgba(15, 23, 42, 0.65);
}

.booking-form-shell .booking-form-section-head {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.85rem;
  margin-bottom: 1rem;
  padding-bottom: 0.9rem;
  border-bottom: 1px dashed rgba(148, 163, 184, 0.34);
}

.booking-form-shell .booking-form-section.is-collapsed {
  padding-bottom: 1.05rem;
}

.booking-form-shell .booking-form-section.is-collapsed .booking-form-section-head {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: 0;
}

.bfs-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.bfs-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.36rem;
  padding: 0.3rem 0.6rem;
  border: 1px solid rgba(148, 163, 184, 0.42);
  border-radius: 999px;
  background: #ffffff;
  color: #475569;
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease, color 0.18s ease, box-shadow 0.18s ease;
}

.bfs-toggle:hover {
  border-color: rgba(212, 175, 55, 0.7);
  background: rgba(212, 175, 55, 0.1);
  color: #8a6414;
  box-shadow: 0 8px 18px -16px rgba(138, 100, 20, 0.9);
}

.bfs-toggle:focus-visible {
  outline: 2px solid rgba(212, 175, 55, 0.65);
  outline-offset: 2px;
}

.bfs-toggle i {
  font-size: 0.55rem;
}

.bfs-body {
  display: grid;
  min-width: 0;
}

.booking-form-section-head p.bfs-summary {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin: 0.18rem 0 0;
  max-width: 100%;
  color: #8a6414;
  font-size: 0.76rem;
  font-weight: 700;
  line-height: 1.45;
}

.booking-form-section-head p.bfs-summary span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.booking-form-section-head p.bfs-summary i {
  flex-shrink: 0;
  font-size: 0.68rem;
}

html[data-admin-theme="dark"] .bfs-toggle {
  border-color: #334155;
  background: rgba(15, 23, 42, 0.72);
  color: #cbd5e1;
}

html[data-admin-theme="dark"] .bfs-toggle:hover {
  border-color: rgba(212, 175, 55, 0.55);
  background: rgba(212, 175, 55, 0.14);
  color: #f4d03f;
}

html[data-admin-theme="dark"] .booking-form-section-head p.bfs-summary {
  color: #f4d03f;
}

.bfs-number {
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 14px;
  background: linear-gradient(135deg, #0b1220 0%, #1e293b 100%);
  color: #f4d03f;
  font-family: var(--font-serif, Georgia, serif);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  box-shadow: 0 12px 22px -16px rgba(2, 6, 23, 0.75);
}

.bfs-copy {
  display: grid;
  gap: 0.12rem;
  min-width: 0;
}

.bfs-kicker {
  color: #8a6414;
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.bfs-copy h4 {
  margin: 0;
  color: #0b1220;
  font-family: var(--font-serif, Georgia, serif);
  font-size: 1.12rem;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.bfs-copy p {
  margin: 0.1rem 0 0;
  max-width: 40rem;
  color: #64748b;
  font-size: 0.8rem;
  line-height: 1.45;
}

.bfs-status {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.3rem 0.62rem;
  border: 1px solid rgba(34, 197, 94, 0.32);
  border-radius: 999px;
  background: rgba(34, 197, 94, 0.1);
  color: #15803d;
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  white-space: nowrap;
}

/* Type de réservation */
.booking-type-switch {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
}

.bts-option {
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.65rem;
  padding: 0.7rem 0.8rem;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
  text-align: left;
  cursor: pointer;
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
}

.bts-option:hover {
  transform: translateY(-1px);
  border-color: rgba(212, 175, 55, 0.55);
  box-shadow: 0 16px 28px -24px rgba(15, 23, 42, 0.55);
}

.bts-option.active {
  border-color: rgba(212, 175, 55, 0.85);
  background: linear-gradient(135deg, #0b1220 0%, #16233b 60%, #1e293b 100%);
  box-shadow: 0 20px 34px -26px rgba(2, 6, 23, 0.7);
}

.bts-icon {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 11px;
  background: rgba(212, 175, 55, 0.14);
  color: #8a6414;
  font-size: 0.85rem;
  transition: background 0.18s ease, color 0.18s ease;
}

.bts-body {
  display: grid;
  gap: 0.05rem;
  min-width: 0;
  line-height: 1.2;
}

.bts-body strong {
  color: #0f172a;
  font-size: 0.86rem;
  font-weight: 800;
}

.bts-body small {
  color: #64748b;
  font-size: 0.68rem;
}

.bts-check {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border: 1.5px dashed rgba(148, 163, 184, 0.7);
  border-radius: 50%;
  color: transparent;
  font-size: 0.55rem;
  transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease;
}

.bts-option.active .bts-icon {
  background: rgba(212, 175, 55, 0.18);
  color: #f4d03f;
}

.bts-option.active .bts-body strong {
  color: #fefce8;
}

.bts-option.active .bts-body small {
  color: #94a3b8;
}

.bts-option.active .bts-check {
  border-style: solid;
  border-color: rgba(212, 175, 55, 0.9);
  background: linear-gradient(135deg, #d4af37 0%, #f4d03f 100%);
  color: #0b1220;
}

/* Réservation pour */
.customer-kind-switch {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
}

.cks-option {
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.65rem;
  padding: 0.65rem 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 15px;
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
  text-align: left;
  cursor: pointer;
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
}

.cks-option:hover {
  transform: translateY(-1px);
  border-color: rgba(212, 175, 55, 0.55);
  box-shadow: 0 16px 28px -24px rgba(15, 23, 42, 0.55);
}

.cks-option:focus-visible {
  outline: 2px solid rgba(212, 175, 55, 0.65);
  outline-offset: 2px;
}

.cks-option.active {
  border-color: rgba(212, 175, 55, 0.8);
  background: linear-gradient(180deg, #fffdf6 0%, #fff7e6 100%);
  box-shadow: 0 16px 28px -26px rgba(138, 100, 20, 0.7);
}

.cks-icon {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: rgba(148, 163, 184, 0.14);
  color: #64748b;
  font-size: 0.8rem;
  transition: background 0.18s ease, color 0.18s ease;
}

.cks-copy {
  display: grid;
  gap: 0.05rem;
  min-width: 0;
  line-height: 1.2;
}

.cks-copy strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #0f172a;
  font-size: 0.84rem;
  font-weight: 800;
}

.cks-copy small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #64748b;
  font-size: 0.66rem;
}

.cks-check {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border: 1.5px dashed rgba(148, 163, 184, 0.7);
  border-radius: 50%;
  color: transparent;
  font-size: 0.5rem;
  transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease;
}

.cks-option.active .cks-icon {
  background: rgba(212, 175, 55, 0.22);
  color: #8a6414;
}

.cks-option.active .cks-copy small {
  color: #8a6414;
}

.cks-option.active .cks-check {
  border-style: solid;
  border-color: rgba(212, 175, 55, 0.9);
  background: linear-gradient(135deg, #d4af37 0%, #f4d03f 100%);
  color: #0b1220;
}

html[data-admin-theme="dark"] .cks-option {
  border-color: #334155;
  background: rgba(15, 23, 42, 0.72);
}

html[data-admin-theme="dark"] .cks-option:hover {
  border-color: rgba(212, 175, 55, 0.5);
}

html[data-admin-theme="dark"] .cks-icon {
  background: rgba(212, 175, 55, 0.16);
  color: #f4d03f;
}

html[data-admin-theme="dark"] .cks-copy strong {
  color: #f8fafc;
}

html[data-admin-theme="dark"] .cks-copy small {
  color: #94a3b8;
}

html[data-admin-theme="dark"] .cks-option.active {
  border-color: rgba(212, 175, 55, 0.75);
  background: linear-gradient(135deg, #0b1220 0%, #16233b 60%, #1e293b 100%);
  box-shadow: 0 18px 30px -26px rgba(2, 6, 23, 0.8);
}

html[data-admin-theme="dark"] .cks-option.active .cks-copy small {
  color: #f4d03f;
}

html[data-admin-theme="dark"] .cks-check {
  border-color: rgba(148, 163, 184, 0.55);
}

/* Champs plus soignés dans cette modale */
.booking-form-shell .form-label {
  color: #475569;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.07em;
  text-transform: uppercase;
}

.booking-form-shell .customer-lookup-card,
.booking-form-shell .quick-customer-card {
  border-color: #e2e8f0;
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
}

.booking-form-shell .organization-booking-note,
.booking-form-shell .organization-room-note {
  border-color: rgba(212, 175, 55, 0.35);
  background: linear-gradient(180deg, #fffdf6 0%, #ffffff 100%);
}

.booking-form-shell .room-booking-note {
  border-color: rgba(212, 175, 55, 0.3);
  background: linear-gradient(135deg, #fffdf6 0%, #f8fafc 100%);
}

.booking-form-shell .customer-result-item:hover {
  border-color: rgba(212, 175, 55, 0.45);
  background: rgba(212, 175, 55, 0.08);
}

/* Pied de modale */
:global(.modal-content:has(.booking-form-shell)) {
  border-radius: 26px;
  overflow: hidden;
}

:global(.modal-content:has(.booking-form-shell) .modal-header) {
  padding: 1.1rem 1.6rem;
}

:global(.modal-content:has(.booking-form-shell) .modal-header h3) {
  font-family: var(--font-serif, Georgia, serif);
  font-size: 1.3rem;
  font-weight: 700;
  letter-spacing: -0.01em;
}

:global(.modal-content:has(.booking-form-shell) .modal-body) {
  padding: 1.1rem 1.6rem 1.5rem;
  background: #f8fafc;
}

:global(.modal-content:has(.booking-form-shell) .modal-footer) {
  padding: 0.95rem 1.6rem;
  border-top: 1px solid #e8edf4;
  background: rgba(255, 255, 255, 0.92);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
}

.booking-modal-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  flex-wrap: wrap;
}

.bmf-total {
  display: flex;
  align-items: baseline;
  gap: 0.45rem;
  padding: 0.38rem 0.85rem;
  border: 1px solid rgba(212, 175, 55, 0.32);
  border-radius: 14px;
  background: rgba(212, 175, 55, 0.1);
}

.bmf-total-label {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  color: #8a6414;
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.bmf-total-value {
  color: #0b1220;
  font-family: var(--font-serif, Georgia, serif);
  font-size: 1.15rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  font-variant-numeric: tabular-nums;
}

.bmf-total-hint {
  color: #94a3b8;
  font-size: 0.66rem;
  font-weight: 600;
}

.bmf-actions {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

/* Thème sombre */
html[data-admin-theme="dark"] .booking-form-shell .booking-form-section {
  border-color: rgba(51, 65, 85, 0.95);
  background: linear-gradient(180deg, #0f172a 0%, #0b1220 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.02);
}

html[data-admin-theme="dark"] .bfs-copy h4 {
  color: #f8fafc;
}

html[data-admin-theme="dark"] .bfs-kicker {
  color: #f4d03f;
}

html[data-admin-theme="dark"] .bfs-copy p {
  color: #94a3b8;
}

html[data-admin-theme="dark"] .bfs-number {
  border: 1px solid rgba(212, 175, 55, 0.32);
  background: rgba(30, 41, 59, 0.92);
}

html[data-admin-theme="dark"] .bfs-status {
  border-color: rgba(34, 197, 94, 0.35);
  background: rgba(34, 197, 94, 0.12);
  color: #86efac;
}

html[data-admin-theme="dark"] .bts-option {
  border-color: rgba(51, 65, 85, 0.95);
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.92) 0%, rgba(15, 23, 42, 0.8) 100%);
}

html[data-admin-theme="dark"] .bts-body strong {
  color: #f8fafc;
}

html[data-admin-theme="dark"] .bts-body small {
  color: #94a3b8;
}

html[data-admin-theme="dark"] .bts-icon {
  background: rgba(212, 175, 55, 0.16);
  color: #f4d03f;
}

html[data-admin-theme="dark"] .bts-check {
  border-color: rgba(71, 85, 105, 0.95);
}

html[data-admin-theme="dark"] .bts-option.active {
  border-color: rgba(212, 175, 55, 0.85);
  background: linear-gradient(135deg, #0b1220 0%, #16233b 60%, #1e293b 100%);
}

html[data-admin-theme="dark"] .bts-option.active .bts-body strong {
  color: #fefce8;
}

html[data-admin-theme="dark"] .booking-form-shell .form-label {
  color: #94a3b8;
}

html[data-admin-theme="dark"] .booking-form-shell .customer-lookup-card,
html[data-admin-theme="dark"] .booking-form-shell .quick-customer-card {
  border-color: rgba(51, 65, 85, 0.95);
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.9) 0%, rgba(15, 23, 42, 0.76) 100%);
}

html[data-admin-theme="dark"] .booking-form-shell .organization-booking-note,
html[data-admin-theme="dark"] .booking-form-shell .organization-room-note {
  border-color: rgba(212, 175, 55, 0.28);
  background: linear-gradient(180deg, rgba(30, 41, 59, 0.72) 0%, rgba(15, 23, 42, 0.82) 100%);
}

html[data-admin-theme="dark"] .booking-form-shell .room-booking-note {
  border-color: rgba(212, 175, 55, 0.26);
  background: linear-gradient(135deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.82) 100%);
}

html[data-admin-theme="dark"] .bmf-total {
  border-color: rgba(212, 175, 55, 0.3);
  background: rgba(212, 175, 55, 0.12);
}

html[data-admin-theme="dark"] .bmf-total-label {
  color: #f4d03f;
}

html[data-admin-theme="dark"] .bmf-total-value {
  color: #fefce8;
}

:global(html[data-admin-theme="dark"] .modal-content:has(.booking-form-shell) .modal-body) {
  background: #081224;
}

:global(html[data-admin-theme="dark"] .modal-content:has(.booking-form-shell) .modal-footer) {
  border-color: #1e293b;
  background: rgba(8, 18, 36, 0.94);
}

:global(html[data-admin-theme="dark"] .modal-content:has(.booking-form-shell) .modal-header) {
  border-color: #1e293b;
}

@media (max-width: 640px) {
  .booking-form-shell .booking-form-hero {
    padding: 1.1rem 1rem 0.95rem;
  }

  .bfh-badges {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: flex-start;
  }

  .bfh-steps {
    grid-template-columns: 1fr;
    gap: 0.45rem;
  }

  .bfh-step-copy small {
    white-space: normal;
  }

  .booking-form-shell .booking-form-section {
    padding: 0.9rem 0.85rem 1rem;
  }

  .booking-form-shell .booking-form-section-head {
    grid-template-columns: 42px minmax(0, 1fr);
    align-items: start;
    gap: 0.6rem 0.7rem;
  }

  .bfs-number {
    width: 38px;
    height: 38px;
    border-radius: 12px;
    font-size: 0.9rem;
  }

  .bfs-actions {
    grid-column: 1 / -1;
    justify-content: flex-start;
    gap: 0.4rem;
  }

  .booking-form-section-head p.bfs-summary span {
    white-space: normal;
  }

  .bfs-status {
    grid-column: auto;
    justify-self: start;
  }

  .booking-type-switch {
    grid-template-columns: 1fr;
  }

  .customer-kind-switch {
    grid-template-columns: 1fr;
  }

  .booking-modal-footer {
    flex-direction: column;
    align-items: stretch;
    gap: 0.75rem;
  }

  .bmf-total {
    justify-content: space-between;
  }

  .bmf-actions {
    width: 100%;
  }

  .bmf-actions .btn {
    flex: 1;
  }

  :global(.modal-content:has(.booking-form-shell) .modal-header),
  :global(.modal-content:has(.booking-form-shell) .modal-footer) {
    padding-left: 1rem;
    padding-right: 1rem;
  }

  :global(.modal-content:has(.booking-form-shell) .modal-body) {
    padding: 0.9rem 0.85rem 1.2rem;
  }
}

</style>
