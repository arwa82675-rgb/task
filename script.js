let contacts = [];
let editingContactId = null;
let currentAvatarPath = '';

function saveContacts() {
    localStorage.setItem('contacts', JSON.stringify(contacts));
}

function loadContacts() {
    const saved = localStorage.getItem('contacts');
    contacts = saved ? JSON.parse(saved) : [];
}

function createContact(data) {
    const newContact = {
        id: `contact_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        name: data.name,
        phone: data.phone,
        email: data.email || '',
        address: data.address || '',
        notes: data.notes || '',
        group: data.group || '',
        avatar: data.avatar || '',
        isFavorite: data.isFavorite || false,
        isEmergency: data.isEmergency || false,
        createdAt: new Date().toISOString()
    };

    contacts.push(newContact);
    saveContacts();
    return newContact;
}

function updateExistingContact(id, data) {
    const index = contacts.findIndex(c => c.id === id);
    if (index === -1) return null;

    contacts[index] = {
        ...contacts[index],
        name: data.name,
        phone: data.phone,
        email: data.email || '',
        address: data.address || '',
        notes: data.notes || '',
        group: data.group || '',
        avatar: data.avatar || '',
        isFavorite: data.isFavorite || false,
        isEmergency: data.isEmergency || false
    };

    saveContacts();
    return contacts[index];
}

function removeContact(id) {
    contacts = contacts.filter(c => c.id !== id);
    saveContacts();
}

function findContact(id) {
    return contacts.find(c => c.id === id);
}

function searchContacts(searchQuery) {
    if (!searchQuery) return contacts;

    const query = searchQuery.toLowerCase();
    return contacts.filter(contact => {
        return contact.name.toLowerCase().includes(query) ||
            contact.phone.includes(searchQuery) ||
            contact.email.toLowerCase().includes(query);
    });
}

function getFavorites() {
    return contacts.filter(c => c.isFavorite);
}

function getEmergencies() {
    return contacts.filter(c => c.isEmergency);
}

function getInitials(name) {
    if (!name) return '?';

    const words = name.trim().split(' ');
    if (words.length >= 2) {
        return words[0][0].toUpperCase() + words[words.length - 1][0].toUpperCase();
    }
    return words[0][0].toUpperCase();
}

function getColorClass(name) {
    const colors = [
        'bg-gradient-blue', 'bg-gradient-violet', 'bg-gradient-emerald',
        'bg-gradient-rose', 'bg-gradient-amber', 'bg-gradient-cyan',
        'bg-gradient-indigo', 'bg-gradient-fuchsia'
    ];
    return colors[name.length % colors.length];
}

function getGroupBadge(group) {
    const badges = {
        'family': 'badge-family',
        'friends': 'badge-friends',
        'work': 'badge-work',
        'school': 'badge-school',
        'other': 'badge-other'
    };
    return badges[group?.toLowerCase()] || 'badge-other';
}

function createContactCard(contact) {
    const initials = getInitials(contact.name);
    const colorClass = getColorClass(contact.name);

    const avatar = contact.avatar
        ? `<img src="${contact.avatar}" alt="${contact.name}" onerror="this.parentElement.innerHTML='<div class=\\'contact-avatar ${colorClass}\\'>${initials}</div>'">`
        : `<div class="contact-avatar ${colorClass}">${initials}</div>`;

    const favBadge = contact.isFavorite
        ? '<div class="contact-badge contact-badge-favorite"><i class="fa-solid fa-star"></i></div>' : '';
    const emergBadge = contact.isEmergency
        ? '<div class="contact-badge contact-badge-emergency"><i class="fa-solid fa-heart-pulse"></i></div>' : '';

    const groupTag = contact.group
        ? `<span class="badge-group ${getGroupBadge(contact.group)}">${contact.group}</span>` : '';
    const emergTag = contact.isEmergency
        ? '<span class="badge-group badge-emergency"><i class="fa-solid fa-heart-pulse" style="font-size: 10px;"></i> Emergency</span>' : '';

    const emailRow = contact.email ? `
        <div class="contact-detail">
            <div class="contact-detail-icon" style="background: #ede9fe; color: #7c3aed;">
                <i class="fa-solid fa-envelope"></i>
            </div>
            <span class="contact-detail-text text-truncate">${contact.email}</span>
        </div>` : '';

    const addressRow = contact.address ? `
        <div class="contact-detail">
            <div class="contact-detail-icon" style="background: #d1fae5; color: #059669;">
                <i class="fa-solid fa-location-dot"></i>
            </div>
            <span class="contact-detail-text text-truncate">${contact.address}</span>
        </div>` : '';

    const tagsRow = (groupTag || emergTag) ? `
        <div class="d-flex flex-wrap gap-1 mt-3">${groupTag}${emergTag}</div>` : '';

    const emailBtn = contact.email ? `
        <button onclick="emailContact('${contact.email}')" class="contact-action-btn" style="background: #ede9fe; color: #7c3aed;" title="Email">
            <i class="fa-solid fa-envelope"></i>
        </button>` : '';

    const favStyle = contact.isFavorite
        ? { icon: 'fa-solid fa-star', color: '#fbbf24', bg: '#fffbeb' }
        : { icon: 'fa-regular fa-star', color: '#9ca3af', bg: '#f9fafb' };

    const emergStyle = contact.isEmergency
        ? { icon: 'fa-solid fa-heart-pulse', color: '#f43f5e', bg: '#fff1f2' }
        : { icon: 'fa-regular fa-heart', color: '#9ca3af', bg: '#f9fafb' };

    return `
        <div class="col-12 col-sm-6">
            <div class="contact-card">
                <div class="p-3 p-sm-4 flex-fill">
                    <div class="d-flex align-items-start gap-3">
                        <div class="contact-avatar-wrapper">
                            ${avatar}${emergBadge}${favBadge}
                        </div>
                        <div class="flex-fill" style="min-width: 0; padding-top: 4px;">
                            <h3 class="contact-name text-truncate">${contact.name}</h3>
                            <div class="contact-detail mb-0">
                                <div class="contact-detail-icon" style="background: #dbeafe; color: #2563eb; width: 24px; height: 24px; font-size: 9px;">
                                    <i class="fa-solid fa-phone"></i>
                                </div>
                                <span class="contact-detail-text text-truncate">${contact.phone}</span>
                            </div>
                        </div>
                    </div>
                    <div class="mt-3" style="display: ${emailRow || addressRow ? 'block' : 'none'};">
                        ${emailRow}${addressRow}
                    </div>
                    ${tagsRow}
                </div>
                <div class="contact-footer">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="d-flex align-items-center gap-1">
                            <a href="tel:${contact.phone}" class="contact-action-btn" style="background: #ecfdf5; color: #059669;" title="Call">
                                <i class="fa-solid fa-phone"></i>
                            </a>
                            ${emailBtn}
                        </div>
                        <div class="d-flex align-items-center gap-1">
                            <button onclick="toggleFavorite('${contact.id}')" class="contact-action-btn" style="background: ${favStyle.bg}; color: ${favStyle.color};" title="Favorite">
                                <i class="${favStyle.icon}"></i>
                            </button>
                            <button onclick="toggleEmergency('${contact.id}')" class="contact-action-btn" style="background: ${emergStyle.bg}; color: ${emergStyle.color};" title="Emergency">
                                <i class="${emergStyle.icon}"></i>
                            </button>
                            <button onclick="editContact('${contact.id}')" class="contact-action-btn" style="background: #f9fafb; color: #6b7280;" title="Edit">
                                <i class="fa-solid fa-pen"></i>
                            </button>
                            <button onclick="deleteContact('${contact.id}')" class="contact-action-btn" style="background: #f9fafb; color: #6b7280;" title="Delete">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>`;
}

function displayContacts(contactList = contacts) {
    const container = document.getElementById('contactsContainer');

    if (!contactList || contactList.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center py-5">
                <div class="empty-state-icon"><i class="fa-solid fa-address-book"></i></div>
                <p class="empty-state-title">No contacts found</p>
                <p class="empty-state-subtitle">Click "Add Contact" to get started</p>
            </div>`;
        return;
    }

    container.innerHTML = contactList.map(createContactCard).join('');
}

