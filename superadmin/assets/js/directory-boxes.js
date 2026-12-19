/*
  Shared Directory Box Controller — ArchSaga Admin (Cloudflare D1 + KV Connected)
  Handles live GET/POST/PATCH/PUT calls against /api/providers and /api/country-licenses
  across studios.html, interiors.html, and suppliers.html.
*/

(function () {
  'use strict';

  function esc(val) {
    return String(val == null ? '' : val).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function activateSection(sectionId) {
    var navItem = document.querySelector('.settings-nav-item[data-section="' + sectionId + '"]');
    if (navItem) navItem.click();
  }

  function showToast(message, isError) {
    var existing = document.querySelector('.save-toast');
    if (existing) existing.remove();

    var toast = document.createElement('div');
    toast.className = 'save-toast';
    toast.innerHTML = isError
      ? '<i class="fas fa-triangle-exclamation" style="color:#ef4444;"></i> ' + esc(message)
      : '<i class="fas fa-check-circle lime-check"></i> ' + esc(message);
    document.body.appendChild(toast);

    setTimeout(function () {
      toast.classList.add('toast-exit');
      setTimeout(function () { toast.remove(); }, 280);
    }, 3000);
  }

  function apiRequest(url, options) {
    var opts = Object.assign({ credentials: 'same-origin' }, options || {});
    return fetch(url, opts).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) {
          throw new Error(data.error || ('Request failed (' + res.status + ')'));
        }
        return data;
      });
    });
  }

  function detectPageRole() {
    var p = (window.location.pathname || '').toLowerCase();
    if (p.indexOf('interiors.html') !== -1) return 'Interior';
    if (p.indexOf('suppliers.html') !== -1) return 'Supplier';
    return 'ALL';
  }

  function normalizeRole(raw) {
    var s = String(raw || '').trim().toLowerCase();
    if (
      s.indexOf('interior') !== -1 ||
      s === 'residential' ||
      s === 'commercial' ||
      s === 'hospitality' ||
      s === 'turnkey'
    ) {
      return 'Interior';
    }
    if (
      s.indexOf('supplier') !== -1 ||
      s.indexOf('furniture') !== -1 ||
      s.indexOf('stone') !== -1 ||
      s.indexOf('lighting') !== -1 ||
      s.indexOf('timber') !== -1 ||
      s.indexOf('glass') !== -1 ||
      s.indexOf('sanitary') !== -1
    ) {
      return 'Supplier';
    }
    return 'Architect';
  }

  function displayCategoryLabel(role, specialty) {
    if (specialty) return specialty;
    if (role === 'Interior') return 'Interior Designer';
    return role || 'Architect';
  }

  function normalizeCountry(raw) {
    var s = String(raw || '').trim();
    var map = { IN: 'India', AE: 'UAE', US: 'USA', UK: 'UK' };
    return map[s.toUpperCase()] || s || 'India';
  }

  function formatFeeDisplay(rawFee, country) {
    var s = String(rawFee || '').trim();
    if (!s) return '—';
    if (/^\d+(\.\d+)?$/.test(s)) {
      var prefix = country === 'India'
        ? '₹'
        : country === 'UAE'
          ? 'AED '
          : country === 'UK'
            ? '£'
            : '$';
      return prefix + s + ' / sq.ft';
    }
    return s;
  }

  function statusBadgeClass(status) {
    if (status === 'Approved' || status === 'Active' || status === 'Dispatched') return 'connected';
    if (status === 'Suspended' || status === 'Declined' || status === 'Closed') return 'disconnected';
    return 'pending';
  }

  function uniqueAttr(list, attr) {
    var seen = {};
    var out = [];
    list.forEach(function (card) {
      var val = card.getAttribute(attr);
      if (val && !seen[val]) {
        seen[val] = true;
        out.push(val);
      }
    });
    return out.sort();
  }

  function populateSelect(selectEl, values, prefix) {
    if (!selectEl) return;
    var current = selectEl.value;
    selectEl.innerHTML = '<option value="ALL">' + esc(prefix) + ': All</option>';
    values.forEach(function (val) {
      var opt = document.createElement('option');
      opt.value = val;
      opt.textContent = val;
      selectEl.appendChild(opt);
    });
    selectEl.value = values.indexOf(current) !== -1 ? current : 'ALL';
  }

  function applyCardStatus(card, newStatus) {
    card.setAttribute('data-status', newStatus);
    var statusBadge = card.querySelector('.status-badge');
    if (statusBadge) {
      statusBadge.className = 'status-badge ' + statusBadgeClass(newStatus);
      statusBadge.innerHTML = '<span class="status-dot"></span> ' + esc(newStatus);
    }
  }

  function buildProviderCard(item, showApprovalButtons) {
    var categoryLabel = displayCategoryLabel(item.role, item.specialty);
    var status = item.status || 'Pending';
    var card = document.createElement('article');
    card.className = 'catalog-box entity-card';
    card.setAttribute('data-id', String(item.id || ''));
    card.setAttribute('data-role', item.role || 'Architect');
    card.setAttribute('data-name', item.name || '');
    card.setAttribute('data-owner', item.owner_name || '');
    card.setAttribute('data-specialty', categoryLabel);
    card.setAttribute('data-fee', item.fee_display || '—');
    card.setAttribute('data-license', item.license_number || '—');
    card.setAttribute('data-country', item.country || '');
    card.setAttribute('data-state', item.state || '');
    card.setAttribute('data-city', item.city || '');
    card.setAttribute('data-status', status);
    card.setAttribute('data-website', item.website || '');
    card.setAttribute('data-brief', item.brief || '');
    card.setAttribute('data-email', item.email || '');
    card.setAttribute('data-source', item.submission_source || 'admin');
    card.setAttribute('data-dpdp-consent', Number(item.dpdp_consent) === 1
      ? ('Agreed (' + (item.dpdp_consent_version || '2026-v1') + ')')
      : '—');
    card.setAttribute('data-dpdp-at', item.dpdp_consent_at || '');
    card.setAttribute('data-logo-key', item.logo_r2_key || '');

    var iconCls = item.role === 'Supplier'
      ? 'fa-boxes-stacked'
      : item.role === 'Interior'
        ? 'fa-couch'
        : 'fa-compass-drafting';

    var logoKey = item.logo_r2_key || '';
    var brandIconHtml = logoKey
      ? '<div class="catalog-box-icon has-logo"><img src="/api/media/' + encodeURIComponent(logoKey) + '" alt="' + esc(item.name || 'Logo') + '"></div>'
      : '<div class="catalog-box-icon"><i class="fas ' + iconCls + '"></i></div>';

    card.innerHTML =
      '<div class="catalog-box-top">' +
        '<div class="catalog-box-brand">' +
          brandIconHtml +
          '<div>' +
            '<h3 class="catalog-box-title">' + esc(item.name) + '</h3>' +
            '<p class="catalog-box-sub"><i class="fas fa-location-dot"></i> ' + esc((item.city || '') + (item.country ? ', ' + item.country : '')) + '</p>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="catalog-box-badges">' +
        '<span class="role-badge">' + esc(categoryLabel) + '</span>' +
        '<span class="status-badge ' + statusBadgeClass(status) + '"><span class="status-dot"></span> ' + esc(status) + '</span>' +
      '</div>' +
      '<div class="catalog-box-stats">' +
        '<div class="catalog-stat-pill" data-label="Rate"><strong>' + esc(item.fee_display || '—') + '</strong><span>Rate</span></div>' +
        '<div class="catalog-stat-pill" data-label="Reg ID"><strong>' + esc(item.license_number || '—') + '</strong><span>Reg ID</span></div>' +
      '</div>' +
      '<div class="catalog-box-actions">' +
        '<div style="display:flex;gap:6px;">' +
          '<button type="button" class="btn-test btn-toolbar entity-inspect-btn"><i class="fas fa-eye icon-mr"></i>Inspect</button>' +
          '<button type="button" class="btn-test btn-toolbar entity-edit-btn"><i class="fas fa-pen icon-mr"></i>Edit</button>' +
        '</div>' +
        (showApprovalButtons || status === 'Pending'
          ? '<div style="display:flex;gap:6px;">' +
              '<button type="button" class="btn-save btn-toolbar entity-approve-btn" data-approve-status="Approved"><i class="fas fa-check"></i></button>' +
              '<button type="button" class="btn-danger btn-toolbar entity-decline-btn"><i class="fas fa-xmark"></i></button>' +
            '</div>'
          : '') +
      '</div>';

    return card;
  }

  // Shared modal references
  var editModal = document.getElementById('editEntityModal');
  var editForm = document.getElementById('editEntityForm');
  var editName = document.getElementById('editEntityName');
  var editOwner = document.getElementById('editEntityOwner');
  var editSpecialty = document.getElementById('editEntitySpecialty');
  var editFee = document.getElementById('editEntityFee');
  var editLicense = document.getElementById('editEntityLicense');
  var editCountry = document.getElementById('editEntityCountry');
  var editState = document.getElementById('editEntityState');
  var editCity = document.getElementById('editEntityCity');
  var editStatus = document.getElementById('editEntityStatus');
  var editLogoFile = document.getElementById('editEntityLogoFile');
  var editLogoPreview = document.getElementById('editEntityLogoPreview');
  var editLogoStatus = document.getElementById('editEntityLogoStatus');
  var clearEditLogoBtn = document.getElementById('clearEditLogoBtn');
  var pendingEditLogoKey = '';
  var closeEditBtn = document.getElementById('closeEditEntityModal');
  var cancelEditBtn = document.getElementById('cancelEditEntityBtn');

  function optimizeAdminLogoToWebp(file) {
    return new Promise(function (resolve, reject) {
      var allowed = { 'image/png': true, 'image/jpeg': true, 'image/webp': true };
      if (!file || !allowed[String(file.type || '').toLowerCase()]) {
        reject(new Error('Only PNG, JPG, or WEBP logos are allowed.'));
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        reject(new Error('Source image size must be 10 MB or smaller.'));
        return;
      }
      var objUrl = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var srcW = img.naturalWidth || img.width || 600;
          var srcH = img.naturalHeight || img.height || 300;
          var maxW = 600;
          var maxH = 300;
          var scale = Math.min(1, maxW / srcW, maxH / srcH);
          var outW = Math.max(1, Math.round(srcW * scale));
          var outH = Math.max(1, Math.round(srcH * scale));
          var canvas = document.createElement('canvas');
          canvas.width = outW;
          canvas.height = outH;
          var ctx = canvas.getContext('2d');
          if (!ctx) {
            URL.revokeObjectURL(objUrl);
            reject(new Error('Could not initialize image processor.'));
            return;
          }
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.clearRect(0, 0, outW, outH);
          ctx.drawImage(img, 0, 0, outW, outH);
          URL.revokeObjectURL(objUrl);

          canvas.toBlob(function (blob) {
            if (blob && blob.size > 0 && blob.size <= 2 * 1024 * 1024) {
              var isWebp = blob.type === 'image/webp';
              resolve({ blob: blob, contentType: isWebp ? 'image/webp' : 'image/png', ext: isWebp ? 'webp' : 'png', width: outW, height: outH });
              return;
            }
            canvas.toBlob(function (fallbackBlob) {
              if (!fallbackBlob || fallbackBlob.size > 2 * 1024 * 1024) {
                reject(new Error('Optimized logo size must be 2 MB or smaller.'));
                return;
              }
              resolve({ blob: fallbackBlob, contentType: 'image/png', ext: 'png', width: outW, height: outH });
            }, 'image/png');
          }, 'image/webp', 0.88);
        } catch (err) {
          try { URL.revokeObjectURL(objUrl); } catch (_) {}
          reject(err);
        }
      };
      img.onerror = function () {
        try { URL.revokeObjectURL(objUrl); } catch (_) {}
        reject(new Error('Invalid or corrupted image file.'));
      };
      img.src = objUrl;
    });
  }

  function uploadAdminLogoFile(file) {
    if (!file) return Promise.reject(new Error('No file selected.'));
    return optimizeAdminLogoToWebp(file).then(function (opt) {
      var rand = Math.random().toString(36).slice(2, 8);
      var key = 'providers/logos/admin-' + Date.now() + '-' + rand + '.' + opt.ext;
      return apiRequest('/api/media?key=' + encodeURIComponent(key), {
        method: 'POST',
        headers: { 'content-type': opt.contentType },
        body: opt.blob
      }).then(function (res) {
        return {
          key: res.key || key,
          width: opt.width,
          height: opt.height,
          kb: Math.max(1, Math.round(opt.blob.size / 1024)),
          fmt: opt.ext.toUpperCase()
        };
      });
    });
  }

  function renderLogoPreviewEl(previewEl, statusEl, keyOrUrl, statusText) {
    if (previewEl) {
      if (keyOrUrl) {
        var src = keyOrUrl.indexOf('blob:') === 0 || keyOrUrl.indexOf('/api/media/') === 0
          ? keyOrUrl
          : ('/api/media/' + encodeURIComponent(keyOrUrl));
        previewEl.innerHTML = '<img src="' + esc(src) + '" alt="Logo preview">';
      } else {
        previewEl.innerHTML = '<i class="fas fa-image"></i>';
      }
    }
    if (statusEl && statusText !== undefined) {
      statusEl.textContent = statusText;
    }
  }

  if (editLogoFile) {
    editLogoFile.addEventListener('change', function () {
      var file = editLogoFile.files && editLogoFile.files[0];
      if (!file) return;
      var localUrl = URL.createObjectURL(file);
      renderLogoPreviewEl(editLogoPreview, editLogoStatus, localUrl, 'Optimizing to WebP & uploading...');
      uploadAdminLogoFile(file)
        .then(function (res) {
          pendingEditLogoKey = res.key;
          renderLogoPreviewEl(
            editLogoPreview,
            editLogoStatus,
            res.key,
            'Uploaded (' + res.width + '×' + res.height + ' · ' + res.kb + ' KB ' + res.fmt + '). Save Changes to apply.'
          );
          showToast('Logo optimized (' + res.fmt + ') and uploaded.');
        })
        .catch(function (err) {
          renderLogoPreviewEl(editLogoPreview, editLogoStatus, pendingEditLogoKey, err.message || 'Upload failed.');
          editLogoFile.value = '';
          showToast(err.message || 'Logo upload failed.', true);
        });
    });
  }

  if (clearEditLogoBtn) {
    clearEditLogoBtn.addEventListener('click', function () {
      pendingEditLogoKey = '';
      if (editLogoFile) editLogoFile.value = '';
      renderLogoPreviewEl(editLogoPreview, editLogoStatus, '', 'Logo removed. Save Changes to apply.');
    });
  }

  var inspectModal = document.getElementById('inspectEntityModal');
  var inspectTitle = document.getElementById('inspectEntityTitle');
  var inspectSub = document.getElementById('inspectEntitySub');
  var inspectBody = document.getElementById('inspectEntityGrid');
  var closeInspectBtn = document.getElementById('closeInspectEntityModal');
  var inspectApproveBtn = document.getElementById('inspectApproveBtn');
  var inspectSuspendBtn = document.getElementById('inspectSuspendBtn');

  var declineModal = document.getElementById('declineEntityModal');
  var declineForm = document.getElementById('declineEntityForm');
  var declineTargetName = document.getElementById('declineTargetName');
  var declineReasonInput = document.getElementById('declineReasonInput');
  var closeDeclineBtn = document.getElementById('closeDeclineEntityModal');
  var cancelDeclineBtn = document.getElementById('cancelDeclineEntityBtn');

  var activeCard = null;
  var sectionControllers = [];

  function updateEditLicenseLabel(categoryOrRole) {
    var lbl = document.getElementById('editEntityLicenseLabel');
    if (!lbl) return;
    var r = normalizeRole(categoryOrRole);
    if (r === 'Interior') {
      lbl.textContent = 'IIID / Practice Reg. ID (Optional)';
    } else if (r === 'Supplier') {
      lbl.textContent = 'Gov. Tax ID / GST / VAT / EIN (Optional)';
    } else {
      lbl.textContent = 'License ID (Optional)';
    }
  }

  function openEditModal(card) {
    if (!editModal || !card) return;
    activeCard = card;
    var rawFee = card.getAttribute('data-fee') || '';
    var rawLicense = card.getAttribute('data-license') || '';
    var specVal = card.getAttribute('data-specialty') || '';
    var roleVal = card.getAttribute('data-role') || 'Architect';
    if (editName) editName.value = card.getAttribute('data-name') || '';
    if (editOwner) editOwner.value = card.getAttribute('data-owner') || '';
    if (editSpecialty) {
      if (specVal && !Array.prototype.some.call(editSpecialty.options, function (o) { return o.value === specVal; })) {
        var extraOpt = document.createElement('option');
        extraOpt.value = specVal;
        extraOpt.textContent = specVal;
        editSpecialty.appendChild(extraOpt);
      }
      editSpecialty.value = specVal || (roleVal === 'Interior' ? 'Interior Designer' : roleVal);
    }
    if (editFee) editFee.value = rawFee === '—' ? 'Ask for Price' : rawFee;
    if (editLicense) editLicense.value = rawLicense === '—' ? '' : rawLicense;
    if (editCountry) editCountry.value = card.getAttribute('data-country') || 'India';
    if (editState) editState.value = card.getAttribute('data-state') || '';
    if (editCity) editCity.value = card.getAttribute('data-city') || '';
    if (editStatus) editStatus.value = card.getAttribute('data-status') || 'Approved';
    pendingEditLogoKey = card.getAttribute('data-logo-key') || '';
    if (editLogoFile) editLogoFile.value = '';
    renderLogoPreviewEl(
      editLogoPreview,
      editLogoStatus,
      pendingEditLogoKey,
      pendingEditLogoKey ? 'Current logo attached.' : 'Rectangle PNG, JPG or WEBP (auto-resized to 600×300 WebP).'
    );
    updateEditLicenseLabel(specVal || card.getAttribute('data-role') || 'Architect');
    editModal.classList.add('open');
  }

  if (editSpecialty) {
    editSpecialty.addEventListener('change', function () {
      updateEditLicenseLabel(editSpecialty.value);
    });
  }

  function getEmailTrustLabel(email, website) {
    var cleanEmail = String(email || '').trim().toLowerCase();
    var atIdx = cleanEmail.indexOf('@');
    if (atIdx < 1) return '—';
    var emailDomain = cleanEmail.slice(atIdx + 1);
    var freeDomains = {
      'gmail.com': true, 'googlemail.com': true, 'yahoo.com': true, 'yahoo.co.in': true,
      'yahoo.in': true, 'hotmail.com': true, 'outlook.com': true, 'live.com': true,
      'msn.com': true, 'icloud.com': true, 'me.com': true, 'proton.me': true,
      'protonmail.com': true, 'aol.com': true, 'rediffmail.com': true, 'zoho.com': true
    };
    if (freeDomains[emailDomain]) {
      return 'Free Email Provider (Verify COA / Website)';
    }
    var rawSite = String(website || '').trim().toLowerCase();
    if (rawSite) {
      try {
        var host = new URL(/^https?:\/\//.test(rawSite) ? rawSite : ('https://' + rawSite)).hostname.replace(/^www\./, '');
        if (host && (emailDomain === host || host.endsWith('.' + emailDomain) || emailDomain.endsWith('.' + host))) {
          return 'Domain Matched (High Trust)';
        }
        return 'Different Custom Domain (Cross-check Website)';
      } catch (_) {}
    }
    return 'Custom Domain Email';
  }

  function openInspectModal(card) {
    if (!inspectModal || !card) return;
    activeCard = card;

    var name = card.getAttribute('data-name') || '';
    var owner = card.getAttribute('data-owner') || '';
    var specialty = card.getAttribute('data-specialty') || '';
    var fee = card.getAttribute('data-fee') || '';
    var license = card.getAttribute('data-license') || '';
    var city = card.getAttribute('data-city') || '';
    var state = card.getAttribute('data-state') || '';
    var country = card.getAttribute('data-country') || '';
    var status = card.getAttribute('data-status') || '';
    var website = card.getAttribute('data-website') || '';
    var brief = card.getAttribute('data-brief') || '';
    var email = card.getAttribute('data-email') || '';
    var source = card.getAttribute('data-source') || 'admin';
    var dpdpConsent = card.getAttribute('data-dpdp-consent') || '—';
    var dpdpAt = card.getAttribute('data-dpdp-at') || '';
    var logoKey = card.getAttribute('data-logo-key') || '';
    var emailTrust = getEmailTrustLabel(email, website);

    if (inspectTitle) inspectTitle.textContent = name;
    if (inspectSub) inspectSub.textContent = (owner ? owner + ' · ' : '') + [city, state, country].filter(Boolean).join(', ');
    if (inspectBody) {
      inspectBody.innerHTML =
        (logoKey
          ? '<div class="inspect-detail-item"><span>Studio / Brand Logo</span><div class="inspect-logo-thumb"><img src="/api/media/' + encodeURIComponent(logoKey) + '" alt="' + esc(name) + '"></div></div>'
          : '<div class="inspect-detail-item"><span>Studio / Brand Logo</span><strong>— None uploaded —</strong></div>') +
        '<div class="inspect-detail-item"><span>Contact / Principal</span><strong>' + esc(owner || '—') + '</strong></div>' +
        '<div class="inspect-detail-item"><span>Category / Specialty</span><strong>' + esc(specialty || '—') + '</strong></div>' +
        '<div class="inspect-detail-item"><span>Pricing / Rate</span><strong>' + esc(fee || '—') + '</strong></div>' +
        '<div class="inspect-detail-item"><span>License / Registration</span><strong>' + esc(license || '—') + '</strong></div>' +
        '<div class="inspect-detail-item"><span>Location</span><strong>' + esc([city, state, country].filter(Boolean).join(', ')) + '</strong></div>' +
        '<div class="inspect-detail-item"><span>Current Status</span><strong>' + esc(status) + '</strong></div>' +
        '<div class="inspect-detail-item"><span>Submission Source</span><strong>' + esc(source === 'public_form' ? 'Public Studio Form' : 'Superadmin') + '</strong></div>' +
        '<div class="inspect-detail-item"><span>DPDP Act 2023 Consent</span><strong>' + esc(dpdpConsent + (dpdpAt ? ' · ' + dpdpAt : '')) + '</strong></div>' +
        (email ? '<div class="inspect-detail-item"><span>Email</span><strong>' + esc(email) + '</strong></div>' : '') +
        (email ? '<div class="inspect-detail-item"><span>Email Trust Check</span><strong>' + esc(emailTrust) + '</strong></div>' : '') +
        (website ? '<div class="inspect-detail-item"><span>Website</span><strong>' + esc(website) + '</strong></div>' : '') +
        (brief ? '<div class="inspect-detail-item" style="grid-column:1 / -1;"><span>About / Short Brief</span><strong>' + esc(brief) + '</strong></div>' : '');
    }

    inspectModal.classList.add('open');
  }

  function openDeclineModal(card) {
    if (!declineModal || !card) return;
    activeCard = card;
    if (declineTargetName) declineTargetName.value = (card.getAttribute('data-name') || '') + ' — ' + (card.getAttribute('data-city') || '');
    if (declineReasonInput) declineReasonInput.value = '';
    declineModal.classList.add('open');
  }

  function closeAllModals() {
    if (editModal) editModal.classList.remove('open');
    if (inspectModal) inspectModal.classList.remove('open');
    if (declineModal) declineModal.classList.remove('open');
    activeCard = null;
  }

  if (closeEditBtn) closeEditBtn.addEventListener('click', closeAllModals);
  if (cancelEditBtn) cancelEditBtn.addEventListener('click', closeAllModals);
  if (closeInspectBtn) closeInspectBtn.addEventListener('click', closeAllModals);
  if (closeDeclineBtn) closeDeclineBtn.addEventListener('click', closeAllModals);
  if (cancelDeclineBtn) cancelDeclineBtn.addEventListener('click', closeAllModals);

  [editModal, inspectModal, declineModal].forEach(function (modal) {
    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target === modal) closeAllModals();
      });
    }
  });

  if (editForm) {
    editForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!activeCard) return;

      var id = Number(activeCard.getAttribute('data-id'));
      var name = editName ? editName.value.trim() : '';
      var owner = editOwner ? editOwner.value.trim() : '';
      var specialty = editSpecialty ? editSpecialty.value.trim() : '';
      var fee = editFee && editFee.value.trim() ? editFee.value.trim() : 'Ask for Price';
      var license = editLicense ? editLicense.value.trim() : '';
      var country = editCountry ? normalizeCountry(editCountry.value) : 'India';
      var state = editState ? editState.value.trim() : '';
      var city = editCity ? editCity.value.trim() : '';
      var status = editStatus ? editStatus.value : 'Approved';
      var pageRole = detectPageRole();

      var payload = {
        id: id,
        name: name,
        owner_name: owner,
        role: pageRole === 'ALL' ? normalizeRole(specialty) : pageRole,
        specialty: specialty,
        fee_display: fee,
        license_number: license,
        country: country,
        state: state,
        city: city,
        status: status,
        logo_r2_key: pendingEditLogoKey
      };

      apiRequest('/api/providers', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function () {
          closeAllModals();
          showToast('"' + name + '" saved to D1 database!');
          return fetchProvidersAndRender();
        })
        .catch(function (err) {
          showToast(err.message || 'Failed to update provider.', true);
        });
    });
  }

  function updateProviderStatus(card, nextStatus, extra, successMsg) {
    if (!card) return;
    var id = Number(card.getAttribute('data-id'));
    var name = card.getAttribute('data-name') || 'Studio';
    var payload = Object.assign({ id: id, status: nextStatus }, extra || {});

    apiRequest('/api/providers', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function () {
        applyCardStatus(card, nextStatus);
        closeAllModals();
        showToast(name + ' ' + successMsg);
        return fetchProvidersAndRender();
      })
      .catch(function (err) {
        showToast(err.message || 'Status update failed.', true);
      });
  }

  if (inspectApproveBtn) {
    inspectApproveBtn.addEventListener('click', function () {
      updateProviderStatus(activeCard, 'Approved', null, 'approved and published!');
    });
  }

  if (inspectSuspendBtn) {
    inspectSuspendBtn.addEventListener('click', function () {
      updateProviderStatus(activeCard, 'Suspended', null, 'marked suspended');
    });
  }

  if (declineForm) {
    declineForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var reason = declineReasonInput ? declineReasonInput.value.trim() : '';
      updateProviderStatus(activeCard, 'Declined', { decline_reason: reason }, 'declined with feedback');
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeAllModals();
  });

  // =============================================
  // SCOPED BOX DIRECTORY CONTROLLER
  // =============================================
  function initBoxSection(sectionEl) {
    var boxGrid = sectionEl.querySelector('.box-grid-4');
    if (!boxGrid) return null;

    var searchInput = sectionEl.querySelector('.js-entity-search');
    var specialtyFilter = sectionEl.querySelector('.js-entity-specialty');
    var countryFilter = sectionEl.querySelector('.js-entity-country');
    var stateFilter = sectionEl.querySelector('.js-entity-state');
    var cityFilter = sectionEl.querySelector('.js-entity-city');
    var statusFilter = sectionEl.querySelector('.js-entity-status');
    var visibleCountEl = sectionEl.querySelector('.js-visible-count');
    var totalCountEl = sectionEl.querySelector('.js-total-count');
    var emptyState = sectionEl.querySelector('.js-empty-state');
    var resetBtn = sectionEl.querySelector('.js-reset-filters');
    var emptyResetBtn = sectionEl.querySelector('.js-empty-reset');
    var jumpAddBtn = sectionEl.querySelector('.js-jump-add');

    var specialtyPrefix = boxGrid.getAttribute('data-specialty-label') || 'Category';
    var addSectionId = boxGrid.getAttribute('data-add-section') || '';

    function getCards() {
      return Array.prototype.slice.call(boxGrid.querySelectorAll('.entity-card'));
    }

    function syncLocationOptions() {
      var cards = getCards();
      if (specialtyFilter) {
        populateSelect(specialtyFilter, uniqueAttr(cards, 'data-specialty'), specialtyPrefix);
      }
      if (!countryFilter || !stateFilter || !cityFilter) return;
      populateSelect(countryFilter, uniqueAttr(cards, 'data-country'), 'Country');
      var country = countryFilter.value;
      var statePool = country === 'ALL'
        ? cards
        : cards.filter(function (c) { return c.getAttribute('data-country') === country; });

      populateSelect(stateFilter, uniqueAttr(statePool, 'data-state'), 'State');

      var state = stateFilter.value;
      var cityPool = state === 'ALL'
        ? statePool
        : statePool.filter(function (c) { return c.getAttribute('data-state') === state; });

      populateSelect(cityFilter, uniqueAttr(cityPool, 'data-city'), 'City');
    }

    function filterCards() {
      var cards = getCards();
      var q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      var spec = specialtyFilter ? specialtyFilter.value : 'ALL';
      var country = countryFilter ? countryFilter.value : 'ALL';
      var state = stateFilter ? stateFilter.value : 'ALL';
      var city = cityFilter ? cityFilter.value : 'ALL';
      var status = statusFilter ? statusFilter.value : 'ALL';

      var visible = 0;
      cards.forEach(function (card) {
        var match = true;
        if (spec !== 'ALL' && card.getAttribute('data-specialty') !== spec) match = false;
        if (country !== 'ALL' && card.getAttribute('data-country') !== country) match = false;
        if (state !== 'ALL' && card.getAttribute('data-state') !== state) match = false;
        if (city !== 'ALL' && card.getAttribute('data-city') !== city) match = false;
        if (status !== 'ALL' && card.getAttribute('data-status') !== status) match = false;
        if (q) {
          var hay = [
            card.getAttribute('data-name'),
            card.getAttribute('data-owner'),
            card.getAttribute('data-specialty'),
            card.getAttribute('data-license'),
            card.getAttribute('data-city'),
            card.getAttribute('data-state'),
            card.getAttribute('data-country')
          ].join(' ').toLowerCase();
          if (hay.indexOf(q) === -1) match = false;
        }

        card.classList.toggle('is-hidden', !match);
        if (match) visible += 1;
      });

      if (visibleCountEl) visibleCountEl.textContent = String(visible);
      if (totalCountEl) totalCountEl.textContent = String(cards.length);
      if (emptyState) emptyState.classList.toggle('is-hidden', visible !== 0);
      boxGrid.classList.toggle('is-hidden', visible === 0);
    }

    function refreshAll() {
      syncLocationOptions();
      filterCards();
    }

    function resetFilters() {
      if (searchInput) searchInput.value = '';
      if (specialtyFilter) specialtyFilter.value = 'ALL';
      if (countryFilter) countryFilter.value = 'ALL';
      if (stateFilter) stateFilter.value = 'ALL';
      if (cityFilter) cityFilter.value = 'ALL';
      if (statusFilter) statusFilter.value = 'ALL';
      syncLocationOptions();
      filterCards();
    }

    if (searchInput) searchInput.addEventListener('input', filterCards);
    if (specialtyFilter) specialtyFilter.addEventListener('change', filterCards);
    if (countryFilter) {
      countryFilter.addEventListener('change', function () {
        if (stateFilter) stateFilter.value = 'ALL';
        if (cityFilter) cityFilter.value = 'ALL';
        syncLocationOptions();
        filterCards();
      });
    }
    if (stateFilter) {
      stateFilter.addEventListener('change', function () {
        if (cityFilter) cityFilter.value = 'ALL';
        syncLocationOptions();
        filterCards();
      });
    }
    if (cityFilter) cityFilter.addEventListener('change', filterCards);
    if (statusFilter) statusFilter.addEventListener('change', filterCards);
    if (resetBtn) resetBtn.addEventListener('click', resetFilters);
    if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetFilters);
    if (jumpAddBtn && addSectionId) {
      jumpAddBtn.addEventListener('click', function () {
        activateSection(addSectionId);
      });
    }

    boxGrid.addEventListener('click', function (e) {
      var editBtn = e.target.closest('.entity-edit-btn');
      if (editBtn) {
        openEditModal(editBtn.closest('.entity-card'));
        return;
      }
      var inspectBtn = e.target.closest('.entity-inspect-btn');
      if (inspectBtn) {
        openInspectModal(inspectBtn.closest('.entity-card'));
        return;
      }
      var approveBtn = e.target.closest('.entity-approve-btn');
      if (approveBtn) {
        var card = approveBtn.closest('.entity-card');
        if (card) {
          var nextStatus = approveBtn.getAttribute('data-approve-status') || boxGrid.getAttribute('data-approve-status') || 'Approved';
          var toastSuffix = approveBtn.getAttribute('data-approve-msg') || boxGrid.getAttribute('data-approve-msg') || 'approved and live!';
          updateProviderStatus(card, nextStatus, null, toastSuffix);
        }
        return;
      }
      var declineBtn = e.target.closest('.entity-decline-btn');
      if (declineBtn) {
        openDeclineModal(declineBtn.closest('.entity-card'));
      }
    });

    return {
      sectionId: sectionEl.id || '',
      boxGrid: boxGrid,
      refreshAll: refreshAll
    };
  }

  document.querySelectorAll('.directory-box-section').forEach(function (sec) {
    var ctrl = initBoxSection(sec);
    if (ctrl) sectionControllers.push(ctrl);
  });

  function fetchProvidersAndRender() {
    var pageRole = detectPageRole();
    var query = pageRole === 'ALL' ? '' : '?role=' + encodeURIComponent(pageRole);

    return apiRequest('/api/providers' + query, { method: 'GET' })
      .then(function (data) {
        var items = Array.isArray(data.items) ? data.items : [];
        sectionControllers.forEach(function (ctrl) {
          var isApprovals = ctrl.sectionId === 'sectionApprovals';
          var subset = isApprovals
            ? items.filter(function (it) { return it.status === 'Pending' || it.status === 'Declined'; })
            : items;

          ctrl.boxGrid.innerHTML = '';
          subset.forEach(function (item) {
            ctrl.boxGrid.appendChild(buildProviderCard(item, isApprovals));
          });
          ctrl.refreshAll();
        });
        if (window.ArchSagaLayout && typeof window.ArchSagaLayout.clearSkeletons === 'function') {
          window.ArchSagaLayout.clearSkeletons();
        }
      })
      .catch(function (err) {
        if (window.ArchSagaLayout && typeof window.ArchSagaLayout.clearSkeletons === 'function') {
          window.ArchSagaLayout.clearSkeletons();
        }
        showToast(err.message || 'Could not load studios from D1.', true);
      });
  }

  // =============================================
  // ADD PROVIDER FORM HANDLERS (#sectionAddStudio / Interior / Supplier)
  // =============================================
  function bindAddProviderSection(sectionId, fixedRole) {
    var sec = document.getElementById(sectionId);
    if (!sec) return;
    var saveBtn = sec.querySelector('.settings-card-footer .btn-save');
    var body = sec.querySelector('.settings-card-body');
    if (!saveBtn || !body) return;

    var ADD_ROLE_META = {
      Architect: {
        nameLabel: 'Studio / Firm Name',
        namePh: 'e.g., Atelier Horizon Architects',
        ownerLabel: 'Principal Architect / Contact Name',
        ownerPh: 'e.g., Ar. Vikramaditya Rao',
        licLabel: 'Registered License Number (Optional)',
        licPh: 'COA/2020/XXXXX',
        specLabel: '',
        specialties: [],
        svcLabel: 'Services Offered',
        services: [
          { label: 'Architectural Design', checked: true },
          { label: 'Interior Architecture', checked: true },
          { label: 'Urban Planning', checked: false },
          { label: 'Turnkey Execution', checked: false },
          { label: 'Landscape Design', checked: false },
          { label: '3D BIM Modeling', checked: false }
        ]
      },
      Interior: {
        nameLabel: 'Studio / Firm Name',
        namePh: 'e.g., Atelier Lumina Interiors',
        ownerLabel: 'Principal Designer',
        ownerPh: 'e.g., Ananya Verma',
        licLabel: 'IIID / Practice Reg. ID (Optional)',
        licPh: 'IIID-GJ-XXXX / Gov. Tax ID',
        specLabel: 'Specialty',
        specialties: ['Residential', 'Commercial', 'Hospitality', 'Turnkey'],
        svcLabel: 'Services Offered',
        services: [
          { label: 'Space Planning', checked: true },
          { label: '3D Visualization', checked: true },
          { label: 'Turnkey Execution', checked: false },
          { label: 'Custom Furniture', checked: false }
        ]
      },
      Supplier: {
        nameLabel: 'Supplier / Brand Name',
        namePh: 'e.g., Monarch Stone & Tiles',
        ownerLabel: 'Primary Contact Person',
        ownerPh: 'e.g., Rajesh Agarwal',
        licLabel: 'Gov. Tax ID / GST / VAT / EIN (Optional)',
        licPh: 'GSTIN / VAT / TRN / EIN',
        specLabel: 'Material Category',
        specialties: ['Furniture Store', 'Stone & Marble', 'Lighting', 'Timber & Veneer', 'Glass & Facade', 'Sanitaryware'],
        svcLabel: 'Supply Scope',
        services: [
          { label: 'Bulk B2B Supply', checked: true },
          { label: 'Architect Spec Samples', checked: true },
          { label: 'Pan-Country Delivery', checked: false },
          { label: 'Custom Fabrication', checked: false }
        ]
      }
    };

    var feeModeSelectEl = body.querySelector('.js-fee-mode-select');
    var feeGridEl = body.querySelector('.fee-mode-grid');
    if (feeModeSelectEl && feeGridEl) {
      feeModeSelectEl.addEventListener('change', function () {
        var isAsk = feeModeSelectEl.value === 'ask';
        feeGridEl.classList.toggle('is-ask-only', isAsk);
        var inp = feeGridEl.querySelector('input.form-input');
        if (inp) {
          inp.disabled = isAsk;
          if (isAsk) inp.value = '';
        }
      });
    }

    var addCategorySelectEl = body.querySelector('.js-category-select');
    var addSpecialtyRowEl = body.querySelector('.js-specialty-row');
    var addSpecialtySelectEl = body.querySelector('.js-specialty-select');
    var addLogoFileEl = body.querySelector('.js-add-logo-file');
    var addLogoPreviewEl = body.querySelector('.js-add-logo-preview');
    var addLogoClearEl = body.querySelector('.js-add-logo-clear');
    var addLogoStatusEl = body.querySelector('.js-add-logo-status');
    var uploadedAddLogoKey = '';

    if (addLogoFileEl) {
      addLogoFileEl.addEventListener('change', function () {
        var file = addLogoFileEl.files && addLogoFileEl.files[0];
        if (!file) return;
        var localUrl = URL.createObjectURL(file);
        renderLogoPreviewEl(addLogoPreviewEl, addLogoStatusEl, localUrl, 'Optimizing to WebP & uploading...');
        uploadAdminLogoFile(file)
          .then(function (res) {
            uploadedAddLogoKey = res.key;
            renderLogoPreviewEl(
              addLogoPreviewEl,
              addLogoStatusEl,
              res.key,
              'Ready (' + res.width + '×' + res.height + ' · ' + res.kb + ' KB ' + res.fmt + ').'
            );
            showToast('Logo optimized (' + res.fmt + ') and uploaded.');
          })
          .catch(function (err) {
            uploadedAddLogoKey = '';
            addLogoFileEl.value = '';
            renderLogoPreviewEl(addLogoPreviewEl, addLogoStatusEl, '', err.message || 'Upload failed.');
            showToast(err.message || 'Logo upload failed.', true);
          });
      });
    }

    if (addLogoClearEl) {
      addLogoClearEl.addEventListener('click', function () {
        uploadedAddLogoKey = '';
        if (addLogoFileEl) addLogoFileEl.value = '';
        renderLogoPreviewEl(addLogoPreviewEl, addLogoStatusEl, '', 'Shown in homepage spotlight instead of stock photos.');
      });
    }

    function syncAddFormByCategory(catVal) {
      if (!addCategorySelectEl) return;
      var roleKey = normalizeRole(catVal);
      var meta = ADD_ROLE_META[roleKey] || ADD_ROLE_META.Architect;

      var nameLbl = body.querySelector('.js-name-label');
      var nameInp = body.querySelector('.js-name-input');
      var ownerLbl = body.querySelector('.js-owner-label');
      var ownerInp = body.querySelector('.js-owner-input');
      var licLbl = body.querySelector('.js-license-label');
      var licInp = body.querySelector('.js-license-input');
      var svcLbl = body.querySelector('.js-services-label');
      var svcGroup = body.querySelector('.js-services-group');
      var specLbl = body.querySelector('.js-specialty-label');

      if (nameLbl) nameLbl.textContent = meta.nameLabel;
      if (nameInp) nameInp.placeholder = meta.namePh;
      if (ownerLbl) ownerLbl.textContent = meta.ownerLabel;
      if (ownerInp) ownerInp.placeholder = meta.ownerPh;
      if (licLbl) licLbl.textContent = meta.licLabel;
      if (licInp) licInp.placeholder = meta.licPh;

      if (addSpecialtyRowEl && addSpecialtySelectEl) {
        var hasSpecs = meta.specialties.length > 0;
        addSpecialtyRowEl.classList.toggle('is-hidden', !hasSpecs);
        if (specLbl && meta.specLabel) specLbl.textContent = meta.specLabel;
        addSpecialtySelectEl.innerHTML = '';
        meta.specialties.forEach(function (sp) {
          var opt = document.createElement('option');
          opt.value = sp;
          opt.textContent = sp;
          addSpecialtySelectEl.appendChild(opt);
        });
      }

      if (svcLbl) svcLbl.textContent = meta.svcLabel;
      if (svcGroup) {
        svcGroup.innerHTML = meta.services.map(function (s) {
          return '<label class="checkbox-item"><input type="checkbox"' + (s.checked ? ' checked' : '') + '> ' + esc(s.label) + '</label>';
        }).join('');
      }
    }

    if (!fixedRole && addCategorySelectEl) {
      addCategorySelectEl.addEventListener('change', function () {
        syncAddFormByCategory(addCategorySelectEl.value);
      });
      syncAddFormByCategory(addCategorySelectEl.value);
    }

    saveBtn.setAttribute('data-api-managed', 'true');
    saveBtn.addEventListener('click', function (e) {
      e.preventDefault();

      var allTextInputs = body.querySelectorAll('input.form-input');
      var allSelects = Array.prototype.filter.call(
        body.querySelectorAll('select.form-select'),
        function (el) {
          return !el.classList.contains('js-fee-mode-select') && !el.classList.contains('js-specialty-select');
        }
      );
      var firmInput = allTextInputs[0];
      var ownerInput = allTextInputs[1];
      var feeInput = allTextInputs[2];
      var licenseInput = allTextInputs[3];
      var stateInput = allTextInputs[4];
      var cityInput = allTextInputs[5];
      var urlInput = body.querySelector('input[type="url"]');
      var emailInput = body.querySelector('input[type="email"]');

      var categorySelect = allSelects[0];
      var countrySelect = allSelects[1];

      var name = firmInput ? firmInput.value.trim() : '';
      var owner = ownerInput ? ownerInput.value.trim() : '';
      var country = normalizeCountry(countrySelect ? countrySelect.value : 'India');
      var state = stateInput ? stateInput.value.trim() : '';
      var city = cityInput ? cityInput.value.trim() : '';

      if (!name || !city) {
        showToast('Firm Name aur City required hain.', true);
        return;
      }

      var rawCategory = categorySelect ? categorySelect.value : 'Architect';
      var role = fixedRole || normalizeRole(rawCategory);
      var specialty = fixedRole
        ? rawCategory
        : ((addSpecialtySelectEl && addSpecialtyRowEl && !addSpecialtyRowEl.classList.contains('is-hidden') && addSpecialtySelectEl.value)
            ? addSpecialtySelectEl.value
            : (role === 'Interior' ? 'Interior Designer' : role));

      var services = [];
      body.querySelectorAll('.checkbox-group label').forEach(function (lbl) {
        var cb = lbl.querySelector('input[type="checkbox"]');
        if (cb && cb.checked) {
          services.push(lbl.textContent.trim());
        }
      });

      var isAskPrice = feeModeSelectEl && feeModeSelectEl.value === 'ask';
      var rawFeeText = isAskPrice ? 'Ask for Price' : (feeInput ? feeInput.value.trim() : '');
      var feeDisplay = rawFeeText ? formatFeeDisplay(rawFeeText, country) : 'Ask for Price';

      var autoApproveToggle = body.querySelector('.toggle-input');
      var status = autoApproveToggle && autoApproveToggle.checked ? 'Approved' : 'Pending';

      var origHtml = saveBtn.innerHTML;
      saveBtn.disabled = true;
      saveBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin" style="margin-right:6px;"></i> Saving to D1...';

      apiRequest('/api/providers', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          role: role,
          name: name,
          owner_name: owner,
          email: emailInput ? emailInput.value.trim() : '',
          website: urlInput ? urlInput.value.trim() : '',
          specialty: specialty,
          fee_display: feeDisplay,
          license_number: licenseInput ? licenseInput.value.trim() : '',
          country: country,
          state: state,
          city: city,
          status: status,
          services: services,
          logo_r2_key: uploadedAddLogoKey
        })
      })
        .then(function () {
          allTextInputs.forEach(function (inp) { inp.value = ''; inp.disabled = false; });
          uploadedAddLogoKey = '';
          if (addLogoFileEl) addLogoFileEl.value = '';
          renderLogoPreviewEl(addLogoPreviewEl, addLogoStatusEl, '', 'Shown in homepage spotlight instead of stock photos.');
          if (feeModeSelectEl) feeModeSelectEl.value = 'open';
          if (feeGridEl) feeGridEl.classList.remove('is-ask-only');
          if (!fixedRole && addCategorySelectEl) {
            addCategorySelectEl.value = 'architect';
            syncAddFormByCategory('architect');
          }
          showToast(name + ' saved to Cloudflare D1!');
          return fetchProvidersAndRender().then(function () {
            activateSection(status === 'Pending' ? 'sectionApprovals' : 'sectionDirectory');
          });
        })
        .catch(function (err) {
          showToast(err.message || 'Failed to save record.', true);
        })
        .finally(function () {
          saveBtn.disabled = false;
          saveBtn.innerHTML = origHtml;
        });
    });
  }

  bindAddProviderSection('sectionAddStudio', '');
  bindAddProviderSection('sectionAddInterior', 'Interior');
  bindAddProviderSection('sectionAddSupplier', 'Supplier');

  // =============================================
  // COUNTRY LICENSE RULES SYNC (#sectionRegionRules)
  // =============================================
  var regionSec = document.getElementById('sectionRegionRules');
  if (regionSec) {
    function syncBoxBadge(box, isReq) {
      box.classList.toggle('is-off', !isReq);
      var statusBadge = box.querySelector('.js-license-status');
      if (statusBadge) {
        statusBadge.className = 'status-badge js-license-status ' + (isReq ? 'connected' : 'pending');
        statusBadge.innerHTML = '<span class="status-dot"></span> ' + (isReq ? 'ON · Required' : 'OFF · Optional');
      }
    }

    apiRequest('/api/country-licenses', { method: 'GET' })
      .then(function (data) {
        var byCode = {};
        (data.items || []).forEach(function (item) {
          byCode[String(item.code || '').toUpperCase()] = item;
        });
        regionSec.querySelectorAll('.license-country-box').forEach(function (box) {
          var codeEl = box.querySelector('.license-country-code');
          var code = codeEl ? codeEl.textContent.trim().toUpperCase() : '';
          var rec = byCode[code];
          if (!rec) return;
          var toggle = box.querySelector('.js-license-toggle');
          var titleInput = box.querySelector('input.form-input');
          if (toggle) toggle.checked = Boolean(rec.is_required);
          if (titleInput) titleInput.value = rec.license_title || titleInput.value;
          syncBoxBadge(box, Boolean(rec.is_required));
        });
      })
      .catch(function () {});

    regionSec.querySelectorAll('.js-license-toggle').forEach(function (toggle) {
      toggle.addEventListener('change', function () {
        var box = toggle.closest('.license-country-box');
        if (!box) return;
        var codeEl = box.querySelector('.license-country-code');
        var titleInput = box.querySelector('input.form-input');
        var code = codeEl ? codeEl.textContent.trim().toUpperCase() : '';
        var country = box.querySelector('.catalog-box-title') ? box.querySelector('.catalog-box-title').textContent : code;
        syncBoxBadge(box, toggle.checked);

        if (code) {
          apiRequest('/api/country-licenses', {
            method: 'PUT',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              code: code,
              is_required: toggle.checked ? 1 : 0,
              license_title: titleInput ? titleInput.value.trim() : undefined
            })
          })
            .then(function () {
              showToast(country + ' license rule saved to D1.');
            })
            .catch(function (err) {
              showToast(err.message || 'Failed to update rule.', true);
            });
        }
      });
    });

    var saveRulesBtn = regionSec.querySelector('.btn-save');
    if (saveRulesBtn) {
      saveRulesBtn.setAttribute('data-api-managed', 'true');
      saveRulesBtn.addEventListener('click', function (e) {
        e.preventDefault();
        var updates = [];
        regionSec.querySelectorAll('.license-country-box').forEach(function (box) {
          var codeEl = box.querySelector('.license-country-code');
          var toggle = box.querySelector('.js-license-toggle');
          var titleInput = box.querySelector('input.form-input');
          var code = codeEl ? codeEl.textContent.trim().toUpperCase() : '';
          if (code && titleInput) {
            updates.push(apiRequest('/api/country-licenses', {
              method: 'PUT',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({
                code: code,
                is_required: toggle && toggle.checked ? 1 : 0,
                license_title: titleInput.value.trim()
              })
            }));
          }
        });
        Promise.all(updates)
          .then(function () { showToast('All country license rules saved to D1!'); })
          .catch(function (err) { showToast(err.message || 'Failed saving rules.', true); });
      });
    }
  }

  // Boot: Load live D1 records immediately
  fetchProvidersAndRender();
})();
