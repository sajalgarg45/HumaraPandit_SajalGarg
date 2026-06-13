// --- State Management (LocalStorage) ---
let state = {
    clients: JSON.parse(localStorage.getItem('astro_clients')) || [],
    appointments: JSON.parse(localStorage.getItem('astro_appointments')) || []
};

// Utilities to save data
function persistData() {
    localStorage.setItem('astro_clients', JSON.stringify(state.clients));
    localStorage.setItem('astro_appointments', JSON.stringify(state.appointments));
}

function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    // Set Header Date
    const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('current-date').innerText = new Date().toLocaleDateString('en-US', dateOptions);

    // Initial Renders
    renderDashboard();
    renderClients();
    renderAppointments();

    setupNavigation();
    setupForms();
});

// --- Navigation Logic ---
function setupNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.view-section');

    navButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Remove active classes
            navButtons.forEach(b => b.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));

            // Add active class to clicked
            const btnEl = e.currentTarget;
            const targetId = btnEl.getAttribute('data-target');
            btnEl.classList.add('active');
            document.getElementById(targetId).classList.add('active');
        });
    });
}

// --- Modal Logic ---
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
    if (modalId === 'appointment-modal') {
        populateClientDropdown();
    }
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function openClientModal() {
    document.getElementById('client-form').reset();
    delete document.getElementById('client-form').dataset.editId;
    document.getElementById('client-modal-title').innerText = 'Add New Client';
    openModal('client-modal');
}

function editClient(id) {
    const client = state.clients.find(c => c.id === id);
    if (!client) return;

    document.getElementById('client-form').dataset.editId = id;
    document.getElementById('client-modal-title').innerText = 'Edit Client';
    
    document.getElementById('client-name').value = client.name;
    document.getElementById('client-dob').value = client.dob;
    document.getElementById('client-tob').value = client.tob;
    document.getElementById('client-pob').value = client.pob;
    document.getElementById('client-contact').value = client.contact;

    openModal('client-modal');
}

function deleteClient(id) {
    if (confirm('Are you sure you want to delete this client? Associated appointments will also be deleted.')) {
        state.clients = state.clients.filter(c => c.id !== id);
        state.appointments = state.appointments.filter(a => a.clientId !== id);
        persistData();
        renderClients();
        renderAppointments();
        renderDashboard();
    }
}

function openAppointmentModal() {
    document.getElementById('appointment-form').reset();
    delete document.getElementById('appointment-form').dataset.editId;
    document.getElementById('appointment-modal-title').innerText = 'Book Appointment';
    openModal('appointment-modal');
}

function editAppointment(id) {
    const apt = state.appointments.find(a => a.id === id);
    if (!apt) return;

    document.getElementById('appointment-form').dataset.editId = id;
    document.getElementById('appointment-modal-title').innerText = 'Edit Appointment';
    
    openModal('appointment-modal');

    // Need to set values after opening because openModal repopulates the dropdown
    document.getElementById('apt-client-id').value = apt.clientId;
    document.getElementById('apt-date').value = apt.date;
    document.getElementById('apt-time').value = apt.time;
    document.getElementById('apt-type').value = apt.type;
}

function deleteAppointment(id) {
    if (confirm('Are you sure you want to delete this appointment?')) {
        state.appointments = state.appointments.filter(a => a.id !== id);
        persistData();
        renderAppointments();
        renderDashboard();
    }
}