function createSidebarItem(contact) {
    const initials = getInitials(contact.name);
    const colorClass = getColorClass(contact.name);

    const avatar = contact.avatar
        ? `<img src="${contact.avatar}" alt="${contact.name}" class="sidebar-item-avatar" onerror="this.outerHTML='<div class=\\'sidebar-item-avatar ${colorClass}\\'>${initials}</div>'">`
        : `<div class="sidebar-item-avatar ${colorClass}" style="display: flex; align-items: center; justify-content: center; color: white; font-weight: 600; font-size: 14px;">${initials}</div>`;

    return `
        <a href="tel:${contact.phone}" class="sidebar-item text-decoration-none">
            ${avatar}
            <div class="flex-fill" style="min-width: 0;">
                <h4 class="sidebar-item-name text-truncate">${contact.name}</h4>
                <p class="sidebar-item-phone text-truncate">${contact.phone}</p>
            </div>
            <div class="sidebar-item-action">
                <i class="fa-solid fa-phone"></i>
            </div>
        </a>`;
}

function displayFavorites() {
    const favorites = getFavorites();
    const desktopEl = document.getElementById('favoritesDesktop');
    const mobileEl = document.getElementById('favoritesMobile');
    const emptyState = '<div class="text-center py-5"><p class="text-muted small">No favorites yet</p></div>';

    if (favorites.length === 0) {
        desktopEl.innerHTML = emptyState;
        mobileEl.innerHTML = emptyState;
    } else {
        const html = favorites.map(createSidebarItem).join('');
        desktopEl.innerHTML = html;
        mobileEl.innerHTML = `<div class="row g-2">${favorites.map(c => `<div class="col-12 col-sm-6">${createSidebarItem(c)}</div>`).join('')}</div>`;
    }
}

