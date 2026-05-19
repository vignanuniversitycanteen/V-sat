document.addEventListener('DOMContentLoaded', () => {
    let settings = { dates: [], slots: [] };
    let registrationsData = [];

    const datesList = document.getElementById('datesList');
    const slotsList = document.getElementById('slotsList');
    const newDateInput = document.getElementById('newDateInput');
    const newSlotInput = document.getElementById('newSlotInput');
    const registrationsBody = document.getElementById('registrationsBody');

    const loginContainer = document.getElementById('loginContainer');
    const adminContainer = document.getElementById('adminContainer');
    const loginForm = document.getElementById('loginForm');

    // Check if already logged in (simple session check)
    if (sessionStorage.getItem('adminToken')) {
        showDashboard();
    }

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const btn = document.getElementById('loginBtn');
        
        btn.textContent = 'Logging in...';
        btn.disabled = true;

        fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                sessionStorage.setItem('adminToken', data.token);
                showDashboard();
            } else {
                showToast(data.error || 'Login failed');
            }
        })
        .catch(err => {
            showToast('Error connecting to server');
            console.error(err);
        })
        .finally(() => {
            btn.textContent = 'Login';
            btn.disabled = false;
        });
    });

    function showDashboard() {
        loginContainer.style.display = 'none';
        adminContainer.style.display = 'block';
        fetchSettings();
        fetchRegistrations();
    }

    // Event Listeners
    document.getElementById('addDateBtn').addEventListener('click', () => {
        const date = newDateInput.value;
        if (date && !settings.dates.includes(date)) {
            settings.dates.push(date);
            newDateInput.value = '';
            renderTags();
        }
    });

    document.getElementById('addSlotBtn').addEventListener('click', () => {
        const slot = newSlotInput.value.trim();
        if (slot && !settings.slots.includes(slot)) {
            settings.slots.push(slot);
            newSlotInput.value = '';
            renderTags();
        }
    });

    document.getElementById('saveSettingsBtn').addEventListener('click', saveSettings);
    document.getElementById('downloadExcelBtn').addEventListener('click', downloadExcel);

    // Functions
    function fetchSettings() {
        fetch('/api/settings')
            .then(res => res.json())
            .then(data => {
                settings = data;
                renderTags();
            })
            .catch(err => console.error('Error fetching settings:', err));
    }

    function fetchRegistrations() {
        fetch('/api/registrations')
            .then(res => res.json())
            .then(data => {
                registrationsData = data;
                renderTable();
            })
            .catch(err => console.error('Error fetching registrations:', err));
    }

    function renderTags() {
        datesList.innerHTML = '';
        settings.dates.forEach(date => {
            const tag = document.createElement('div');
            tag.className = 'tag';
            tag.innerHTML = `
                <span>${date}</span>
                <button type="button" onclick="removeDate('${date}')">&times;</button>
            `;
            datesList.appendChild(tag);
        });

        slotsList.innerHTML = '';
        settings.slots.forEach(slot => {
            const tag = document.createElement('div');
            tag.className = 'tag';
            tag.innerHTML = `
                <span>${slot}</span>
                <button type="button" onclick="removeSlot('${slot}')">&times;</button>
            `;
            slotsList.appendChild(tag);
        });
    }

    window.removeDate = function(dateToRemove) {
        settings.dates = settings.dates.filter(d => d !== dateToRemove);
        renderTags();
    };

    window.removeSlot = function(slotToRemove) {
        settings.slots = settings.slots.filter(s => s !== slotToRemove);
        renderTags();
    };

    function saveSettings() {
        const btn = document.getElementById('saveSettingsBtn');
        btn.textContent = 'Saving...';
        btn.disabled = true;

        fetch('/api/settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(settings)
        })
        .then(res => res.json())
        .then(() => {
            showToast('Settings saved successfully!');
        })
        .catch(err => {
            showToast('Failed to save settings.');
            console.error(err);
        })
        .finally(() => {
            btn.textContent = 'Save Changes';
            btn.disabled = false;
        });
    }

    function renderTable() {
        if (registrationsData.length === 0) {
            registrationsBody.innerHTML = '<tr><td colspan="9" style="text-align: center;">No registrations found.</td></tr>';
            return;
        }

        registrationsBody.innerHTML = '';
        registrationsData.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).forEach((reg, index) => {
            const row = document.createElement('tr');
            const date = new Date(reg.timestamp).toLocaleString();
            row.innerHTML = `
                <td>${index + 1}</td>
                <td><strong>${reg.fullName || '-'}</strong></td>
                <td>${reg.email || '-'}</td>
                <td>${reg.mobile || '-'}</td>
                <td>${reg.gender || '-'}</td>
                <td>${reg.location || '-'}</td>
                <td>${reg.examDate || '-'}</td>
                <td>${reg.examSlot || '-'}</td>
                <td style="font-size: 0.875rem; color: #64748b;">${date}</td>
            `;
            registrationsBody.appendChild(row);
        });
    }

    function downloadExcel() {
        if (registrationsData.length === 0) {
            showToast('No data to download.');
            return;
        }

        // Prepare data for Excel
        const excelData = registrationsData.map((reg, index) => ({
            'S.No': index + 1,
            'Full Name': reg.fullName || '-',
            'Email ID': reg.email || '-',
            'Mobile Number': reg.mobile || '-',
            'Gender': reg.gender || '-',
            'Location': reg.location || '-',
            'Exam Date': reg.examDate || '-',
            'Exam Slot': reg.examSlot || '-',
            'Registration Timestamp': new Date(reg.timestamp).toLocaleString()
        }));

        // Create a new workbook and worksheet
        const ws = XLSX.utils.json_to_sheet(excelData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Registrations");

        // Generate Excel file and trigger download
        XLSX.writeFile(wb, "VSAT_Registrations.xlsx");
        showToast('Excel file downloaded successfully!');
    }
});

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}