// --- Form Submissions ---
function setupForms() {
    // Client Form
    document.getElementById('client-form').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const clientData = {
            name: document.getElementById('client-name').value,
            dob: document.getElementById('client-dob').value,
            tob: document.getElementById('client-tob').value,
            pob: document.getElementById('client-pob').value,
            contact: document.getElementById('client-contact').value,
        };

        const editId = this.dataset.editId;
        if (editId) {
            const index = state.clients.findIndex(c => c.id === editId);
            if (index !== -1) {
                state.clients[index] = { ...state.clients[index], ...clientData };
            }
        } else {
            clientData.id = generateId();
            clientData.createdAt = new Date().toISOString();
            state.clients.unshift(clientData); // Add to beginning
        }

        persistData();
        renderClients();
        renderDashboard();
        
        this.reset();
        delete this.dataset.editId;
        closeModal('client-modal');
    });

    // Appointment Form
    document.getElementById('appointment-form').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const aptData = {
            clientId: document.getElementById('apt-client-id').value,
            date: document.getElementById('apt-date').value,
            time: document.getElementById('apt-time').value,
            type: document.getElementById('apt-type').value,
            status: 'scheduled'
        };

        const editId = this.dataset.editId;
        if (editId) {
            const index = state.appointments.findIndex(a => a.id === editId);
            if (index !== -1) {
                state.appointments[index] = { ...state.appointments[index], ...aptData };
            }
        } else {
            aptData.id = generateId();
            state.appointments.push(aptData);
        }

        // Sort appointments by date/time
        state.appointments.sort((a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`));
        
        persistData();
        renderAppointments();
        renderDashboard();
        
        this.reset();
        delete this.dataset.editId;
        closeModal('appointment-modal');
    });
}

// --- Rendering Logic ---

function renderDashboard() {
    document.getElementById('stat-clients').innerText = state.clients.length;
    
    // Calculate upcoming appointments (from today onwards)
    const today = new Date().toISOString().split('T')[0];
    const upcomingCount = state.appointments.filter(apt => apt.date >= today).length;
    document.getElementById('stat-appointments').innerText = upcomingCount;
}

function renderClients() {
    const tbody = document.getElementById('clients-table-body');
    tbody.innerHTML = '';

    if (state.clients.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#999;">No clients found. Add a client to get started.</td></tr>`;
        return;
    }

    state.clients.forEach(client => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${client.name}</strong></td>
            <td>
                ${formatDate(client.dob)}
                <span class="sub-text">${client.tob} • ${client.pob}</span>
            </td>
            <td>${client.contact}</td>
            <td>
                <button class="action-btn edit" onclick="editClient('${client.id}')">Edit</button>
                <button class="action-btn delete" onclick="deleteClient('${client.id}')">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderAppointments() {
    const tbody = document.getElementById('appointments-table-body');
    tbody.innerHTML = '';

    if (state.appointments.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#999;">No appointments scheduled.</td></tr>`;
        return;
    }

    state.appointments.forEach(apt => {
        const client = state.clients.find(c => c.id === apt.clientId);
        const clientName = client ? client.name : 'Unknown Client';
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <strong>${formatDate(apt.date)}</strong>
                <span class="sub-text">${tConvert(apt.time)}</span>
            </td>
            <td>${clientName}</td>
            <td>${apt.type}</td>
            <td>
                <button class="action-btn edit" onclick="editAppointment('${apt.id}')">Edit</button>
                <button class="action-btn delete" onclick="deleteAppointment('${apt.id}')">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Populate the select dropdown for appointments
function populateClientDropdown() {
    const select = document.getElementById('apt-client-id');
    select.innerHTML = '<option value="" disabled selected>Select a client...</option>';
    
    state.clients.forEach(client => {
        const option = document.createElement('option');
        option.value = client.id;
        option.textContent = client.name;
        select.appendChild(option);
    });
}

// --- Helpers ---
function formatDate(dateStr) {
    if(!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function tConvert(time) {
    // Check correct time format and split into components
    time = time.toString ().match (/^([01]\d|2[0-3])(:)([0-5]\d)(:[0-5]\d)?$/) || [time];
    if (time.length > 1) { // If time format correct
        time = time.slice (1);  // Remove full string match value
        time[5] = +time[0] < 12 ? ' AM' : ' PM'; // Set AM/PM
        time[0] = +time[0] % 12 || 12; // Adjust hours
    }
    return time.join (''); // return adjusted time or original string
}