function displayEmergencies() {
    const emergencies = getEmergencies();
    const desktopEl = document.getElementById('emergencyDesktop');
    const mobileEl = document.getElementById('emergencyMobile');
    const emptyState = '<div class="text-center py-5"><p class="text-muted small">No emergency contacts</p></div>';

    if (emergencies.length === 0) {
        desktopEl.innerHTML = emptyState;
        mobileEl.innerHTML = emptyState;
    } else {
        const html = emergencies.map(createSidebarItem).join('');
        desktopEl.innerHTML = html;
        mobileEl.innerHTML = `<div class="row g-2">${emergencies.map(c => `<div class="col-12 col-sm-6">${createSidebarItem(c)}</div>`).join('')}</div>`;
    }
}

function displayStats() {
    document.getElementById('totalCount').textContent = contacts.length;
    document.getElementById('favoritesCount').textContent = getFavorites().length;
    document.getElementById('emergencyCount').textContent = getEmergencies().length;
    document.getElementById('contactsSubtitle').textContent = `Manage and organize your ${contacts.length} contacts`;
}

function refreshUI() {
    displayContacts();
    displayFavorites();
    displayEmergencies();
    displayStats();
}

function showAddModal() {
    editingContactId = null;
    currentAvatarPath = '';

    document.getElementById('modalTitle').textContent = 'Add New Contact';
    document.getElementById('contactForm').reset();
    document.getElementById('avatarPreview').innerHTML = '<i class="fa-solid fa-user"></i>';

    const modal = new bootstrap.Modal(document.getElementById('contactModal'));
    modal.show();
}

function showEditModal(id) {
    const contact = findContact(id);
    if (!contact) return;

    editingContactId = id;
    currentAvatarPath = contact.avatar;

    document.getElementById('modalTitle').textContent = 'Edit Contact';
    document.getElementById('contactName').value = contact.name;
    document.getElementById('contactPhone').value = contact.phone;
    document.getElementById('contactEmail').value = contact.email;
    document.getElementById('contactAddress').value = contact.address;
    document.getElementById('contactNotes').value = contact.notes;
    document.getElementById('contactGroup').value = contact.group;
    document.getElementById('contactFavorite').checked = contact.isFavorite;
    document.getElementById('contactEmergency').checked = contact.isEmergency;

    const preview = document.getElementById('avatarPreview');
    if (contact.avatar) {
        preview.innerHTML = `<img src="${contact.avatar}" alt="Avatar">`;
    } else {
        preview.innerHTML = getInitials(contact.name);
    }

    const modal = new bootstrap.Modal(document.getElementById('contactModal'));
    modal.show();
}

function validateName() {
    const input = document.getElementById('contactName');
    const error = document.getElementById('contactNameError');
    const value = input.value.trim();
    const isValid = value.length === 0 || /^[a-zA-Z\u0600-\u06FF\s]{2,50}$/.test(value);

    error.classList.toggle('show', !isValid);
    input.classList.toggle('error', !isValid);
    return isValid;
}

function validatePhone() {
    const input = document.getElementById('contactPhone');
    const error = document.getElementById('contactPhoneError');
    const value = input.value.trim();
    const isValid = value.length === 0 || /^(\+20|0020|20)?0?1[0125][0-9]{8}$/.test(value);

    error.classList.toggle('show', !isValid);
    input.classList.toggle('error', !isValid);
    return isValid;
}

function validateEmail() {
    const input = document.getElementById('contactEmail');
    const error = document.getElementById('contactEmailError');
    const value = input.value.trim();
    const isValid = value.length === 0 || /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(value);

    error.classList.toggle('show', !isValid);
    input.classList.toggle('error', !isValid);
    return isValid;
}

function handleFormSubmit(e) {
    e.preventDefault();

    const name = document.getElementById('contactName').value.trim();
    const phone = document.getElementById('contactPhone').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const address = document.getElementById('contactAddress').value.trim();
    const notes = document.getElementById('contactNotes').value.trim();
    const group = document.getElementById('contactGroup').value;
    const isFavorite = document.getElementById('contactFavorite').checked;
    const isEmergency = document.getElementById('contactEmergency').checked;

    if (!name) {
        Swal.fire({ icon: 'error', title: 'Missing Name', text: 'Please enter a name!' });
        return;
    }
    if (!/^[a-zA-Z\u0600-\u06FF\s]{2,50}$/.test(name)) {
        Swal.fire({ icon: 'error', title: 'Invalid Name', text: 'Name should contain only letters (2-50 characters)' });
        return;
    }

    if (!phone) {
        Swal.fire({ icon: 'error', title: 'Missing Phone', text: 'Please enter a phone number!' });
        return;
    }
    if (!/^(\+20|0020|20)?0?1[0125][0-9]{8}$/.test(phone)) {
        Swal.fire({ icon: 'error', title: 'Invalid Phone', text: 'Please enter a valid phone number' });
        return;
    }

    const duplicate = contacts.find(c => {
        if (editingContactId && c.id === editingContactId) return false;
        return c.phone.replace(/[\s\-\(\)\+]/g, '') === phone.replace(/[\s\-\(\)\+]/g, '');
    });
    if (duplicate) {
        Swal.fire({ icon: 'error', title: 'Duplicate', text: `${duplicate.name} already has this number` });
        return;
    }

    if (email && !/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(email)) {
        Swal.fire({ icon: 'error', title: 'Invalid Email', text: 'Please enter a valid email' });
        return;
    }

    const contactData = { name, phone, email, address, notes, group, avatar: currentAvatarPath, isFavorite, isEmergency };

    if (editingContactId) {
        updateExistingContact(editingContactId, contactData);
        Swal.fire({ icon: 'success', title: 'Updated!', text: 'Contact updated successfully', timer: 1500, showConfirmButton: false });
    } else {
        createContact(contactData);
        Swal.fire({ icon: 'success', title: 'Added!', text: 'Contact added successfully', timer: 1500, showConfirmButton: false });
    }

    bootstrap.Modal.getInstance(document.getElementById('contactModal')).hide();
    refreshUI();
}

function handleAvatarUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        currentAvatarPath = event.target.result;
        document.getElementById('avatarPreview').innerHTML = `<img src="${currentAvatarPath}" alt="Avatar">`;
    };
    reader.readAsDataURL(file);
}

function handleSearch(e) {
    const results = searchContacts(e.target.value.trim());
    displayContacts(results);
}

function toggleFavorite(id) {
    const contact = findContact(id);
    if (contact) {
        contact.isFavorite = !contact.isFavorite;
        saveContacts();
        refreshUI();
    }
}

function toggleEmergency(id) {
    const contact = findContact(id);
    if (contact) {
        contact.isEmergency = !contact.isEmergency;
        saveContacts();
        refreshUI();
    }
}

function editContact(id) {
    showEditModal(id);
}

function deleteContact(id) {
    const contact = findContact(id);
    if (!contact) return;

    Swal.fire({
        title: 'Delete Contact?',
        text: `Are you sure you want to delete ${contact.name}?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc2626',
        confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
        if (result.isConfirmed) {
            removeContact(id);
            refreshUI();
            Swal.fire({ icon: 'success', title: 'Deleted!', timer: 1500, showConfirmButton: false });
        }
    });
}

function emailContact(email) {
    if (!email) {
        Swal.fire({ icon: 'warning', title: 'No Email', text: 'This contact has no email address' });
        return;
    }
    window.location.href = `mailto:${email}`;
}

function init() {
    loadContacts();
    refreshUI();

    document.getElementById('addContactBtn').addEventListener('click', showAddModal);
    document.getElementById('contactForm').addEventListener('submit', handleFormSubmit);
    document.getElementById('avatarInput').addEventListener('change', handleAvatarUpload);
    document.getElementById('searchInput').addEventListener('input', handleSearch);
    document.getElementById('contactName').addEventListener('input', validateName);
    document.getElementById('contactPhone').addEventListener('input', validatePhone);
    document.getElementById('contactEmail').addEventListener('input', validateEmail);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

window.toggleFavorite = toggleFavorite;
window.toggleEmergency = toggleEmergency;
window.editContact = editContact;
window.deleteContact = deleteContact;
window.emailContact = emailContact;
